// Jan Aushadhi (PMBJP) generic-medicine matcher and search engine.
//
// Purpose: Given a brand name (e.g. Dolo, Crocin, Glycomet, Augmentin),
// generic salt name, active ingredient, or partial name, find the closest
// verified matches in the official PMBJP price list.
//
// Data source: data/janaushadhi-products.json — 2,439 rows extracted from the
// official PMBJP product list (Sr. No. / Drug Code / Generic Name / Unit Size / MRP).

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
  matchedBrand?: string;
  genericEquivalent?: string;
}

export interface JanaushadhiSearchResult {
  query: string;
  matchedBrand?: string | null;
  genericEquivalent?: string | null;
  suggestions: string[];
  results: JanaushadhiMatch[];
}

export interface BrandMapping {
  generic: string;
  brand: string;
  defaultStrength?: string;
}

const DATA = products as JanaushadhiProduct[];

export const JANAUSHADHI_TOTAL_COUNT = DATA.length;

// Comprehensive dictionary of top Indian brand names mapped to their verified generic salts.
export const BRAND_TO_GENERIC: Record<string, BrandMapping> = {
  // Analgesics, Antipyretics, NSAIDs
  dolo: { generic: "Paracetamol", brand: "Dolo", defaultStrength: "650" },
  crocin: { generic: "Paracetamol", brand: "Crocin", defaultStrength: "500" },
  calpol: { generic: "Paracetamol", brand: "Calpol", defaultStrength: "500" },
  pacimol: { generic: "Paracetamol", brand: "Pacimol", defaultStrength: "500" },
  febrinil: { generic: "Paracetamol", brand: "Febrinil", defaultStrength: "500" },
  pyragesic: { generic: "Paracetamol", brand: "Pyragesic", defaultStrength: "500" },
  "sumo l": { generic: "Paracetamol", brand: "Sumo L", defaultStrength: "650" },
  "p 650": { generic: "Paracetamol", brand: "P-650", defaultStrength: "650" },
  "p-650": { generic: "Paracetamol", brand: "P-650", defaultStrength: "650" },
  combiflam: { generic: "Ibuprofen and Paracetamol", brand: "Combiflam" },
  brufen: { generic: "Ibuprofen", brand: "Brufen", defaultStrength: "400" },
  voveran: { generic: "Diclofenac", brand: "Voveran", defaultStrength: "50" },
  zerodol: { generic: "Aceclofenac and Paracetamol", brand: "Zerodol" },
  "zerodol p": { generic: "Aceclofenac and Paracetamol", brand: "Zerodol P" },
  "zerodol sp": { generic: "Aceclofenac, Paracetamol and Serratiopeptidase", brand: "Zerodol SP" },
  hifenac: { generic: "Aceclofenac and Paracetamol", brand: "Hifenac" },
  "hifenac p": { generic: "Aceclofenac and Paracetamol", brand: "Hifenac P" },
  meftal: { generic: "Mefenamic Acid", brand: "Meftal", defaultStrength: "500" },
  "meftal spas": { generic: "Mefenamic Acid and Dicyclomine", brand: "Meftal Spas" },
  ultracet: { generic: "Tramadol and Paracetamol", brand: "Ultracet" },
  disprin: { generic: "Aspirin", brand: "Disprin", defaultStrength: "325" },
  ecosprin: { generic: "Aspirin", brand: "Ecosprin", defaultStrength: "75" },
  saridon: { generic: "Paracetamol, Propyphenazone and Caffeine", brand: "Saridon" },
  nimulid: { generic: "Nimesulide", brand: "Nimulid", defaultStrength: "100" },
  nise: { generic: "Nimesulide", brand: "Nise", defaultStrength: "100" },

  // Antidiabetics
  glycomet: { generic: "Metformin", brand: "Glycomet", defaultStrength: "500" },
  glyciphage: { generic: "Metformin", brand: "Glyciphage", defaultStrength: "500" },
  gluconorm: { generic: "Metformin", brand: "Gluconorm", defaultStrength: "500" },
  "glycomet gp": { generic: "Glimepiride and Metformin", brand: "Glycomet GP" },
  "gluconorm g": { generic: "Glimepiride and Metformin", brand: "Gluconorm G" },
  amaryl: { generic: "Glimepiride", brand: "Amaryl", defaultStrength: "1" },
  "amaryl m": { generic: "Glimepiride and Metformin", brand: "Amaryl M" },
  janumet: { generic: "Sitagliptin and Metformin", brand: "Janumet" },
  januvia: { generic: "Sitagliptin", brand: "Januvia", defaultStrength: "100" },
  "galvus met": { generic: "Vildagliptin and Metformin", brand: "Galvus Met" },
  galvus: { generic: "Vildagliptin", brand: "Galvus", defaultStrength: "50" },
  "jalra m": { generic: "Vildagliptin and Metformin", brand: "Jalra M" },
  jalra: { generic: "Vildagliptin", brand: "Jalra", defaultStrength: "50" },
  teneliglip: { generic: "Teneligliptin", brand: "Teneliglip", defaultStrength: "20" },
  ziten: { generic: "Teneligliptin", brand: "Ziten", defaultStrength: "20" },
  trajenta: { generic: "Linagliptin", brand: "Trajenta", defaultStrength: "5" },
  "trajenta duo": { generic: "Linagliptin and Metformin", brand: "Trajenta Duo" },
  forxiga: { generic: "Dapagliflozin", brand: "Forxiga", defaultStrength: "10" },
  oxra: { generic: "Dapagliflozin", brand: "Oxra", defaultStrength: "10" },
  dapavel: { generic: "Dapagliflozin", brand: "Dapavel", defaultStrength: "10" },
  jardiance: { generic: "Empagliflozin", brand: "Jardiance", defaultStrength: "10" },
  glynase: { generic: "Glipizide", brand: "Glynase", defaultStrength: "5" },
  daonil: { generic: "Glibenclamide", brand: "Daonil", defaultStrength: "5" },

  // Gastrointestinal / PPIs / Antacids
  pan: { generic: "Pantoprazole", brand: "Pan", defaultStrength: "40" },
  "pan 40": { generic: "Pantoprazole", brand: "Pan 40", defaultStrength: "40" },
  "pan 20": { generic: "Pantoprazole", brand: "Pan 20", defaultStrength: "20" },
  "pan d": { generic: "Pantoprazole and Domperidone", brand: "Pan D" },
  "pan-d": { generic: "Pantoprazole and Domperidone", brand: "Pan-D" },
  pantocid: { generic: "Pantoprazole", brand: "Pantocid", defaultStrength: "40" },
  "pantocid 40": { generic: "Pantoprazole", brand: "Pantocid 40", defaultStrength: "40" },
  "pantocid d": { generic: "Pantoprazole and Domperidone", brand: "Pantocid D" },
  pantodac: { generic: "Pantoprazole", brand: "Pantodac", defaultStrength: "40" },
  pantop: { generic: "Pantoprazole", brand: "Pantop", defaultStrength: "40" },
  omez: { generic: "Omeprazole", brand: "Omez", defaultStrength: "20" },
  "omez 20": { generic: "Omeprazole", brand: "Omez 20", defaultStrength: "20" },
  "omez d": { generic: "Omeprazole and Domperidone", brand: "Omez D" },
  razo: { generic: "Rabeprazole", brand: "Razo", defaultStrength: "20" },
  "razo 20": { generic: "Rabeprazole", brand: "Razo 20", defaultStrength: "20" },
  "razo d": { generic: "Rabeprazole and Domperidone", brand: "Razo D" },
  rabicad: { generic: "Rabeprazole", brand: "Rabicad", defaultStrength: "20" },
  rabicip: { generic: "Rabeprazole", brand: "Rabicip", defaultStrength: "20" },
  rantac: { generic: "Ranitidine", brand: "Rantac", defaultStrength: "150" },
  "rantac 150": { generic: "Ranitidine", brand: "Rantac 150", defaultStrength: "150" },
  aciloc: { generic: "Ranitidine", brand: "Aciloc", defaultStrength: "150" },
  "aciloc 150": { generic: "Ranitidine", brand: "Aciloc 150", defaultStrength: "150" },
  zinetac: { generic: "Ranitidine", brand: "Zinetac", defaultStrength: "150" },
  nexpro: { generic: "Esomeprazole", brand: "Nexpro", defaultStrength: "40" },
  gelusil: { generic: "Aluminium Hydroxide, Magnesium Hydroxide and Simethicone", brand: "Gelusil" },
  digene: { generic: "Aluminium Hydroxide, Magnesium Hydroxide and Simethicone", brand: "Digene" },
  mucaine: { generic: "Oxetacaine, Aluminium Hydroxide and Magnesium Hydroxide", brand: "Mucaine" },
  sucrafil: { generic: "Sucralfate", brand: "Sucrafil" },
  vomikind: { generic: "Ondansetron", brand: "Vomikind", defaultStrength: "4" },
  emset: { generic: "Ondansetron", brand: "Emset", defaultStrength: "4" },
  domstal: { generic: "Domperidone", brand: "Domstal", defaultStrength: "10" },
  cremaffin: { generic: "Liquid Paraffin and Milk of Magnesia", brand: "Cremaffin" },
  duphalac: { generic: "Lactulose", brand: "Duphalac" },

  // Antibiotics & Antimicrobials
  augmentin: { generic: "Amoxycillin and Potassium Clavulanate", brand: "Augmentin", defaultStrength: "625" },
  "augmentin 625": { generic: "Amoxycillin and Potassium Clavulanate", brand: "Augmentin 625", defaultStrength: "625" },
  "augmentin 375": { generic: "Amoxycillin and Potassium Clavulanate", brand: "Augmentin 375", defaultStrength: "375" },
  "augmentin duo": { generic: "Amoxycillin and Potassium Clavulanate", brand: "Augmentin Duo", defaultStrength: "625" },
  moxclav: { generic: "Amoxycillin and Potassium Clavulanate", brand: "Moxclav", defaultStrength: "625" },
  clamp: { generic: "Amoxycillin and Potassium Clavulanate", brand: "Clamp", defaultStrength: "625" },
  moxikind: { generic: "Amoxycillin", brand: "Moxikind", defaultStrength: "500" },
  "moxikind cv": { generic: "Amoxycillin and Potassium Clavulanate", brand: "Moxikind CV", defaultStrength: "625" },
  novamox: { generic: "Amoxycillin", brand: "Novamox", defaultStrength: "500" },
  azithral: { generic: "Azithromycin", brand: "Azithral", defaultStrength: "500" },
  "azithral 500": { generic: "Azithromycin", brand: "Azithral 500", defaultStrength: "500" },
  "azithral 250": { generic: "Azithromycin", brand: "Azithral 250", defaultStrength: "250" },
  aziwok: { generic: "Azithromycin", brand: "Aziwok", defaultStrength: "500" },
  zifi: { generic: "Cefixime", brand: "Zifi", defaultStrength: "200" },
  "zifi 200": { generic: "Cefixime", brand: "Zifi 200", defaultStrength: "200" },
  "taxim-o": { generic: "Cefixime", brand: "Taxim-O", defaultStrength: "200" },
  "taxim o": { generic: "Cefixime", brand: "Taxim-O", defaultStrength: "200" },
  taxim: { generic: "Cefotaxime", brand: "Taxim" },
  monocef: { generic: "Ceftriaxone", brand: "Monocef", defaultStrength: "1000" },
  cifran: { generic: "Ciprofloxacin", brand: "Cifran", defaultStrength: "500" },
  ciplox: { generic: "Ciprofloxacin", brand: "Ciplox", defaultStrength: "500" },
  levomac: { generic: "Levofloxacin", brand: "Levomac", defaultStrength: "500" },
  levoflox: { generic: "Levofloxacin", brand: "Levoflox", defaultStrength: "500" },
  oflox: { generic: "Ofloxacin", brand: "Oflox", defaultStrength: "200" },
  zanocin: { generic: "Ofloxacin", brand: "Zanocin", defaultStrength: "200" },
  norbactin: { generic: "Norfloxacin", brand: "Norbactin", defaultStrength: "400" },
  metrogyl: { generic: "Metronidazole", brand: "Metrogyl", defaultStrength: "400" },
  flagyl: { generic: "Metronidazole", brand: "Flagyl", defaultStrength: "400" },
  doxy: { generic: "Doxycycline", brand: "Doxy", defaultStrength: "100" },
  ceftum: { generic: "Cefuroxime Axetil", brand: "Ceftum", defaultStrength: "500" },
  sporidex: { generic: "Cephalexin", brand: "Sporidex", defaultStrength: "500" },
  phexin: { generic: "Cephalexin", brand: "Phexin", defaultStrength: "500" },

  // Cardiovascular & Antihypertensive
  telma: { generic: "Telmisartan", brand: "Telma", defaultStrength: "40" },
  "telma 40": { generic: "Telmisartan", brand: "Telma 40", defaultStrength: "40" },
  "telma 20": { generic: "Telmisartan", brand: "Telma 20", defaultStrength: "20" },
  "telma 80": { generic: "Telmisartan", brand: "Telma 80", defaultStrength: "80" },
  "telma h": { generic: "Telmisartan and Hydrochlorothiazide", brand: "Telma H" },
  "telma am": { generic: "Telmisartan and Amlodipine", brand: "Telma AM" },
  telmikind: { generic: "Telmisartan", brand: "Telmikind", defaultStrength: "40" },
  amlong: { generic: "Amlodipine", brand: "Amlong", defaultStrength: "5" },
  "amlong 5": { generic: "Amlodipine", brand: "Amlong 5", defaultStrength: "5" },
  "amlong 2.5": { generic: "Amlodipine", brand: "Amlong 2.5", defaultStrength: "2.5" },
  stamlo: { generic: "Amlodipine", brand: "Stamlo", defaultStrength: "5" },
  atorva: { generic: "Atorvastatin", brand: "Atorva", defaultStrength: "10" },
  "atorva 10": { generic: "Atorvastatin", brand: "Atorva 10", defaultStrength: "10" },
  "atorva 20": { generic: "Atorvastatin", brand: "Atorva 20", defaultStrength: "20" },
  "atorva 40": { generic: "Atorvastatin", brand: "Atorva 40", defaultStrength: "40" },
  atorlip: { generic: "Atorvastatin", brand: "Atorlip", defaultStrength: "10" },
  lipitor: { generic: "Atorvastatin", brand: "Lipitor", defaultStrength: "10" },
  rosuvas: { generic: "Rosuvastatin", brand: "Rosuvas", defaultStrength: "10" },
  betaloc: { generic: "Metoprolol", brand: "Betaloc", defaultStrength: "50" },
  metolar: { generic: "Metoprolol", brand: "Metolar", defaultStrength: "50" },
  cilacar: { generic: "Cilnidipine", brand: "Cilacar", defaultStrength: "10" },
  cardace: { generic: "Ramipril", brand: "Cardace", defaultStrength: "5" },
  losar: { generic: "Losartan", brand: "Losar", defaultStrength: "50" },
  envas: { generic: "Enalapril", brand: "Envas", defaultStrength: "5" },
  ciplar: { generic: "Propranolol", brand: "Ciplar", defaultStrength: "40" },

  // Allergies & Respiratory
  allegra: { generic: "Fexofenadine", brand: "Allegra", defaultStrength: "120" },
  "allegra 120": { generic: "Fexofenadine", brand: "Allegra 120", defaultStrength: "120" },
  "allegra 180": { generic: "Fexofenadine", brand: "Allegra 180", defaultStrength: "180" },
  okacet: { generic: "Cetirizine", brand: "Okacet", defaultStrength: "10" },
  cetzine: { generic: "Cetirizine", brand: "Cetzine", defaultStrength: "10" },
  zyrtec: { generic: "Cetirizine", brand: "Zyrtec", defaultStrength: "10" },
  avil: { generic: "Pheniramine", brand: "Avil", defaultStrength: "25" },
  levocet: { generic: "Levocetirizine", brand: "Levocet", defaultStrength: "5" },
  "montair lc": { generic: "Montelukast and Levocetirizine", brand: "Montair LC" },
  "montair-lc": { generic: "Montelukast and Levocetirizine", brand: "Montair LC" },
  montair: { generic: "Montelukast", brand: "Montair", defaultStrength: "10" },
  ascoril: { generic: "Levosalbutamol, Ambroxol and Guaiphenesin", brand: "Ascoril" },
  "ascoril ls": { generic: "Levosalbutamol, Ambroxol and Guaiphenesin", brand: "Ascoril LS" },
  asthalin: { generic: "Salbutamol", brand: "Asthalin", defaultStrength: "4" },
  deriphyllin: { generic: "Etophylline and Theophylline", brand: "Deriphyllin" },
  duolin: { generic: "Levosalbutamol and Ipratropium", brand: "Duolin" },
  budecort: { generic: "Budesonide", brand: "Budecort", defaultStrength: "200" },
  foracort: { generic: "Formoterol and Budesonide", brand: "Foracort", defaultStrength: "200" },
  seroflo: { generic: "Salmeterol and Fluticasone", brand: "Seroflo", defaultStrength: "250" },

  // Vitamins, Minerals & Supplements
  shelcal: { generic: "Calcium and Vitamin D3", brand: "Shelcal", defaultStrength: "500" },
  "shelcal 500": { generic: "Calcium and Vitamin D3", brand: "Shelcal 500", defaultStrength: "500" },
  becosules: { generic: "Vitamin B Complex", brand: "Becosules" },
  limcee: { generic: "Ascorbic Acid", brand: "Limcee", defaultStrength: "500" },
  celin: { generic: "Ascorbic Acid", brand: "Celin", defaultStrength: "500" },
  "celin 500": { generic: "Ascorbic Acid", brand: "Celin 500", defaultStrength: "500" },
  zincovit: { generic: "Multivitamin", brand: "Zincovit" },
  supradyn: { generic: "Multivitamin", brand: "Supradyn" },
  "orofer xt": { generic: "Ferrous Ascorbate and Folic Acid", brand: "Orofer XT" },
  evion: { generic: "Vitamin E", brand: "Evion", defaultStrength: "400" },
  "evion 400": { generic: "Vitamin E", brand: "Evion 400", defaultStrength: "400" },
  calcirol: { generic: "Cholecalciferol", brand: "Calcirol", defaultStrength: "60000" },
  folvite: { generic: "Folic Acid", brand: "Folvite", defaultStrength: "5" },
  eldoper: { generic: "Loperamide", brand: "Eldoper", defaultStrength: "2" },
  stemetil: { generic: "Prochlorperazine", brand: "Stemetil", defaultStrength: "5" },
  betadine: { generic: "Povidone Iodine", brand: "Betadine" },
  "t-bact": { generic: "Mupirocin", brand: "T-Bact" },
  candid: { generic: "Clotrimazole", brand: "Candid" },
  omnacortil: { generic: "Prednisolone", brand: "Omnacortil", defaultStrength: "10" },
  dexona: { generic: "Dexamethasone", brand: "Dexona", defaultStrength: "0.5" },
  thyronorm: { generic: "Levothyroxine", brand: "Thyronorm", defaultStrength: "100" },
  eltroxin: { generic: "Levothyroxine", brand: "Eltroxin", defaultStrength: "100" },
};

