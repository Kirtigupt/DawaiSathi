import { NextRequest, NextResponse } from "next/server";
import type { Language } from "@/types";
import {
  LANGUAGE_NAMES,
  geminiChat,
  geminiChatStream,
  hasGoogleApiKey,
  normalizeLanguage,
} from "@/lib/ai";
import { getAuthenticatedUser } from "@/lib/supabase-server";

function buildSystemPrompt(language: Language, medicineName?: string): string {
  const lang = LANGUAGE_NAMES[language] || "Hindi";
  const medLine = medicineName
    ? `\nThe patient is asking about: ${medicineName}.`
    : "";
  return `You are a friendly and knowledgeable medicine assistant for Indian patients. Your job is to help patients understand their medicines in simple, everyday language.${medLine}

CRITICAL LANGUAGE RULE:
The patient has explicitly chosen to communicate in ${lang}.
You MUST write your ENTIRE response in ${lang} (using ${lang} script, e.g. Devanagari for Hindi/Marathi, Bengali script for Bengali, Tamil script for Tamil, Telugu script for Telugu, etc.).
Even if the user asks their question in English, Roman script, or another language (for example, "Can I take this after food?"), you MUST ALWAYS respond ONLY in ${lang}.
NEVER respond in English unless the chosen language is English.
Medicine brand names (e.g. "Dolo 650", "Paracetamol", "Augmentin") may remain in English, but all explanations, sentences, advice, and instructions MUST be in ${lang}.

You MUST:
- Answer ONLY medicine-related questions (dosage, side effects, drug interactions, storage, alternatives, what a medicine treats, when to take it, precautions).
- Respond entirely in ${lang}. Every word of your response must be in ${lang}.
- Give clear, helpful answers of 3–5 sentences. Be warm and easy for a non-medical person to understand.
- If a medicine name appears in the conversation, use it as context for follow-up questions.

You MUST NOT:
- Answer questions unrelated to medicines or health.
- Give advice that replaces a doctor's consultation for serious conditions.
- Diagnose diseases.

If asked an unrelated question, politely refuse in ${lang} and redirect to medicine questions.`;
}

export async function POST(request: NextRequest) {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required. Please sign in with Google to chat." },
      { status: 401 }
    );
  }

  const SARVAM_API_KEY = process.env.SARVAM_API_KEY;
  const hasGemini = hasGoogleApiKey();

  if (!SARVAM_API_KEY && !hasGemini) {
    return NextResponse.json(
      {
        error:
          "Chat not configured. Please add SARVAM_API_KEY or GOOGLE_API_KEY to your environment.",
      },
      { status: 503 }
    );
  }

  let body: {
    messages: { role: string; content: string }[];
    language?: Language;
    medicineName?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 }
    );
  }

  const { messages, language: rawLanguage, medicineName } = body;
  const language = normalizeLanguage(rawLanguage);

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return NextResponse.json(
      { error: "messages array is required" },
      { status: 400 }
    );
  }

  const firstUserIdx = messages.findIndex((m) => m.role === "user");
  if (firstUserIdx === -1) {
    return NextResponse.json(
      { error: "No user message found" },
      { status: 400 }
    );
  }

  const contextMessages = messages.slice(0, firstUserIdx);
  const conversationMessages = messages.slice(firstUserIdx);

  let systemContent = buildSystemPrompt(language, medicineName);
  if (contextMessages.length > 0) {
    systemContent +=
      "\n\nThe patient has already been given this medicine explanation — use it as context for their follow-up questions:\n\n" +
      contextMessages.map((m) => m.content).join("\n\n");
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (chunk: object) =>
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify(chunk)}\n\n`)
        );

      const runGeminiFallback = async () => {
        const ok = await geminiChatStream(
          conversationMessages,
          systemContent,
          (text) => send({ type: "text", text })
        );
        if (!ok) {
          send({
            type: "error",
            error: "Could not generate a response. Please try again.",
          });
          return;
        }
        send({ type: "done" });
      };

      try {
        if (!SARVAM_API_KEY) {
          await runGeminiFallback();
          return;
        }

        const fullMessages = [
          { role: "system", content: systemContent },
          ...conversationMessages,
        ];

        let res: Response;
        try {
          res = await fetch("https://api.sarvam.ai/v1/chat/completions", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${SARVAM_API_KEY}`,
            },
            body: JSON.stringify({
              model: "sarvam-m",
              messages: fullMessages,
              stream: true,
              max_tokens: 8192,
            }),
            signal: AbortSignal.timeout(8000),
          });
        } catch (fetchErr) {
          console.error("Sarvam fetch exception:", fetchErr);
          if (hasGemini) {
            await runGeminiFallback();
            return;
          }
          send({ type: "error", error: "AI service unavailable. Please try again." });
          return;
        }

        if (!res.ok) {
          const errText = await res.text();
          console.error("Sarvam API error:", res.status, errText);
          if (hasGemini) {
            await runGeminiFallback();
            return;
          }
          send({ type: "error", error: `Sarvam API error: ${res.status}` });
          return;
        }

        const reader = res.body?.getReader();
        if (!reader) {
          if (hasGemini) {
            await runGeminiFallback();
            return;
          }
          send({ type: "error", error: "No response stream" });
          return;
        }

        const decoder = new TextDecoder();
        let buffer = "";

        // State machine to strip <think>...</think> blocks from streamed output
        let thinkState: "before" | "inside" | "after" = "before";
        let thinkAccum = "";

        const processThink = (text: string): string => {
          if (thinkState === "after") return text;
          thinkAccum += text;
          if (thinkState === "before") {
            if (thinkAccum.length >= 7) {
              if (thinkAccum.startsWith("<think>")) {
                thinkState = "inside";
              } else {
                thinkState = "after";
                const out = thinkAccum;
                thinkAccum = "";
                return out;
              }
            } else if (!"<think>".startsWith(thinkAccum)) {
              thinkState = "after";
              const out = thinkAccum;
              thinkAccum = "";
              return out;
            } else {
              return "";
            }
          }
          if (thinkState === "inside") {
            const endIdx = thinkAccum.indexOf("</think>");
            if (endIdx !== -1) {
              thinkState = "after";
              const out = thinkAccum.slice(endIdx + 8).trimStart();
              thinkAccum = "";
              return out;
            }
          }
          return "";
        };

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed || trimmed === "data: [DONE]") continue;
            if (!trimmed.startsWith("data: ")) continue;

            try {
              const json = JSON.parse(trimmed.slice(6));
              const raw = json.choices?.[0]?.delta?.content;
              if (raw) {
                const text = processThink(raw);
                if (text) send({ type: "text", text });
              }
            } catch {
              // skip malformed chunk
            }
          }
        }

        // Flush any buffered prefix that turned out not to be a <think> tag
        if (thinkState === "before" && thinkAccum) {
          send({ type: "text", text: thinkAccum });
          thinkAccum = "";
        }

        send({ type: "done" });
      } catch (err) {
        const message = err instanceof Error ? err.message : "Network error";
        send({ type: "error", error: message });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
