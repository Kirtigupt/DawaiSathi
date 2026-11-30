import assert from "node:assert";
import {
  buildExplainPrompt,
  extractGenericName,
  normalizeLanguage,
} from "../lib/ai";
import {
  CHAT_TRANSLATIONS,
  getChatTranslations,
} from "../lib/chat-translations";
import type { Language } from "../types";
import {
  JANAUSHADHI_TOTAL_COUNT,
  matchJanaushadhi,
  searchJanaushadhi,
  searchJanaushadhiDetailed,
} from "../lib/janaushadhi";

console.log("Running comprehensive unit tests for lib/ai.ts, lib/chat-translations.ts and lib/janaushadhi.ts...");

// 1. normalizeLanguage
assert.equal(normalizeLanguage("HINDI"), "hindi");
assert.equal(normalizeLanguage("Tamil"), "tamil");
assert.equal(normalizeLanguage("unknown_lang"), "english");
assert.equal(normalizeLanguage(undefined), "english");
assert.equal(normalizeLanguage("hi"), "hindi");
assert.equal(normalizeLanguage("bn"), "bengali");
assert.equal(normalizeLanguage("te"), "telugu");
assert.equal(normalizeLanguage("ta"), "tamil");
assert.equal(normalizeLanguage("mr"), "marathi");
assert.equal(normalizeLanguage("gu"), "gujarati");
assert.equal(normalizeLanguage("kn"), "kannada");
assert.equal(normalizeLanguage("ml"), "malayalam");
assert.equal(normalizeLanguage("pa"), "punjabi");
assert.equal(normalizeLanguage("or"), "odia");

// 2. Chat language translations & suggested questions
console.log("Testing follow-up chat language translations...");
const supportedLangs: Language[] = [
  "english",
  "hindi",
  "bengali",
  "gujarati",
  "kannada",
  "malayalam",
  "marathi",
  "odia",
  "punjabi",
  "tamil",
  "telugu",
];

supportedLangs.forEach((lang) => {
  const trans = getChatTranslations(lang);
  assert.ok(trans, `Translations missing for ${lang}`);
  assert.equal(trans.suggestions.length, 4, `${lang} should have 4 suggested questions`);
  assert.ok(trans.placeholder && trans.placeholder.length > 5, `${lang} placeholder missing`);
  assert.ok(trans.assistantTitle && trans.assistantTitle.length > 0, `${lang} assistantTitle missing`);
  assert.ok(trans.assistantSubtitle && trans.assistantSubtitle.length > 0, `${lang} assistantSubtitle missing`);
  assert.ok(trans.orderOnline && trans.orderOnline.length > 0, `${lang} orderOnline missing`);
  assert.ok(trans.cheaperGeneric && trans.cheaperGeneric.length > 0, `${lang} cheaperGeneric missing`);
  assert.ok(trans.hideGeneric && trans.hideGeneric.length > 0, `${lang} hideGeneric missing`);
  assert.ok(trans.nearby && trans.nearby.length > 0, `${lang} nearby missing`);
  assert.ok(trans.askPharmacist && trans.askPharmacist.length > 0, `${lang} askPharmacist missing`);
  assert.ok(trans.resetChat && trans.resetChat.length > 0, `${lang} resetChat missing`);
  assert.ok(trans.copy && trans.copy.length > 0, `${lang} copy missing`);
  assert.ok(trans.copied && trans.copied.length > 0, `${lang} copied missing`);
  assert.ok(trans.sendHint && trans.sendHint.length > 0, `${lang} sendHint missing`);
  assert.ok(trans.disclaimer && trans.disclaimer.length > 0, `${lang} disclaimer missing`);
  assert.ok(trans.genericMrp && trans.genericMrp.length > 0, `${lang} genericMrp missing`);
  assert.ok(trans.languageLabel && trans.languageLabel.length > 0, `${lang} languageLabel missing`);

  // Ensure non-English languages do not have English suggestions
  if (lang !== "english") {
    assert.equal(
      trans.suggestions.includes("Can I take this after food?"),
      false,
      `${lang} must not contain English question "Can I take this after food?"`
    );
  }
});

