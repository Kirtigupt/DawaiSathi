import type { Language } from "@/types";

export const LANGUAGE_NAMES: Record<Language, string> = {
  hindi: "Hindi",
  english: "English",
  bengali: "Bengali",
  gujarati: "Gujarati",
  kannada: "Kannada",
  malayalam: "Malayalam",
  marathi: "Marathi",
  odia: "Odia",
  punjabi: "Punjabi",
  tamil: "Tamil",
  telugu: "Telugu",
};

const DEFAULT_GEMINI_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-flash-lite-latest",
  "gemini-3.1-flash-lite",
  "gemini-3.5-flash",
  "gemini-3.7-flash",
  "gemini-3.8-flash",
  "gemini-3-flash-preview",
];

export const LANGUAGE_ALIASES: Record<string, Language> = {
  hi: "hindi",
  en: "english",
  bn: "bengali",
  gu: "gujarati",
  kn: "kannada",
  ml: "malayalam",
  mr: "marathi",
  or: "odia",
  od: "odia",
  pa: "punjabi",
  ta: "tamil",
  te: "telugu",
};

export function isValidLanguage(value: string): value is Language {
  return value in LANGUAGE_NAMES;
}

export function normalizeLanguage(value?: string): Language {
  const normalized = (value || "").trim().toLowerCase();
  if (isValidLanguage(normalized)) return normalized;
  if (normalized in LANGUAGE_ALIASES) return LANGUAGE_ALIASES[normalized];
  return "english";
}

export function buildExplainPrompt(medicineName: string): string {
  return `You are DawaiSathi, a compassionate, medically rigorous medicine information specialist for patients in India.

Medicine: ${medicineName}

First, on its own line, output the generic / active-ingredient name:
GENERIC: <generic/active ingredient name only, no dosage, no brand name>
If you genuinely cannot determine it, write GENERIC: UNKNOWN

Then, after a blank line, explain this medicine clearly and accurately in English using exactly this structure:

**What It Is:**
Explain what active ingredient(s) or drug class this medicine is, its common form (tablet, capsule, syrup, etc.), and what type of medication it is.

**What It Treats:**
List the specific illnesses, health conditions, and symptoms this medicine is prescribed to treat.

**How It Works:**
Explain how it acts inside the human body in simple, clear, relatable terms (e.g. how it reduces inflammation, blocks pain signals, fights bacteria, or regulates blood sugar).

**What It Actually Does:**
Explain the therapeutic effect and relief the patient will experience, how soon it starts working, and what it does for the body.

**Key Precautions & Advice:**
Essential safety points: before or after food, critical warnings, alcohol/pregnancy warnings, common side effects, and when to seek urgent medical attention.

Rules:
- High clinical accuracy: never give vague, misleading, or incorrect drug information.
- Zero confusing medical jargon: explain clinical concepts in plain, comforting everyday terms.
- Structured, easy to read with clear bold headers.
- Total length 160-220 words.
- Warm, empathetic pharmacist tone.

Respond directly, no preamble.`;
}

function getKeys(): string[] {
  return (process.env.GOOGLE_API_KEY || "")
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);
}

export function hasGoogleApiKey(): boolean {
  return getKeys().length > 0;
}

export function extractResponseText(data: {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string; thought?: boolean }> };
  }>;
}): string {
  const parts = data?.candidates?.[0]?.content?.parts || [];
  return parts
    .filter((p) => !p.thought && typeof p.text === "string")
    .map((p) => p.text)
    .join("")
    .trim();
}

// Calls Gemini REST API directly, rotating through API keys and fallback models
// on 429 (rate limit), 503 (transient overload), or 404 (unavailable model).
export async function geminiPost(
  body: object,
  model?: string
): Promise<Response> {
  const keys = getKeys();
  if (!keys.length) throw new Error("No Gemini API key configured");

  const models = model
    ? [model, ...DEFAULT_GEMINI_MODELS.filter((m) => m !== model)]
    : DEFAULT_GEMINI_MODELS;

  const waitMs = [500, 1500];
  let lastRes: Response | null = null;
  let lastError: Error | null = null;

  for (let round = 0; round <= waitMs.length; round++) {
    if (round > 0) await new Promise((r) => setTimeout(r, waitMs[round - 1]));
    for (const candidateModel of models) {
      for (const key of keys) {
        try {
          const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${candidateModel}:generateContent?key=${encodeURIComponent(key)}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(body),
              signal: AbortSignal.timeout(8000),
            }
          );
          if (res.status !== 429 && res.status !== 503 && res.status !== 404) {
            return res;
          }
          lastRes = res;
          // On 404 (model unavailable), skip remaining keys for this model
          if (res.status === 404) break;
        } catch (err) {
          lastError = err instanceof Error ? err : new Error("Gemini fetch failed");
        }
      }
    }
  }

  if (lastRes) return lastRes;
  throw lastError || new Error("Gemini request failed");
}

