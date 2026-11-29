import { NextRequest, NextResponse } from "next/server";
import type { Language } from "@/types";
import {
  geminiExplain,
  geminiOCR,
  geminiTranslate,
  extractGenericName,
  hasGoogleApiKey,
  normalizeLanguage,
} from "@/lib/ai";
import { matchJanaushadhi } from "@/lib/janaushadhi";
import {
  createAdminSupabaseClient,
  createRequestSupabaseClient,
  getAuthenticatedUser,
} from "@/lib/supabase-server";
import {
  GUEST_COOKIE_NAME,
  GUEST_SEARCH_LIMIT,
  appendGuestSearch,
  verifyGuestCanSearch,
} from "@/lib/guest-session-server";

export async function POST(request: NextRequest) {
  try {
    if (!hasGoogleApiKey()) {
      return NextResponse.json(
        {
          error:
            "Gemini API not configured. Please add GOOGLE_API_KEY to your environment.",
        },
        { status: 503 }
      );
    }

    let body: {
      medicine_name?: string;
      language?: Language;
      image_base64?: string;
      image_media_type?: string;
    };
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 }
      );
    }

    const {
      medicine_name,
      language: rawLanguage,
      image_base64,
      image_media_type,
    } = body;
    const language = normalizeLanguage(rawLanguage);

    // Check optional authenticated user session
    const authUser = await getAuthenticatedUser(request);

    let finalMedicineName = (medicine_name || "").trim();

    if (image_base64 && !finalMedicineName) {
      if (image_base64.length > 7_000_000) {
        return NextResponse.json(
          { error: "Image too large. Maximum size is 5MB." },
          { status: 400 }
        );
      }
      const mimeType = image_media_type || "image/jpeg";
      const extracted = await geminiOCR(image_base64, mimeType);
      if (!extracted || extracted === "UNKNOWN") {
        return NextResponse.json(
          {
            error:
              "Could not identify medicine from image. Please type the medicine name manually.",
          },
          { status: 422 }
        );
      }
      finalMedicineName = extracted;
    }

    if (!finalMedicineName) {
      return NextResponse.json(
        { error: "Medicine name or photo is required." },
        { status: 400 }
      );
    }

    // Server-side guest limit enforcement: max 2 free medicine searches
    let guestCookieToSet: string | null = null;
    let guestSearchesCount = 0;

    if (!authUser) {
      const guestCheck = verifyGuestCanSearch(request, finalMedicineName);
      if (!guestCheck.allowed) {
        return NextResponse.json(
          {
            error:
              "You've explored 2 medicines for free! Create an account to continue exploring medicines, save your medicine history, and unlock all DawaiSathi features.",
            limitReached: true,
            guestSearchesUsed: guestCheck.count,
            guestLimit: GUEST_SEARCH_LIMIT,
          },
          { status: 403 }
        );
      }

      const { updatedSession, cookieValue } = appendGuestSearch(
        guestCheck.session,
        finalMedicineName
      );
      guestCookieToSet = cookieValue;
      guestSearchesCount = updatedSession.count;
    }

    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      async start(controller) {
        const send = (payload: object) =>
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(payload)}\n\n`)
          );

        try {
          send({ type: "medicine_name", medicine_name: finalMedicineName });
          send({ type: "status", step: "explain" });

          const rawExplanation = await geminiExplain(finalMedicineName);
          if (!rawExplanation) {
            send({
              type: "error",
              error: "Could not generate explanation. Please try again.",
            });
            controller.close();
            return;
          }

          const { genericName, explanation: englishExplanation } =
            extractGenericName(rawExplanation);

          if (genericName) {
            send({ type: "generic_name", generic_name: genericName });
          }

          // Best-effort Jan Aushadhi generic-price lookup
          try {
            const matches = matchJanaushadhi(
              genericName || finalMedicineName,
              3,
              0.48
            );
            if (matches.length > 0) {
              const best = matches[0];
              send({
                type: "janaushadhi_match",
                product: {
                  generic_name: best.product.generic_name,
                  unit_size: best.product.unit_size,
                  mrp: best.product.mrp,
                  drug_code: best.product.drug_code,
                },
                alternatives: matches.map((m) => ({
                  generic_name: m.product.generic_name,
                  unit_size: m.product.unit_size,
                  mrp: m.product.mrp,
                  drug_code: m.product.drug_code,
                  score: m.score,
                })),
                score: best.score,
              });
            }
          } catch (matchError) {
            console.error("Janaushadhi match failed:", matchError);
          }

          if (language !== "english") {
            send({ type: "status", step: "translate" });
          }

          const fullExplanation = await geminiTranslate(
            englishExplanation,
            language
          );
          send({ type: "text", text: fullExplanation });

          let saved = false;
          let explanationId: string | null = null;
          let usageCount = 0;

          if (authUser) {
            const supabaseAdmin = createAdminSupabaseClient();
            if (supabaseAdmin) {
              try {
                const { data: existingUser } = await supabaseAdmin
                  .from("users")
                  .select("explanation_count")
                  .eq("id", authUser.id)
                  .maybeSingle();

                const nextCount = (existingUser?.explanation_count ?? 0) + 1;
                usageCount = nextCount;

                const { error: upsertErr } = await supabaseAdmin
                  .from("users")
                  .upsert(
                    { id: authUser.id, explanation_count: nextCount },
                    { onConflict: "id" }
                  );
                if (upsertErr) console.error("User upsert failed:", upsertErr);

                const { data: inserted, error: explainErr } = await supabaseAdmin
                  .from("explanations")
                  .insert({
                    user_id: authUser.id,
                    medicine_name: finalMedicineName,
                    language,
                    explanation_text: fullExplanation,
                  })
                  .select("id")
                  .single();
                if (explainErr) {
                  console.error("Explanation insert failed:", explainErr);
                } else {
                  saved = true;
                  explanationId = inserted?.id ?? null;
                }
              } catch (dbErr) {
                console.error("DB persistence failed:", dbErr);
              }
            }
          }

          send({
            type: "done",
            usage_count: usageCount,
            saved,
            explanation_id: explanationId,
            generic_name: genericName,
            guest: !authUser,
            guestSearchesUsed: !authUser ? guestSearchesCount : undefined,
            guestLimit: GUEST_SEARCH_LIMIT,
          });
          controller.close();
        } catch (error) {
          const message =
            error instanceof Error ? error.message : "Unknown error";
          send({ type: "error", error: message });
          controller.close();
        }
      },
    });

    const responseHeaders: Record<string, string> = {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    };
    if (guestCookieToSet) {
      responseHeaders[
        "Set-Cookie"
      ] = `${GUEST_COOKIE_NAME}=${guestCookieToSet}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000`;
    }

    return new Response(stream, {
      headers: responseHeaders,
    });
  } catch (error) {
    console.error("Explain API error:", error);
    return NextResponse.json(
      { error: "Internal server error. Please try again." },
      { status: 500 }
    );
  }
}