const STOPWORDS = new Set([
  "ip", "bp", "usp", "tablets", "tablet", "capsules", "capsule", "injection",
  "syrup", "suspension", "oral", "eye", "ear", "drops", "drop", "cream",
  "ointment", "gel", "lotion", "solution", "powder", "sachet", "vial",
  "and", "for", "with", "of", "in", "the", "mg", "ml", "gm", "mcg",
]);

const POPULAR_SUGGESTIONS = [
  "Paracetamol",
  "Metformin",
  "Pantoprazole",
  "Amoxicillin",
  "Atorvastatin",
  "Azithromycin",
  "Cetirizine",
  "Telmisartan",
];

export function normalize(input: string): string {
  return input
    .toLowerCase()
    .replace(/[()%.,\/]/g, " ")
    .replace(/(\d)([a-z])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenize(input: string): string[] {
  return normalize(input)
    .split(" ")
    .filter((t) => t.length > 0 && !STOPWORDS.has(t));
}

export function normalizeSynonyms(text: string): string {
  let norm = normalize(text);
  norm = norm.replace(/\bamoxicillin\b/g, "amoxycillin");
  norm = norm.replace(/\bacetaminophen\b/g, "paracetamol");
  norm = norm.replace(/\bvitamin\s*c\b/g, "ascorbic acid");
  norm = norm.replace(/\bvitamin\s*d3?\b/g, "cholecalciferol");
  norm = norm.replace(/\bvitamin\s*b\b/g, "vitamin b complex");
  return norm;
}

export function lookupBrandToGeneric(query: string): {
  brand: string;
  generic: string;
  strength: string | null;
} | null {
  const norm = normalize(query);
  if (!norm) return null;

  // Direct exact match
  if (BRAND_TO_GENERIC[norm]) {
    const entry = BRAND_TO_GENERIC[norm];
    return {
      brand: entry.brand,
      generic: entry.generic,
      strength: entry.defaultStrength || null,
    };
  }

  // Prefix match (e.g. "dolo 650", "glycomet 500", "pan 40 tab")
  for (const [key, entry] of Object.entries(BRAND_TO_GENERIC)) {
    if (norm === key || norm.startsWith(key + " ") || norm.startsWith(key + "-")) {
      const remainder = norm.slice(key.length).trim();
      const numMatch = remainder.match(/\b\d+(\.\d+)?\b/);
      const strength = numMatch ? numMatch[0] : (entry.defaultStrength || null);
      return {
        brand: entry.brand,
        generic: entry.generic,
        strength,
      };
    }
  }

  return null;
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
  const brandInfo = lookupBrandToGeneric(query);
  const effectiveQuery = brandInfo
    ? `${brandInfo.generic} ${brandInfo.strength || ""}`.trim()
    : query;

  const queryNormalized = normalizeSynonyms(effectiveQuery);
  if (!queryNormalized) return [];

  const queryTokens = tokenize(queryNormalized);

  const scored = DATA.map((product, i) => {
    const { tokens, normalized } = NORMALIZED_CACHE[i];
    const overlap = tokenOverlap(queryTokens, tokens);
    const editSim = similarity(queryNormalized, normalized);
    const containsBoost = normalized.includes(queryNormalized) ? 0.2 : 0;
    const score = Math.min(1, overlap * 0.65 + editSim * 0.2 + containsBoost);
    return {
      product,
      score,
      matchedBrand: brandInfo ? brandInfo.brand : undefined,
      genericEquivalent: brandInfo ? brandInfo.generic : undefined,
    };
  });

  return scored
    .filter((m) => m.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, topN);
}

/**
 * Search Jan Aushadhi products with brand-to-generic mapping, partial matching,
 * monotherapy ranking, strength boosting, and verified suggestions.
 */
export function searchJanaushadhiDetailed(
  query: string,
  limit = 15
): JanaushadhiSearchResult {
  const qNorm = normalize(query);
  if (!qNorm) {
    return {
      query,
      suggestions: POPULAR_SUGGESTIONS,
      results: DATA.slice(0, limit).map((product) => ({ product, score: 1 })),
    };
  }

  // 1. Resolve brand name if searched
  const brandInfo = lookupBrandToGeneric(query);
  const searchTarget = brandInfo ? brandInfo.generic : query;
  const numMatch = qNorm.match(/\b\d+(\.\d+)?\b/);
  const targetStrength = brandInfo?.strength || (numMatch ? numMatch[0] : null);

  const targetNorm = normalizeSynonyms(searchTarget);
  const keyTokens = tokenize(targetNorm).filter((t) => t.length > 2);

  const directMatches: JanaushadhiMatch[] = [];

  for (let i = 0; i < DATA.length; i++) {
    const product = DATA[i];
    const { tokens, normalized } = NORMALIZED_CACHE[i];

    const startsWith = normalized.startsWith(targetNorm);
    const includesTarget = normalized.includes(targetNorm);
    const allTokensMatch =
      keyTokens.length > 0 && keyTokens.every((tok) => normalized.includes(tok));
    const anyTokenStartsWith =
      keyTokens.length > 0 &&
      keyTokens.some((tok) =>
        tokens.some((prodTok) => prodTok.startsWith(tok))
      );

    if (startsWith || includesTarget || allTokensMatch || anyTokenStartsWith) {
      let score = 50;
      if (startsWith) score += 25;
      if (includesTarget) score += 15;
      if (allTokensMatch) score += 10;

      // Monotherapy ranking bonus (e.g. pure Paracetamol before combination products)
      if (keyTokens.length === 1) {
        const singleSalt = keyTokens[0];
        if (normalized.startsWith(singleSalt)) score += 15;
        const isCombo =
          normalized.includes(" and ") ||
          normalized.includes(",") ||
          normalized.includes("+");
        if (!isCombo) score += 20;
      }

      // Strength / dosage match bonus (e.g. 650mg for Dolo 650)
      if (targetStrength) {
        const strengthRegex = new RegExp(`\\b${targetStrength}\\s*(mg|g|ml)?\\b`);
        if (strengthRegex.test(normalized)) {
          score += 60; // Strong priority for exact requested dosage
        }
      }

      const overlap = tokenOverlap(keyTokens, tokens);
      score += Math.round(overlap * 10);

      directMatches.push({
        product,
        score,
        matchedBrand: brandInfo ? brandInfo.brand : undefined,
        genericEquivalent: brandInfo ? brandInfo.generic : undefined,
      });
    }
  }

  // Sort direct matches by score descending
  directMatches.sort((a, b) => b.score - a.score);

  // Normalize scores to 0..1 range
  const normalizedDirect = directMatches.map((m) => ({
    ...m,
    score: Math.min(1, Math.max(0.35, Number((m.score / 160).toFixed(3)))),
  }));

  if (normalizedDirect.length >= limit) {
    return {
      query,
      matchedBrand: brandInfo ? brandInfo.brand : null,
      genericEquivalent: brandInfo ? brandInfo.generic : null,
      suggestions: POPULAR_SUGGESTIONS,
      results: normalizedDirect.slice(0, limit),
    };
  }

  // 2. Fuzzy fallback if matches are fewer than limit
  const seenSr = new Set(normalizedDirect.map((d) => d.product.sr_no));
  const fuzzy = matchJanaushadhi(searchTarget, limit * 2, 0.25)
    .filter((m) => !seenSr.has(m.product.sr_no))
    .map((m) => ({
      ...m,
      matchedBrand: brandInfo ? brandInfo.brand : undefined,
      genericEquivalent: brandInfo ? brandInfo.generic : undefined,
    }));

  const allResults = [...normalizedDirect, ...fuzzy].slice(0, limit);

  return {
    query,
    matchedBrand: brandInfo ? brandInfo.brand : null,
    genericEquivalent: brandInfo ? brandInfo.generic : null,
    suggestions: POPULAR_SUGGESTIONS,
    results: allResults,
  };
}

/**
 * Backward-compatible helper returning JanaushadhiMatch[] directly.
 */
export function searchJanaushadhi(
  query: string,
  limit = 15
): JanaushadhiMatch[] {
  return searchJanaushadhiDetailed(query, limit).results;
}