// Explicit check for Hindi follow-up suggested questions
const hindiTrans = getChatTranslations("hindi");
assert.equal(hindiTrans.suggestions[0], "यह दवा किस काम आती है?");
assert.equal(hindiTrans.suggestions[1], "क्या इसे खाने के बाद ले सकते हैं?");
assert.equal(hindiTrans.suggestions[2], "इसके सामान्य दुष्प्रभाव (साइड इफेक्ट्स) क्या हैं?");
assert.equal(hindiTrans.suggestions[3], "क्या इसे दूसरी दवाओं के साथ ले सकते हैं?");
assert.equal(hindiTrans.placeholder, "खुराक, भोजन के नियम, साइड इफेक्ट्स के बारे में पूछें...");
assert.equal(hindiTrans.assistantTitle, "दवाई साथी सहायक");
assert.equal(hindiTrans.orderOnline, "ऑनलाइन ऑर्डर करें");
assert.equal(hindiTrans.cheaperGeneric, "सस्ती जेनेरिक दवा");
assert.equal(hindiTrans.askPharmacist, "फार्मासिस्ट से पूछें (निःशुल्क)");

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

// 5. Generic searches: Paracetamol, Metformin
const searchParacetamol = searchJanaushadhiDetailed("Paracetamol", 5);
assert.ok(searchParacetamol.results.length > 0);
assert.equal(searchParacetamol.results[0].product.generic_name, "Paracetamol Tablets IP 500 mg");
assert.equal(searchParacetamol.results[0].product.mrp, 6.57);

const searchMetformin = searchJanaushadhiDetailed("Metformin", 5);
assert.ok(searchMetformin.results.length > 0);
assert.ok(
  searchMetformin.results.every((m) =>
    m.product.generic_name.toLowerCase().includes("metformin")
  )
);
assert.equal(searchMetformin.results[0].product.generic_name, "Metformin Hydrochloride Tablets IP 500mg");
assert.equal(searchMetformin.results[0].product.mrp, 6.19);

// 6. Brand-to-Generic search for Dolo (case variations, dosage, glued numbers, and partials)
const searchDolo = searchJanaushadhiDetailed("Dolo", 5);
assert.ok(searchDolo.results.length > 0, "Should return generic matches for Dolo");
assert.equal(searchDolo.matchedBrand, "Dolo");
assert.equal(searchDolo.genericEquivalent, "Paracetamol");
assert.equal(searchDolo.results[0].product.generic_name, "Paracetamol Tablets IP 650 mg");
assert.equal(searchDolo.results[0].product.mrp, 14.07);

const searchDoloLower = searchJanaushadhiDetailed("dolo", 5);
assert.equal(searchDoloLower.matchedBrand, "Dolo");
assert.equal(searchDoloLower.results[0].product.generic_name, "Paracetamol Tablets IP 650 mg");

const searchDolo650 = searchJanaushadhiDetailed("Dolo 650", 5);
assert.equal(searchDolo650.results[0].product.generic_name, "Paracetamol Tablets IP 650 mg");

const searchDoloGlued = searchJanaushadhiDetailed("dolo650", 5);
assert.equal(searchDoloGlued.results[0].product.generic_name, "Paracetamol Tablets IP 650 mg");

const searchDolPartial = searchJanaushadhiDetailed("dol", 5);
assert.equal(searchDolPartial.matchedBrand, "Dolo");
assert.equal(searchDolPartial.results[0].product.generic_name, "Paracetamol Tablets IP 650 mg");

// 7. Other common brands: Crocin, Calpol, Glycomet, Augmentin, Clavam, Pan 40
const searchCrocin = searchJanaushadhiDetailed("Crocin", 5);
assert.equal(searchCrocin.matchedBrand, "Crocin");
assert.equal(searchCrocin.results[0].product.generic_name, "Paracetamol Tablets IP 500 mg");
assert.equal(searchCrocin.results[0].product.mrp, 6.57);

const searchCalpol = searchJanaushadhiDetailed("Calpol", 5);
assert.equal(searchCalpol.matchedBrand, "Calpol");
assert.equal(searchCalpol.results[0].product.generic_name, "Paracetamol Tablets IP 500 mg");

