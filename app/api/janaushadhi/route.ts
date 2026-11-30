export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import {
  JANAUSHADHI_TOTAL_COUNT,
  lookupBrandToGeneric,
  searchJanaushadhiDetailed,
} from "@/lib/janaushadhi";
import { geminiResolveBrand, hasGoogleApiKey } from "@/lib/ai";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") || "").trim();
  const rawLimit = parseInt(searchParams.get("limit") || "15", 10);
  const limit = Number.isFinite(rawLimit)
    ? Math.max(1, Math.min(rawLimit, 40))
    : 15;

  let resolvedBrand = null;

  // If user searched a brand that isn't in our static dictionary, resolve active ingredients with AI
  if (query.length >= 3 && hasGoogleApiKey()) {
    const existing = lookupBrandToGeneric(query);
    if (!existing) {
      try {
        const aiResolved = await geminiResolveBrand(query);
        if (aiResolved && aiResolved.generic) {
          resolvedBrand = {
            generic: aiResolved.generic,
            brand: aiResolved.brand,
            strength: aiResolved.strength || null,
            typicalBrandedPrice: aiResolved.typicalBrandedPrice,
            typicalPack: aiResolved.typicalPack,
          };
        }
      } catch (err) {
        console.error("AI brand resolution failed:", err);
      }
    }
  }

  const searchResponse = searchJanaushadhiDetailed(
    query,
    limit,
    resolvedBrand || undefined
  );

  return NextResponse.json({
    totalProducts: JANAUSHADHI_TOTAL_COUNT,
    query,
    matchedBrand: searchResponse.matchedBrand ?? null,
    genericEquivalent: searchResponse.genericEquivalent ?? null,
    didYouMean: searchResponse.didYouMean ?? null,
    estimatedSavings: searchResponse.estimatedSavings ?? null,
    suggestions: searchResponse.suggestions ?? [],
    results: searchResponse.results.map((m) => ({
      ...m.product,
      score: Number(m.score.toFixed(3)),
      matchedBrand: m.matchedBrand ?? null,
      genericEquivalent: m.genericEquivalent ?? null,
      estimatedSavings: m.estimatedSavings ?? null,
      alternatives: m.alternatives ?? [],
    })),
  });
}