export async function geminiOCR(
  imageBase64: string,
  mimeType: string
): Promise<string> {
  const DOSAGE_PATTERN =
    /\b\d+\s*(mg|ml|mcg|iu|g|%)\b|\b(tab\.?|cap\.?|syp\.?|inj\.?|oint\.?|susp\.?|tablet|capsule|syrup|injection|cream|drops?|patch|lotion)\b/gi;

  const cleanName = (s: string) =>
    s.replace(DOSAGE_PATTERN, "").replace(/\s+/g, " ").trim();

  const callGemini = async (promptText: string, temp = 0): Promise<string> => {
    const res = await geminiPost({
      contents: [
        {
          parts: [
            { inlineData: { mimeType, data: imageBase64 } },
            { text: promptText },
          ],
        },
      ],
      generationConfig: {
        maxOutputTokens: 200,
        temperature: temp,
      },
    });
    if (!res.ok) throw new Error(`Gemini OCR failed: ${res.status}`);
    const data = await res.json();
    return extractResponseText(data) || "UNKNOWN";
  };

  const primaryPrompt = `You are an expert at reading Indian medicine packaging — blister strips, tablet wrappers, bottle labels, syrup bottles, injection vials, and medicine boxes. The image may be blurry, tilted, rotated, or partially obscured.

Extract the medicine name using this priority:
1. The BRAND NAME printed most prominently (largest/boldest text) — e.g. "Crocin", "Dolo", "Augmentin", "Pan-D", "Combiflam"
2. If no clear brand name, extract the GENERIC/ACTIVE ingredient — e.g. "Paracetamol", "Metformin", "Omeprazole"

IGNORE completely: dosage numbers (500mg, 10ml), "Tablet"/"Capsule"/"Syrup", batch numbers, expiry dates, MRP/price, company/manufacturer names, addresses, storage instructions.

Return ONLY the medicine name — no dosage, no form suffix, no extra words.
Good examples: "Crocin" | "Paracetamol" | "Augmentin" | "Pan-D" | "Metformin" | "Pantoprazole"
Bad examples: "Crocin 650 Tablet" | "Tab. Augmentin 625" | "Paracetamol 500mg"

If you truly cannot read any medicine name, return exactly: UNKNOWN`;

  const result = cleanName(await callGemini(primaryPrompt, 0));

  if (!result || result.toUpperCase() === "UNKNOWN") {
    const fallback = cleanName(
      await callGemini(
        `What medicine is shown in this image? Read all text carefully — the package may be at an angle or partially blurry. Return only the medicine name (brand or generic). If you cannot determine the medicine name at all, return UNKNOWN.`,
        0.2
      )
    );
    if (fallback && fallback.toUpperCase() !== "UNKNOWN") return fallback;
  }

  return result || "UNKNOWN";
}

export async function geminiExplain(medicineName: string): Promise<string> {
  const res = await geminiPost({
    contents: [{ parts: [{ text: buildExplainPrompt(medicineName) }] }],
    generationConfig: {
      maxOutputTokens: 1200,
      temperature: 0.3,
    },
  });
  if (!res.ok) throw new Error(`Gemini explain failed: ${res.status}`);
  const data = await res.json();
  return extractResponseText(data);
}

// Pulls the leading "GENERIC: <name>" line back out of geminiExplain's raw
// output — see buildExplainPrompt. Returns the generic name (for Jan Aushadhi
// matching, see lib/janaushadhi.ts) and the explanation text with that line
// removed, ready to translate/display. Never throws: a missing or malformed
// GENERIC line just means no generic name, not a broken explanation.
export function extractGenericName(rawExplanation: string): {
  genericName: string | null;
  explanation: string;
} {
  const match = rawExplanation.match(/^GENERIC:\s*(.*?)(?:\r?\n+|$)/i);
  if (!match) return { genericName: null, explanation: rawExplanation.trim() };
  const generic = match[1].trim();
  const explanation = rawExplanation.slice(match[0].length).trim();
  return {
    genericName:
      generic && generic.toUpperCase() !== "UNKNOWN" ? generic : null,
    explanation,
  };
}

export async function geminiTranslate(
  text: string,
  targetLanguage: Language
): Promise<string> {
  if (targetLanguage === "english") return text;
  const langName = LANGUAGE_NAMES[targetLanguage];
  const res = await geminiPost({
    contents: [
      {
        parts: [
          {
            text: `Translate this medicine explanation from English to ${langName}. Keep medicine brand names and drug names in English. Translate everything else including section headers. Output ONLY the translated text, no preamble:\n\n${text}`,
          },
        ],
      },
    ],
    generationConfig: {
      maxOutputTokens: 2000,
      temperature: 0,
    },
  });
  if (!res.ok) throw new Error(`Translation failed: ${res.status}`);
  const data = await res.json();
  const result = extractResponseText(data);
  if (!result) throw new Error("Empty translation response");
  return result;
}