// Test Lenol ER brand-to-generic resolution & strict salt matching
const searchLenolER = searchJanaushadhiDetailed("Lenol ER", 5);
assert.equal(searchLenolER.matchedBrand, "Lenol ER");
assert.equal(searchLenolER.genericEquivalent, "Paracetamol");
assert.equal(searchLenolER.results[0].product.generic_name, "Paracetamol Tablets IP 650 mg");
assert.equal(searchLenolER.results[0].product.mrp, 14.07);
assert.ok(
  searchLenolER.results.every((r) =>
    r.product.generic_name.toLowerCase().includes("paracetamol")
  ),
  "All Lenol ER generic results must strictly contain Paracetamol"
);
assert.ok(
  searchLenolER.results.every(
    (r) => !r.product.generic_name.toLowerCase().includes(" and ")
  ),
  "Lenol ER results must not include combination drugs"
);
assert.ok(
  searchLenolER.results.every((r) => r.product.generic_name.includes("650")),
  "Lenol ER results must all be 650 mg strength"
);

const searchLanol = searchJanaushadhiDetailed("lanol er", 5);
assert.equal(searchLanol.matchedBrand, "Lanol ER");
assert.equal(searchLanol.genericEquivalent, "Paracetamol");

const searchGlycomet = searchJanaushadhiDetailed("Glycomet", 5);
assert.equal(searchGlycomet.matchedBrand, "Glycomet");
assert.equal(searchGlycomet.genericEquivalent, "Metformin");
assert.equal(searchGlycomet.results[0].product.generic_name, "Metformin Hydrochloride Tablets IP 500mg");

const searchAugmentin = searchJanaushadhiDetailed("Augmentin", 5);
assert.equal(searchAugmentin.matchedBrand, "Augmentin");
assert.equal(searchAugmentin.genericEquivalent, "Amoxycillin and Potassium Clavulanate");
assert.ok(searchAugmentin.results.length > 0);

const searchClavam = searchJanaushadhiDetailed("Clavam 625", 5);
assert.equal(searchClavam.matchedBrand, "Clavam 625");
assert.equal(searchClavam.genericEquivalent, "Amoxycillin and Potassium Clavulanate");
assert.ok(searchClavam.results.length > 0);

const searchPan40 = searchJanaushadhiDetailed("Pan 40", 5);
assert.equal(searchPan40.matchedBrand, "Pan 40");
assert.equal(searchPan40.genericEquivalent, "Pantoprazole");
assert.equal(searchPan40.results[0].product.generic_name, "Pantoprazole Gastro Resistant Tablets IP 40 mg");
assert.equal(searchPan40.results[0].product.mrp, 11.35);

// 8. Partial generic searches: para, metfor
const searchPara = searchJanaushadhiDetailed("para", 5);
assert.ok(searchPara.results.length > 0);
assert.ok(searchPara.results[0].product.generic_name.toLowerCase().includes("paracetamol"));

const searchMetfor = searchJanaushadhiDetailed("metfor", 5);
assert.ok(searchMetfor.results.length > 0);
assert.ok(searchMetfor.results[0].product.generic_name.toLowerCase().includes("metformin"));

// 9. Typo tolerance in generic salts: paracetemol, paracitamol, metformn, amoxillin, pantaprazole, ceterizine
console.log("Testing generic typos & spelling variations...");
const typoParacetemol = searchJanaushadhiDetailed("paracetemol", 5);
assert.ok(typoParacetemol.results.length > 0, "Should match paracetemol");
assert.equal(typoParacetemol.didYouMean, "Paracetamol");
assert.ok(typoParacetemol.results[0].product.generic_name.toLowerCase().includes("paracetamol"));

const typoParacitamol = searchJanaushadhiDetailed("paracitamol", 5);
assert.ok(typoParacitamol.results.length > 0, "Should match paracitamol");
assert.ok(typoParacitamol.results[0].product.generic_name.toLowerCase().includes("paracetamol"));

const typoMetformn = searchJanaushadhiDetailed("metformn", 5);
assert.ok(typoMetformn.results.length > 0, "Should match metformn");
assert.equal(typoMetformn.didYouMean, "Metformin");
assert.ok(typoMetformn.results[0].product.generic_name.toLowerCase().includes("metformin"));

