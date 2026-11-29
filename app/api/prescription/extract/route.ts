import { NextRequest, NextResponse } from "next/server";
import { extractResponseText, geminiPost, hasGoogleApiKey } from "@/lib/ai";
import { getAuthenticatedUser } from "@/lib/supabase-server";

export async function POST(request: NextRequest) {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required. Please sign in to continue." },
      { status: 401 }
    );
  }

  if (!hasGoogleApiKey()) {
    return NextResponse.json(
      { error: "Gemini API not configured. Please add GOOGLE_API_KEY." },
      { status: 503 }
    );
  }

  let body: { image_base64?: string; image_media_type?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { image_base64, image_media_type } = body;

  if (!image_base64) {
    return NextResponse.json({ error: "Image required" }, { status: 400 });
  }

  // ~10MB in base64
  if (image_base64.length > 13_500_000) {
    return NextResponse.json(
      { error: "Image too large. Maximum size is 10MB." },
      { status: 400 }
    );
  }

  const mimeType = image_media_type || "image/jpeg";

  const prompt = `This is an Indian medical prescription.

First determine: is this handwritten (true) or printed/typed (false)?

Then extract ONLY the medicine/drug names — generic or brand names (e.g. "Paracetamol", "Amoxicillin", "Pan-D", "Metformin").

Return ONLY valid JSON, nothing else:
{"handwritten": true/false, "medicines": ["medicine1", "medicine2"]}

Rules:
- Drug/medicine names only
- Ignore: doctor name, patient name, date, dosage (500mg, BD, OD, TDS), duration, diagnosis, lab tests
- Strip dosage suffixes — return "Paracetamol" not "Paracetamol 500mg"
- Maximum 8 medicines
- If no medicines found: {"handwritten": false, "medicines": []}`;

  try {
    const res = await geminiPost({
      contents: [
        {
          parts: [
            { inlineData: { mimeType, data: image_base64 } },
            { text: prompt },
          ],
        },
      ],
      generationConfig: {
        maxOutputTokens: 800,
        temperature: 0,
      },
    });

    if (!res.ok) throw new Error(`Gemini failed: ${res.status}`);
    const data = await res.json();
    const text = extractResponseText(data);

    const cleaned = text.replace(/```json|```/g, "").trim();
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Could not parse medicine list from prescription");
    }
    const parsed = JSON.parse(jsonMatch[0]);

    const rawMeds: string[] = Array.isArray(parsed.medicines)
      ? parsed.medicines
      : [];
    const uniqueMeds = Array.from(
      new Set(
        rawMeds
          .map((m) => (typeof m === "string" ? m.trim() : ""))
          .filter(Boolean)
      )
    ).slice(0, 8);

    return NextResponse.json({
      medicines: uniqueMeds,
      handwritten: Boolean(parsed.handwritten),
    });
  } catch (error) {
    console.error("Prescription extract error:", error);
    return NextResponse.json(
      { error: "Failed to read prescription. Please try again." },
      { status: 500 }
    );
  }
}