export interface ResolvedBrandInfo {
  brand: string;
  generic: string;
  strength?: string;
  typicalBrandedPrice?: number;
  typicalPack?: string;
}

export async function geminiResolveBrand(
  medicineName: string
): Promise<ResolvedBrandInfo | null> {
  const prompt = `You are a clinical pharmacologist and expert on Indian and global pharmaceuticals.
Analyze the following medicine query: "${medicineName}".

Task:
Identify the exact brand medicine, its active generic chemical ingredient(s) / salt, and its typical strength.
For example:
- "Lenol ER" -> Brand: "Lenol ER", Generic: "Paracetamol", Strength: "650", Typical MRP: 38, Pack: "15's"
- "Dolo 650" -> Brand: "Dolo 650", Generic: "Paracetamol", Strength: "650", Typical MRP: 34, Pack: "15's"
- "Augmentin 625" -> Brand: "Augmentin 625", Generic: "Amoxycillin and Clavulanic Acid", Strength: "625", Typical MRP: 200, Pack: "10's"
- "Glycomet 500 SR" -> Brand: "Glycomet 500 SR", Generic: "Metformin", Strength: "500", Typical MRP: 28, Pack: "10's"
- "Pan 40" -> Brand: "Pan 40", Generic: "Pantoprazole", Strength: "40", Typical MRP: 150, Pack: "15's"

Respond with ONLY a valid JSON object matching this schema:
{
  "is_medicine": true,
  "brand": "<Clean Brand Name>",
  "generic": "<Active Generic Salt, e.g. Paracetamol, Metformin, Amoxycillin and Clavulanic Acid>",
  "strength": "<digits only if known, e.g. 650, 500, 40, or empty>",
  "typical_price": 35,
  "typical_pack": "15's"
}

If the input is not a recognized medicine brand or cannot be determined with clinical confidence, output:
{"is_medicine": false}

Do not include markdown fences or any other text.`;

  try {
    const res = await geminiPost({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        maxOutputTokens: 250,
        temperature: 0,
      },
    });
    if (!res.ok) return null;
    const data = await res.json();
    const raw = extractResponseText(data);
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;
    const parsed = JSON.parse(jsonMatch[0]);
    if (!parsed.is_medicine || !parsed.generic) return null;

    return {
      brand: parsed.brand || medicineName,
      generic: parsed.generic,
      strength: parsed.strength ? String(parsed.strength) : undefined,
      typicalBrandedPrice: typeof parsed.typical_price === "number" ? parsed.typical_price : undefined,
      typicalPack: parsed.typical_pack || undefined,
    };
  } catch (err) {
    console.error("geminiResolveBrand failed:", err);
    return null;
  }
}

export async function geminiChat(
  messages: { role: string; content: string }[],
  systemPrompt: string
): Promise<string> {
  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  const res = await geminiPost({
    systemInstruction: { parts: [{ text: systemPrompt }] },
    contents,
    generationConfig: {
      maxOutputTokens: 1200,
      temperature: 0.4,
    },
  });
  if (!res.ok) throw new Error(`Gemini chat failed: ${res.status}`);
  const data = await res.json();
  return extractResponseText(data);
}

// Streams chat responses directly using Gemini's SSE streamGenerateContent.
// Tries available models in order, streaming chunks immediately so client
// never experiences timeouts or "Load failed".
export async function geminiChatStream(
  messages: { role: string; content: string }[],
  systemPrompt: string,
  onChunk: (text: string) => void
): Promise<boolean> {
  const keys = getKeys();
  if (!keys.length) return false;

  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  const body = {
    systemInstruction: { parts: [{ text: systemPrompt }] },
    contents,
    generationConfig: {
      maxOutputTokens: 1200,
      temperature: 0.4,
    },
  };

  for (const model of DEFAULT_GEMINI_MODELS) {
    for (const key of keys) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${encodeURIComponent(key)}`;
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(8000),
        });

        if (!res.ok) continue;

        const reader = res.body?.getReader();
        if (!reader) continue;

        const decoder = new TextDecoder();
        let buffer = "";
        let receivedAny = false;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith("data: ")) continue;
            try {
              const data = JSON.parse(trimmed.slice(6));
              const parts = data.candidates?.[0]?.content?.parts || [];
              for (const p of parts) {
                if (p.text && !p.thought) {
                  onChunk(p.text);
                  receivedAny = true;
                }
              }
            } catch {
              // skip malformed chunk
            }
          }
        }

        if (receivedAny) return true;
      } catch {
        // try next key or model
      }
    }
  }

  // Fallback to non-streaming geminiChat if stream was interrupted
  try {
    const full = await geminiChat(messages, systemPrompt);
    if (full) {
      onChunk(full);
      return true;
    }
  } catch {
    // Both failed
  }

  return false;
}
