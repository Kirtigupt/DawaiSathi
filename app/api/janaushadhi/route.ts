export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import {
  JANAUSHADHI_TOTAL_COUNT,
  searchJanaushadhiDetailed,
} from "@/lib/janaushadhi";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") || "";
  const rawLimit = parseInt(searchParams.get("limit") || "15", 10);
  const limit = Number.isFinite(rawLimit)
    ? Math.max(1, Math.min(rawLimit, 40))
    : 15;

  const searchResponse = searchJanaushadhiDetailed(query, limit);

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
