import assert from "node:assert/strict";
import {
  buildExplainPrompt,
  extractGenericName,
  normalizeLanguage,
} from "../lib/ai";
import {
  JANAUSHADHI_TOTAL_COUNT,
  matchJanaushadhi,
  searchJanaushadhi,
} from "../lib/janaushadhi";

console.log("Running unit tests for lib/ai.ts and lib/janaushadhi.ts...");

// 1. normalizeLanguage
assert.equal(normalizeLanguage("HINDI"), "hindi");
assert.equal(normalizeLanguage("Tamil"), "tamil");
assert.equal(normalizeLanguage("unknown_lang"), "english");
assert.equal(normalizeLanguage(undefined), "english");

// 2. buildExplainPrompt
const prompt = buildExplainPrompt("Dolo 650");
assert.ok(prompt.includes("Medicine: Dolo 650"));
assert.ok(prompt.includes("GENERIC:"));

// 3. extractGenericName
const sampleRaw = `GENERIC: Paracetamol

**What is this medicine?**
Used for fever and mild pain.`;
const parsed = extractGenericName(sampleRaw);
assert.equal(parsed.genericName, "Paracetamol");
assert.ok(parsed.explanation.startsWith("**What is this medicine?**"));
assert.equal(parsed.explanation.includes("GENERIC:"), false);

const unknownRaw = "GENERIC: UNKNOWN\r\n\r\n**What is this medicine?**\r\nSample.";
const parsedUnknown = extractGenericName(unknownRaw);
assert.equal(parsedUnknown.genericName, null);
assert.ok(parsedUnknown.explanation.startsWith("**What is this medicine?**"));

const noHeaderRaw = "**What is this medicine?**\nPlain explanation.";
const parsedNoHeader = extractGenericName(noHeaderRaw);
assert.equal(parsedNoHeader.genericName, null);
assert.equal(parsedNoHeader.explanation, noHeaderRaw);

// 4. matchJanaushadhi & searchJanaushadhi
assert.equal(JANAUSHADHI_TOTAL_COUNT, 2439);
assert.deepEqual(matchJanaushadhi("   "), []);

const paracetamolMatches = matchJanaushadhi("Paracetamol 500mg", 3, 0.35);
assert.ok(paracetamolMatches.length > 0, "Should match Paracetamol");
assert.ok(
  paracetamolMatches[0].product.generic_name.toLowerCase().includes("paracetamol")
);

const searchDefault = searchJanaushadhi("", 10);
assert.equal(searchDefault.length, 10);

const searchMetformin = searchJanaushadhi("Metformin", 5);
assert.ok(searchMetformin.length > 0);
assert.ok(
  searchMetformin.every((m) =>
    m.product.generic_name.toLowerCase().includes("metformin")
  )
);

// 5. Brand-to-Generic search for Dolo, Paracetamol, Metformin
const searchDolo = searchJanaushadhi("Dolo", 5);
assert.ok(searchDolo.length > 0, "Should return generic matches for Dolo");
assert.ok(
  searchDolo.some((m) =>
    m.product.generic_name.toLowerCase().includes("paracetamol")
  ),
  "Dolo must map to Paracetamol"
);
assert.equal(searchDolo[0].matchedBrand, "Dolo");
assert.equal(searchDolo[0].genericEquivalent, "Paracetamol");

const searchDolo650 = searchJanaushadhi("Dolo 650", 5);
assert.ok(searchDolo650.length > 0, "Should match Dolo 650");
assert.ok(
  searchDolo650[0].product.generic_name.toLowerCase().includes("650"),
  "Top match for Dolo 650 should include 650mg strength"
);

const searchParaPartial = searchJanaushadhi("Para", 5);
assert.ok(searchParaPartial.length > 0, "Partial search 'Para' should return results");
assert.ok(
  searchParaPartial[0].product.generic_name.toLowerCase().includes("paracetamol")
);

console.log("✓ All unit tests passed!");
