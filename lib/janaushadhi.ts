// Jan Aushadhi (PMBJP) generic-medicine matcher.
//
// Purpose: given a medicine name extracted via OCR (often a brand name, or a
// generic name with inconsistent formatting/typos), find the closest match
// in the official PMBJP price list so the app can surface the government
// generic price alongside the branded one — e.g. "same medicine, ₹40 instead
// of ₹300 at your nearest Jan Aushadhi Kendra".
//
// Data source: data/janaushadhi-products.json — 2439 rows extracted from the
// official PMBJP product list PDF (Sr. No. / Drug Code / Generic Name / Unit
// Size / MRP).

import products from "@/data/janaushadhi-products.json";

export interface JanaushadhiProduct {
  sr_no: number;
  drug_code: string;
  generic_name: string;
  unit_size: string;
  mrp: number;
}

export interface JanaushadhiMatch {
  product: JanaushadhiProduct;
  score: number; // 0..1, higher is better
}

const DATA = products as JanaushadhiProduct[];

export const JANAUSHADHI_TOTAL_COUNT = DATA.length;

const STOPWORDS = new Set([
  "ip", "bp", "usp", "tablets", "tablet", "capsules", "capsule", "injection",
  "syrup", "suspension", "oral", "eye", "ear", "drops", "drop", "cream",
  "ointment", "gel", "lotion", "solution", "powder", "sachet", "vial",
  "and", "for", "with", "of", "in", "the",
]);

function normalize(input: string): string {
  return input
    .toLowerCase()
    .replace(/[()%.,\/]/g, " ")
    // "500mg" and "500 mg" must tokenize identically
    .replace(/(\d)([a-z])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(input: string): string[] {
  return normalize(input)
    .split(" ")
    .filter((t) => t.length > 0 && !STOPWORDS.has(t));
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const curr = [i];
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + cost
      );
    }
    prev = curr;
  }
  return prev[n];
}

function similarity(a: string, b: string): number {
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 1;
  return 1 - levenshtein(a, b) / maxLen;
}

function tokenOverlap(aTokens: string[], bTokens: string[]): number {
  if (aTokens.length === 0 || bTokens.length === 0) return 0;
  const setA = new Set(aTokens);
  const setB = new Set(bTokens);
  let intersection = 0;
  setA.forEach((t) => {
    if (setB.has(t)) intersection++;
  });
  const union = new Set(aTokens.concat(bTokens)).size;
  return intersection / union;
}

const NORMALIZED_CACHE: { tokens: string[]; normalized: string }[] = DATA.map((p) => ({
  tokens: tokenize(p.generic_name),
  normalized: normalize(p.generic_name),
}));

/**
 * Find the best Jan Aushadhi generic matches for an OCR-extracted or
 * user-typed medicine name/description.
 */
export function matchJanaushadhi(
  query: string,
  topN = 3,
  minScore = 0.35
): JanaushadhiMatch[] {
  const queryNormalized = normalize(query);
  if (!queryNormalized) return [];

  const queryTokens = tokenize(query);

  const scored = DATA.map((product, i) => {
    const { tokens, normalized } = NORMALIZED_CACHE[i];
    const overlap = tokenOverlap(queryTokens, tokens);
    const editSim = similarity(queryNormalized, normalized);
    const containsBoost = normalized.includes(queryNormalized) ? 0.15 : 0;
    const score = Math.min(1, overlap * 0.7 + editSim * 0.3 + containsBoost);
    return { product, score };
  });

  return scored
    .filter((m) => m.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, topN);
}

/**
 * Search Jan Aushadhi products for the interactive generic lookup directory.
 * Prioritizes direct substring/prefix matches, then falls back to fuzzy matching.
 */
export function searchJanaushadhi(
  query: string,
  limit = 15
): JanaushadhiMatch[] {
  const qNorm = normalize(query);
  if (!qNorm) {
    return DATA.slice(0, limit).map((product) => ({ product, score: 1 }));
  }

  const qTokens = tokenize(query);
  const direct: JanaushadhiMatch[] = [];

  for (let i = 0; i < DATA.length; i++) {
    const product = DATA[i];
    const { tokens, normalized } = NORMALIZED_CACHE[i];
    const startsWith = normalized.startsWith(qNorm);
    const includes = normalized.includes(qNorm);
    if (startsWith || includes) {
      const overlap = tokenOverlap(qTokens, tokens);
      const score = startsWith ? 0.95 + overlap * 0.05 : 0.8 + overlap * 0.15;
      direct.push({ product, score });
    }
  }

  if (direct.length >= limit) {
    return direct.sort((a, b) => b.score - a.score).slice(0, limit);
  }

  const seen = new Set(direct.map((d) => d.product.sr_no));
  const fuzzy = matchJanaushadhi(query, limit * 2, 0.25).filter(
    (m) => !seen.has(m.product.sr_no)
  );

  return [...direct.sort((a, b) => b.score - a.score), ...fuzzy].slice(0, limit);
}