const typoAmoxillin = searchJanaushadhiDetailed("amoxillin", 5);
assert.ok(typoAmoxillin.results.length > 0, "Should match amoxillin");
assert.ok(typoAmoxillin.results[0].product.generic_name.toLowerCase().includes("amoxycillin"));

const typoPantaprazole = searchJanaushadhiDetailed("pantaprazole", 5);
assert.ok(typoPantaprazole.results.length > 0, "Should match pantaprazole");
assert.ok(typoPantaprazole.results[0].product.generic_name.toLowerCase().includes("pantoprazole"));

const typoCeterizine = searchJanaushadhiDetailed("ceterizine", 5);
assert.ok(typoCeterizine.results.length > 0, "Should match ceterizine");
assert.ok(typoCeterizine.results[0].product.generic_name.toLowerCase().includes("cetirizine"));

// 10. Typo tolerance in brand names: doloo, augmentn, combiflamm, glycomett
console.log("Testing brand typos...");
const typoDoloo = searchJanaushadhiDetailed("doloo", 5);
assert.ok(typoDoloo.results.length > 0, "Should match doloo");
assert.equal(typoDoloo.matchedBrand, "Dolo");
assert.equal(typoDoloo.didYouMean, "Dolo");

const typoAugmentn = searchJanaushadhiDetailed("augmentn", 5);
assert.ok(typoAugmentn.results.length > 0, "Should match augmentn");
assert.equal(typoAugmentn.matchedBrand, "Augmentin");
assert.equal(typoAugmentn.didYouMean, "Augmentin");

const typoCombiflamm = searchJanaushadhiDetailed("combiflamm", 5);
assert.ok(typoCombiflamm.results.length > 0, "Should match combiflamm");
assert.equal(typoCombiflamm.matchedBrand, "Combiflam");

// 11. Savings calculation
console.log("Testing savings calculations...");
assert.ok(searchDolo.estimatedSavings, "Dolo should have estimated savings");
assert.equal(searchDolo.estimatedSavings?.typicalBrandedPrice, 34);
assert.ok(searchDolo.estimatedSavings?.savingsPercent >= 50, "Dolo savings >= 50%");
assert.ok(searchDolo.estimatedSavings?.savingsAmount > 15, "Dolo savings amount > ₹15");

assert.ok(searchAugmentin.estimatedSavings, "Augmentin should have estimated savings");
assert.equal(searchAugmentin.estimatedSavings?.typicalBrandedPrice, 223);
assert.ok(searchAugmentin.estimatedSavings?.savingsPercent >= 70, "Augmentin savings >= 70%");

assert.ok(searchPan40.estimatedSavings, "Pan 40 should have estimated savings");
assert.equal(searchPan40.estimatedSavings?.typicalBrandedPrice, 155);
assert.ok(searchPan40.estimatedSavings?.savingsPercent >= 85, "Pan 40 savings >= 85%");

// 12. Available alternatives
console.log("Testing available alternatives...");
const topDoloResult = searchDolo.results[0];
assert.ok(topDoloResult.alternatives && topDoloResult.alternatives.length >= 2, "Dolo should have >= 2 alternatives");
topDoloResult.alternatives?.forEach((alt) => {
  assert.ok(alt.drug_code, "Alternative has drug_code");
  assert.ok(alt.generic_name, "Alternative has generic_name");
  assert.ok(alt.mrp > 0, "Alternative has mrp > 0");
});

const topMetforminResult = searchMetformin.results[0];
assert.ok(topMetforminResult.alternatives && topMetforminResult.alternatives.length >= 2, "Metformin should have >= 2 alternatives");

// 13. Non-existent query and suggestions
console.log("Testing fallback suggestions on non-existent query...");
const searchNonExistent = searchJanaushadhiDetailed("xyznonexistent", 5);
assert.equal(searchNonExistent.results.length, 0);
assert.ok(searchNonExistent.suggestions.length > 0, "Should provide suggestions when no matches found");

console.log("✓ All comprehensive unit tests passed successfully!");
