import { NextRequest, NextResponse } from "next/server";
import type { Language } from "@/types";
import {
  extractGenericName,
  geminiExplain,
  geminiTranslate,
  hasGoogleApiKey,
  normalizeLanguage,
} from "@/lib/ai";
import { matchJanaushadhi } from "@/lib/janaushadhi";
import {
  createAdminSupabaseClient,
  createRequestSupabaseClient,
} from "@/lib/supabase-server";

export async function POST(request: NextRequest) {
  if (!hasGoogleApiKey()) {
    return NextResponse.json(
      { error: "Gemini API not configured. Please add GOOGLE_API_KEY." },
      { status: 503 }
    );
  }

  let body: { medicines?: string[]; language?: Language };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { medicines, language: rawLanguage } = body;
  const language = normalizeLanguage(rawLanguage);

  if (!Array.isArray(medicines) || medicines.length === 0) {
    return NextResponse.json(
      { error: "No medicines provided" },
      { status: 400 }
    );
  }

  // Optional user session so signed-in users get history saved
  let authUserId: string | null = null;
  const supabase = createRequestSupabaseClient(request);
  if (supabase) {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) authUserId = user.id;
    } catch {
      // Guest mode fallback
    }
  }
  const supabaseAdmin = authUserId ? createAdminSupabaseClient() : null;

  const list = medicines
    .map((m) => m.trim())
    .filter(Boolean)
    .slice(0, 8);
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (data: object) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
      };

      // Process sequentially to avoid Gemini rate limits
      for (let index = 0; index < list.length; index++) {
        const medicine = list[index];
        try {
          const rawEnglish = await geminiExplain(medicine);
          if (!rawEnglish) throw new Error("empty explanation");

          const { genericName, explanation: englishExplanation } =
            extractGenericName(rawEnglish);

          let janaushadhiMatch: {
            generic_name: string;
            unit_size: string;
            mrp: number;
            drug_code: string;
          } | null = null;

          try {
            const [best] = matchJanaushadhi(
              genericName || medicine,
              1,
              0.48
            );
            if (best) {
              janaushadhiMatch = {
                generic_name: best.product.generic_name,
                unit_size: best.product.unit_size,
                mrp: best.product.mrp,
                drug_code: best.product.drug_code,
              };
            }
          } catch {
            // Best-effort match
          }

          const translated = await geminiTranslate(
            englishExplanation,
            language
          );

          if (authUserId && supabaseAdmin) {
            try {
              await supabaseAdmin.from("explanations").insert({
                user_id: authUserId,
                medicine_name: medicine,
                language,
                explanation_text: translated,
              });
            } catch {
              // Don't fail stream if DB save fails
            }
          }

          send({
            type: "result",
            index,
            medicine,
            explanation: translated,
            generic_name: genericName,
            janaushadhi_match: janaushadhiMatch,
          });
        } catch {
          send({ type: "error", index, medicine });
        }
      }

      send({ type: "done" });
      controller.close();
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
