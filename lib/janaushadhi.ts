// Jan Aushadhi (PMBJP) generic-medicine matcher and search engine.
//
// Purpose: Given a brand name (e.g. Dolo, Crocin, Glycomet, Augmentin, Clavam, Pan 40),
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

export interface JanaushadhiAlternative {
  drug_code: string;
  generic_name: string;
  unit_size: string;
  mrp: number;
}

export interface EstimatedSavings {
  typicalBrandedPrice: number;
  typicalPack?: string;
  savingsAmount: number;
  savingsPercent: number;
  brandedBrandName?: string;
}

export interface JanaushadhiMatch {
  product: JanaushadhiProduct;
  score: number; // 0..1, higher is better
  matchedBrand?: string;
  genericEquivalent?: string;
  estimatedSavings?: EstimatedSavings | null;
  alternatives?: JanaushadhiAlternative[];
}

export interface JanaushadhiSearchResult {
  query: string;
  matchedBrand?: string | null;
  genericEquivalent?: string | null;
  didYouMean?: string | null;
  estimatedSavings?: EstimatedSavings | null;
  suggestions: string[];
  results: JanaushadhiMatch[];
}

export interface BrandMapping {
  generic: string;
  brand: string;
  defaultStrength?: string;
  typicalBrandedPrice?: number; // Verified Indian market branded retail MRP in INR
  typicalPack?: string;         // e.g. "15's", "10's", "5's"
}

const DATA = products as JanaushadhiProduct[];

export const JANAUSHADHI_TOTAL_COUNT = DATA.length;

// Comprehensive dictionary of top Indian brand names mapped to their verified generic salts.
export const BRAND_TO_GENERIC: Record<string, BrandMapping> = {
  // Analgesics, Antipyretics, NSAIDs
  dolo: { generic: "Paracetamol", brand: "Dolo", defaultStrength: "650", typicalBrandedPrice: 34.00, typicalPack: "15's" },
  "dolo 650": { generic: "Paracetamol", brand: "Dolo 650", defaultStrength: "650", typicalBrandedPrice: 34.00, typicalPack: "15's" },
  "dolo 500": { generic: "Paracetamol", brand: "Dolo 500", defaultStrength: "500", typicalBrandedPrice: 18.00, typicalPack: "15's" },
  crocin: { generic: "Paracetamol", brand: "Crocin", defaultStrength: "500", typicalBrandedPrice: 20.00, typicalPack: "15's" },
  "crocin advance": { generic: "Paracetamol", brand: "Crocin Advance", defaultStrength: "500", typicalBrandedPrice: 20.00, typicalPack: "15's" },
  "crocin 650": { generic: "Paracetamol", brand: "Crocin 650", defaultStrength: "650", typicalBrandedPrice: 33.00, typicalPack: "15's" },
  "crocin pain relief": { generic: "Paracetamol and Caffeine", brand: "Crocin Pain Relief", defaultStrength: "650", typicalBrandedPrice: 42.00, typicalPack: "15's" },
  lenol: { generic: "Paracetamol", brand: "Lenol", defaultStrength: "650", typicalBrandedPrice: 32.00, typicalPack: "15's" },
  "lenol er": { generic: "Paracetamol", brand: "Lenol ER", defaultStrength: "650", typicalBrandedPrice: 38.00, typicalPack: "15's" },
  lanol: { generic: "Paracetamol", brand: "Lanol", defaultStrength: "650", typicalBrandedPrice: 32.00, typicalPack: "15's" },
  "lanol er": { generic: "Paracetamol", brand: "Lanol ER", defaultStrength: "650", typicalBrandedPrice: 38.00, typicalPack: "15's" },
  tylenol: { generic: "Paracetamol", brand: "Tylenol", defaultStrength: "500", typicalBrandedPrice: 45.00, typicalPack: "10's" },
  "tylenol er": { generic: "Paracetamol", brand: "Tylenol ER", defaultStrength: "650", typicalBrandedPrice: 55.00, typicalPack: "10's" },
  calpol: { generic: "Paracetamol", brand: "Calpol", defaultStrength: "500", typicalBrandedPrice: 20.00, typicalPack: "15's" },
  "calpol 500": { generic: "Paracetamol", brand: "Calpol 500", defaultStrength: "500", typicalBrandedPrice: 20.00, typicalPack: "15's" },
  "calpol 650": { generic: "Paracetamol", brand: "Calpol 650", defaultStrength: "650", typicalBrandedPrice: 33.00, typicalPack: "15's" },
  "calpol 250": { generic: "Paracetamol", brand: "Calpol 250", defaultStrength: "250", typicalBrandedPrice: 48.00, typicalPack: "60 ml" },
  pacimol: { generic: "Paracetamol", brand: "Pacimol", defaultStrength: "500", typicalBrandedPrice: 18.00, typicalPack: "15's" },
  "pacimol 650": { generic: "Paracetamol", brand: "Pacimol 650", defaultStrength: "650", typicalBrandedPrice: 30.00, typicalPack: "15's" },
  febrinil: { generic: "Paracetamol", brand: "Febrinil", defaultStrength: "500", typicalBrandedPrice: 18.00, typicalPack: "10's" },
  pyragesic: { generic: "Paracetamol", brand: "Pyragesic", defaultStrength: "500", typicalBrandedPrice: 18.00, typicalPack: "10's" },
  "sumo l": { generic: "Paracetamol", brand: "Sumo L", defaultStrength: "650", typicalBrandedPrice: 32.00, typicalPack: "15's" },
  sumo: { generic: "Nimesulide and Paracetamol", brand: "Sumo", typicalBrandedPrice: 45.00, typicalPack: "15's" },
  "p 650": { generic: "Paracetamol", brand: "P-650", defaultStrength: "650", typicalBrandedPrice: 32.00, typicalPack: "15's" },
  "p 500": { generic: "Paracetamol", brand: "P-500", defaultStrength: "500", typicalBrandedPrice: 18.00, typicalPack: "15's" },
  combiflam: { generic: "Ibuprofen and Paracetamol", brand: "Combiflam", typicalBrandedPrice: 48.00, typicalPack: "20's" },
  "combiflam plus": { generic: "Paracetamol and Caffeine", brand: "Combiflam Plus", typicalBrandedPrice: 36.00, typicalPack: "10's" },
  brufen: { generic: "Ibuprofen", brand: "Brufen", defaultStrength: "400", typicalBrandedPrice: 18.00, typicalPack: "15's" },
  "brufen 400": { generic: "Ibuprofen", brand: "Brufen 400", defaultStrength: "400", typicalBrandedPrice: 18.00, typicalPack: "15's" },
  "brufen 200": { generic: "Ibuprofen", brand: "Brufen 200", defaultStrength: "200", typicalBrandedPrice: 14.00, typicalPack: "15's" },
  ibugesic: { generic: "Ibuprofen", brand: "Ibugesic", defaultStrength: "400", typicalBrandedPrice: 18.00, typicalPack: "15's" },
  "ibugesic plus": { generic: "Ibuprofen and Paracetamol", brand: "Ibugesic Plus", typicalBrandedPrice: 42.00, typicalPack: "20's" },
  voveran: { generic: "Diclofenac", brand: "Voveran", defaultStrength: "50", typicalBrandedPrice: 95.00, typicalPack: "15's" },
  "voveran 50": { generic: "Diclofenac", brand: "Voveran 50", defaultStrength: "50", typicalBrandedPrice: 95.00, typicalPack: "15's" },
  "voveran sr": { generic: "Diclofenac", brand: "Voveran SR", defaultStrength: "100", typicalBrandedPrice: 165.00, typicalPack: "15's" },
  dynapar: { generic: "Diclofenac", brand: "Dynapar", defaultStrength: "50", typicalBrandedPrice: 85.00, typicalPack: "15's" },
  "dynapar aq": { generic: "Diclofenac", brand: "Dynapar AQ", defaultStrength: "75", typicalBrandedPrice: 32.00, typicalPack: "1 ml ampoule" },
  zerodol: { generic: "Aceclofenac and Paracetamol", brand: "Zerodol", typicalBrandedPrice: 65.00, typicalPack: "10's" },
  "zerodol p": { generic: "Aceclofenac and Paracetamol", brand: "Zerodol P", typicalBrandedPrice: 72.00, typicalPack: "10's" },
  "zerodol sp": { generic: "Aceclofenac, Paracetamol and Serratiopeptidase", brand: "Zerodol SP", typicalBrandedPrice: 125.00, typicalPack: "10's" },
  "zerodol th": { generic: "Aceclofenac and Thiocolchicoside", brand: "Zerodol TH", typicalBrandedPrice: 240.00, typicalPack: "10's" },
  "zerodol cr": { generic: "Aceclofenac", brand: "Zerodol CR", defaultStrength: "200", typicalBrandedPrice: 92.00, typicalPack: "10's" },
  hifenac: { generic: "Aceclofenac and Paracetamol", brand: "Hifenac", typicalBrandedPrice: 65.00, typicalPack: "10's" },
  "hifenac p": { generic: "Aceclofenac and Paracetamol", brand: "Hifenac P", typicalBrandedPrice: 72.00, typicalPack: "10's" },
  "hifenac sp": { generic: "Aceclofenac, Paracetamol and Serratiopeptidase", brand: "Hifenac SP", typicalBrandedPrice: 125.00, typicalPack: "10's" },
  "hifenac th": { generic: "Aceclofenac and Thiocolchicoside", brand: "Hifenac TH", typicalBrandedPrice: 240.00, typicalPack: "10's" },
  meftal: { generic: "Mefenamic Acid", brand: "Meftal", defaultStrength: "500", typicalBrandedPrice: 42.00, typicalPack: "10's" },
  "meftal 500": { generic: "Mefenamic Acid", brand: "Meftal 500", defaultStrength: "500", typicalBrandedPrice: 42.00, typicalPack: "10's" },
  "meftal spas": { generic: "Mefenamic Acid and Dicyclomine", brand: "Meftal Spas", typicalBrandedPrice: 55.00, typicalPack: "10's" },
  mefkind: { generic: "Mefenamic Acid", brand: "Mefkind", defaultStrength: "500", typicalBrandedPrice: 38.00, typicalPack: "10's" },
  "mefkind spas": { generic: "Mefenamic Acid and Dicyclomine", brand: "Mefkind Spas", typicalBrandedPrice: 48.00, typicalPack: "10's" },
  ultracet: { generic: "Tramadol and Paracetamol", brand: "Ultracet", typicalBrandedPrice: 245.00, typicalPack: "15's" },
  disprin: { generic: "Aspirin", brand: "Disprin", defaultStrength: "325", typicalBrandedPrice: 15.00, typicalPack: "10's" },
  ecosprin: { generic: "Aspirin", brand: "Ecosprin", defaultStrength: "75", typicalBrandedPrice: 6.00, typicalPack: "14's" },
  "ecosprin 75": { generic: "Aspirin", brand: "Ecosprin 75", defaultStrength: "75", typicalBrandedPrice: 6.00, typicalPack: "14's" },
  "ecosprin 150": { generic: "Aspirin", brand: "Ecosprin 150", defaultStrength: "150", typicalBrandedPrice: 10.00, typicalPack: "14's" },
  "ecosprin av": { generic: "Atorvastatin and Aspirin", brand: "Ecosprin AV", typicalBrandedPrice: 65.00, typicalPack: "15's" },
  saridon: { generic: "Paracetamol, Propyphenazone and Caffeine", brand: "Saridon", typicalBrandedPrice: 42.00, typicalPack: "10's" },
  nimulid: { generic: "Nimesulide", brand: "Nimulid", defaultStrength: "100" },
  nise: { generic: "Nimesulide", brand: "Nise", defaultStrength: "100" },
  "nise d": { generic: "Nimesulide and Paracetamol", brand: "Nise D" },
  cyclopam: { generic: "Dicyclomine and Paracetamol", brand: "Cyclopam" },
  baralgan: { generic: "Dicyclomine and Paracetamol", brand: "Baralgan" },
  buscopan: { generic: "Hyoscine", brand: "Buscopan", defaultStrength: "10" },
  chymoral: { generic: "Chymotrypsin and Trypsin", brand: "Chymoral" },
  "chymoral forte": { generic: "Chymotrypsin and Trypsin", brand: "Chymoral Forte" },

  // Antidiabetics
  glycomet: { generic: "Metformin", brand: "Glycomet", defaultStrength: "500", typicalBrandedPrice: 25.00, typicalPack: "10's" },
  "glycomet 500": { generic: "Metformin", brand: "Glycomet 500", defaultStrength: "500", typicalBrandedPrice: 25.00, typicalPack: "10's" },
  "glycomet 1000": { generic: "Metformin", brand: "Glycomet 1000", defaultStrength: "1000", typicalBrandedPrice: 48.00, typicalPack: "10's" },
  "glycomet 850": { generic: "Metformin", brand: "Glycomet 850", defaultStrength: "850", typicalBrandedPrice: 38.00, typicalPack: "10's" },
  "glycomet sr": { generic: "Metformin", brand: "Glycomet SR", defaultStrength: "500", typicalBrandedPrice: 28.00, typicalPack: "10's" },
  "glycomet gp": { generic: "Glimepiride and Metformin", brand: "Glycomet GP", typicalBrandedPrice: 98.00, typicalPack: "15's" },
  "glycomet gp 1": { generic: "Glimepiride and Metformin", brand: "Glycomet GP 1", typicalBrandedPrice: 98.00, typicalPack: "15's" },
  "glycomet gp 2": { generic: "Glimepiride and Metformin", brand: "Glycomet GP 2", typicalBrandedPrice: 120.00, typicalPack: "15's" },
  glyciphage: { generic: "Metformin", brand: "Glyciphage", defaultStrength: "500", typicalBrandedPrice: 25.00, typicalPack: "10's" },
  "glyciphage 500": { generic: "Metformin", brand: "Glyciphage 500", defaultStrength: "500", typicalBrandedPrice: 25.00, typicalPack: "10's" },
  "glyciphage 1000": { generic: "Metformin", brand: "Glyciphage 1000", defaultStrength: "1000", typicalBrandedPrice: 48.00, typicalPack: "10's" },
  "glyciphage sr": { generic: "Metformin", brand: "Glyciphage SR", defaultStrength: "500", typicalBrandedPrice: 28.00, typicalPack: "10's" },
  "glyciphage gp": { generic: "Glimepiride and Metformin", brand: "Glyciphage GP", typicalBrandedPrice: 98.00, typicalPack: "15's" },
  gluconorm: { generic: "Metformin", brand: "Gluconorm", defaultStrength: "500", typicalBrandedPrice: 24.00, typicalPack: "10's" },
  "gluconorm 500": { generic: "Metformin", brand: "Gluconorm 500", defaultStrength: "500", typicalBrandedPrice: 24.00, typicalPack: "10's" },
  "gluconorm g": { generic: "Glimepiride and Metformin", brand: "Gluconorm G", typicalBrandedPrice: 92.00, typicalPack: "15's" },
  "gluconorm gp": { generic: "Glimepiride and Metformin", brand: "Gluconorm GP", typicalBrandedPrice: 110.00, typicalPack: "15's" },
  obimet: { generic: "Metformin", brand: "Obimet", defaultStrength: "500", typicalBrandedPrice: 22.00, typicalPack: "10's" },
  amaryl: { generic: "Glimepiride", brand: "Amaryl", defaultStrength: "1", typicalBrandedPrice: 95.00, typicalPack: "15's" },
  "amaryl 1": { generic: "Glimepiride", brand: "Amaryl 1", defaultStrength: "1", typicalBrandedPrice: 95.00, typicalPack: "15's" },
  "amaryl 2": { generic: "Glimepiride", brand: "Amaryl 2", defaultStrength: "2", typicalBrandedPrice: 165.00, typicalPack: "15's" },
  "amaryl m": { generic: "Glimepiride and Metformin", brand: "Amaryl M", typicalBrandedPrice: 185.00, typicalPack: "15's" },
  glimestar: { generic: "Glimepiride", brand: "Glimestar", defaultStrength: "1", typicalBrandedPrice: 45.00, typicalPack: "10's" },
  "glimestar 1": { generic: "Glimepiride", brand: "Glimestar 1", defaultStrength: "1", typicalBrandedPrice: 45.00, typicalPack: "10's" },
  "glimestar 2": { generic: "Glimepiride", brand: "Glimestar 2", defaultStrength: "2", typicalBrandedPrice: 78.00, typicalPack: "10's" },
  "glimestar m": { generic: "Glimepiride and Metformin", brand: "Glimestar M", typicalBrandedPrice: 85.00, typicalPack: "10's" },
  zoryl: { generic: "Glimepiride", brand: "Zoryl", defaultStrength: "1", typicalBrandedPrice: 45.00, typicalPack: "10's" },
  "zoryl m": { generic: "Glimepiride and Metformin", brand: "Zoryl M", typicalBrandedPrice: 85.00, typicalPack: "10's" },
  janumet: { generic: "Sitagliptin and Metformin", brand: "Janumet", typicalBrandedPrice: 380.00, typicalPack: "15's" },
  januvia: { generic: "Sitagliptin", brand: "Januvia", defaultStrength: "100", typicalBrandedPrice: 395.00, typicalPack: "15's" },
  "galvus met": { generic: "Vildagliptin and Metformin", brand: "Galvus Met", typicalBrandedPrice: 285.00, typicalPack: "15's" },
  galvus: { generic: "Vildagliptin", brand: "Galvus", defaultStrength: "50", typicalBrandedPrice: 295.00, typicalPack: "15's" },
  "jalra m": { generic: "Vildagliptin and Metformin", brand: "Jalra M", typicalBrandedPrice: 285.00, typicalPack: "15's" },
  jalra: { generic: "Vildagliptin", brand: "Jalra", defaultStrength: "50", typicalBrandedPrice: 295.00, typicalPack: "15's" },
  teneliglip: { generic: "Teneligliptin", brand: "Teneliglip", defaultStrength: "20", typicalBrandedPrice: 110.00, typicalPack: "15's" },
  tenepride: { generic: "Teneligliptin", brand: "Tenepride", defaultStrength: "20", typicalBrandedPrice: 110.00, typicalPack: "15's" },
  ziten: { generic: "Teneligliptin", brand: "Ziten", defaultStrength: "20", typicalBrandedPrice: 125.00, typicalPack: "15's" },
  dynaglipt: { generic: "Teneligliptin", brand: "Dynaglipt", defaultStrength: "20", typicalBrandedPrice: 110.00, typicalPack: "15's" },
  trajenta: { generic: "Linagliptin", brand: "Trajenta", defaultStrength: "5", typicalBrandedPrice: 480.00, typicalPack: "10's" },
  "trajenta duo": { generic: "Linagliptin and Metformin", brand: "Trajenta Duo", typicalBrandedPrice: 495.00, typicalPack: "10's" },
  forxiga: { generic: "Dapagliflozin", brand: "Forxiga", defaultStrength: "10", typicalBrandedPrice: 650.00, typicalPack: "14's" },
  "forxiga 10": { generic: "Dapagliflozin", brand: "Forxiga 10", defaultStrength: "10", typicalBrandedPrice: 650.00, typicalPack: "14's" },
  "forxiga 5": { generic: "Dapagliflozin", brand: "Forxiga 5", defaultStrength: "5", typicalBrandedPrice: 580.00, typicalPack: "14's" },
  oxra: { generic: "Dapagliflozin", brand: "Oxra", defaultStrength: "10", typicalBrandedPrice: 480.00, typicalPack: "14's" },
  dapavel: { generic: "Dapagliflozin", brand: "Dapavel", defaultStrength: "10", typicalBrandedPrice: 160.00, typicalPack: "10's" },
  jardiance: { generic: "Empagliflozin", brand: "Jardiance", defaultStrength: "10", typicalBrandedPrice: 590.00, typicalPack: "10's" },
  "jardiance 10": { generic: "Empagliflozin", brand: "Jardiance 10", defaultStrength: "10", typicalBrandedPrice: 590.00, typicalPack: "10's" },
  "jardiance 25": { generic: "Empagliflozin", brand: "Jardiance 25", defaultStrength: "25", typicalBrandedPrice: 650.00, typicalPack: "10's" },
  glynase: { generic: "Glipizide", brand: "Glynase", defaultStrength: "5", typicalBrandedPrice: 18.00, typicalPack: "10's" },
  daonil: { generic: "Glibenclamide", brand: "Daonil", defaultStrength: "5", typicalBrandedPrice: 22.00, typicalPack: "10's" },
  volibo: { generic: "Voglibose", brand: "Volibo", defaultStrength: "0.2", typicalBrandedPrice: 75.00, typicalPack: "10's" },

  // Gastrointestinal / PPIs / Antacids
  pan: { generic: "Pantoprazole", brand: "Pan", defaultStrength: "40", typicalBrandedPrice: 155.00, typicalPack: "15's" },
  "pan 40": { generic: "Pantoprazole", brand: "Pan 40", defaultStrength: "40", typicalBrandedPrice: 155.00, typicalPack: "15's" },
  "pan 20": { generic: "Pantoprazole", brand: "Pan 20", defaultStrength: "20", typicalBrandedPrice: 85.00, typicalPack: "15's" },
  "pan d": { generic: "Pantoprazole and Domperidone", brand: "Pan D", typicalBrandedPrice: 198.00, typicalPack: "15's" },
  "pan it": { generic: "Pantoprazole and Itopride", brand: "Pan IT", typicalBrandedPrice: 220.00, typicalPack: "15's" },
  pantocid: { generic: "Pantoprazole", brand: "Pantocid", defaultStrength: "40", typicalBrandedPrice: 155.00, typicalPack: "15's" },
  "pantocid 40": { generic: "Pantoprazole", brand: "Pantocid 40", defaultStrength: "40", typicalBrandedPrice: 155.00, typicalPack: "15's" },
  "pantocid d": { generic: "Pantoprazole and Domperidone", brand: "Pantocid D", typicalBrandedPrice: 198.00, typicalPack: "15's" },
  pantodac: { generic: "Pantoprazole", brand: "Pantodac", defaultStrength: "40", typicalBrandedPrice: 150.00, typicalPack: "15's" },
  pantop: { generic: "Pantoprazole", brand: "Pantop", defaultStrength: "40", typicalBrandedPrice: 145.00, typicalPack: "15's" },
  "pantop 40": { generic: "Pantoprazole", brand: "Pantop 40", defaultStrength: "40", typicalBrandedPrice: 145.00, typicalPack: "15's" },
  "pantop d": { generic: "Pantoprazole and Domperidone", brand: "Pantop D", typicalBrandedPrice: 190.00, typicalPack: "15's" },
  omez: { generic: "Omeprazole", brand: "Omez", defaultStrength: "20", typicalBrandedPrice: 65.00, typicalPack: "20's" },
  "omez 20": { generic: "Omeprazole", brand: "Omez 20", defaultStrength: "20", typicalBrandedPrice: 65.00, typicalPack: "20's" },
  "omez d": { generic: "Omeprazole and Domperidone", brand: "Omez D", typicalBrandedPrice: 95.00, typicalPack: "15's" },
  ocid: { generic: "Omeprazole", brand: "Ocid", defaultStrength: "20", typicalBrandedPrice: 65.00, typicalPack: "20's" },
  "ocid 20": { generic: "Omeprazole", brand: "Ocid 20", defaultStrength: "20", typicalBrandedPrice: 65.00, typicalPack: "20's" },
  "ocid d": { generic: "Omeprazole and Domperidone", brand: "Ocid D", typicalBrandedPrice: 95.00, typicalPack: "15's" },
  omecip: { generic: "Omeprazole", brand: "Omecip", defaultStrength: "20", typicalBrandedPrice: 50.00, typicalPack: "20's" },
  razo: { generic: "Rabeprazole", brand: "Razo", defaultStrength: "20", typicalBrandedPrice: 140.00, typicalPack: "15's" },
  "razo 20": { generic: "Rabeprazole", brand: "Razo 20", defaultStrength: "20", typicalBrandedPrice: 140.00, typicalPack: "15's" },
  "razo d": { generic: "Rabeprazole and Domperidone", brand: "Razo D", typicalBrandedPrice: 195.00, typicalPack: "15's" },
  rabicad: { generic: "Rabeprazole", brand: "Rabicad", defaultStrength: "20", typicalBrandedPrice: 120.00, typicalPack: "10's" },
  rabicip: { generic: "Rabeprazole", brand: "Rabicip", defaultStrength: "20", typicalBrandedPrice: 135.00, typicalPack: "15's" },
  "rabicip 20": { generic: "Rabeprazole", brand: "Rabicip 20", defaultStrength: "20", typicalBrandedPrice: 135.00, typicalPack: "15's" },
  "rabicip d": { generic: "Rabeprazole and Domperidone", brand: "Rabicip D", typicalBrandedPrice: 185.00, typicalPack: "15's" },
  rabekind: { generic: "Rabeprazole", brand: "Rabekind", defaultStrength: "20", typicalBrandedPrice: 85.00, typicalPack: "10's" },
  "rabekind d": { generic: "Rabeprazole and Domperidone", brand: "Rabekind D", typicalBrandedPrice: 110.00, typicalPack: "10's" },
  cyra: { generic: "Rabeprazole", brand: "Cyra", defaultStrength: "20", typicalBrandedPrice: 65.00, typicalPack: "10's" },
  "cyra d": { generic: "Rabeprazole and Domperidone", brand: "Cyra D", typicalBrandedPrice: 95.00, typicalPack: "10's" },
  rantac: { generic: "Ranitidine", brand: "Rantac", defaultStrength: "150", typicalBrandedPrice: 42.00, typicalPack: "30's" },
  "rantac 150": { generic: "Ranitidine", brand: "Rantac 150", defaultStrength: "150", typicalBrandedPrice: 42.00, typicalPack: "30's" },
  "rantac 300": { generic: "Ranitidine", brand: "Rantac 300", defaultStrength: "300", typicalBrandedPrice: 75.00, typicalPack: "30's" },
  aciloc: { generic: "Ranitidine", brand: "Aciloc", defaultStrength: "150", typicalBrandedPrice: 42.00, typicalPack: "30's" },
  "aciloc 150": { generic: "Ranitidine", brand: "Aciloc 150", defaultStrength: "150", typicalBrandedPrice: 42.00, typicalPack: "30's" },
  "aciloc 300": { generic: "Ranitidine", brand: "Aciloc 300", defaultStrength: "300", typicalBrandedPrice: 75.00, typicalPack: "30's" },
  zinetac: { generic: "Ranitidine", brand: "Zinetac", defaultStrength: "150", typicalBrandedPrice: 42.00, typicalPack: "30's" },
  nexpro: { generic: "Esomeprazole", brand: "Nexpro", defaultStrength: "40", typicalBrandedPrice: 145.00, typicalPack: "15's" },
  "nexpro 40": { generic: "Esomeprazole", brand: "Nexpro 40", defaultStrength: "40", typicalBrandedPrice: 145.00, typicalPack: "15's" },
  "nexpro 20": { generic: "Esomeprazole", brand: "Nexpro 20", defaultStrength: "20", typicalBrandedPrice: 85.00, typicalPack: "15's" },
  "nexpro rd": { generic: "Esomeprazole and Domperidone", brand: "Nexpro RD", typicalBrandedPrice: 190.00, typicalPack: "15's" },
  esomac: { generic: "Esomeprazole", brand: "Esomac", defaultStrength: "40", typicalBrandedPrice: 140.00, typicalPack: "15's" },
  gelusil: { generic: "Aluminium Hydroxide, Magnesium Hydroxide and Simethicone", brand: "Gelusil", typicalBrandedPrice: 110.00, typicalPack: "200 ml" },
  digene: { generic: "Aluminium Hydroxide, Magnesium Hydroxide and Simethicone", brand: "Digene", typicalBrandedPrice: 130.00, typicalPack: "200 ml" },
  mucaine: { generic: "Oxetacaine, Aluminium Hydroxide and Magnesium Hydroxide", brand: "Mucaine", typicalBrandedPrice: 180.00, typicalPack: "200 ml" },
  sucrafil: { generic: "Sucralfate", brand: "Sucrafil", typicalBrandedPrice: 210.00, typicalPack: "200 ml" },
  vomikind: { generic: "Ondansetron", brand: "Vomikind", defaultStrength: "4", typicalBrandedPrice: 45.00, typicalPack: "10's" },
  "vomikind 4": { generic: "Ondansetron", brand: "Vomikind 4", defaultStrength: "4", typicalBrandedPrice: 45.00, typicalPack: "10's" },
  "vomikind md": { generic: "Ondansetron", brand: "Vomikind MD", defaultStrength: "4", typicalBrandedPrice: 45.00, typicalPack: "10's" },
  emset: { generic: "Ondansetron", brand: "Emset", defaultStrength: "4", typicalBrandedPrice: 50.00, typicalPack: "10's" },
  "emset 4": { generic: "Ondansetron", brand: "Emset 4", defaultStrength: "4", typicalBrandedPrice: 50.00, typicalPack: "10's" },
  ondem: { generic: "Ondansetron", brand: "Ondem", defaultStrength: "4", typicalBrandedPrice: 45.00, typicalPack: "10's" },
  "ondem 4": { generic: "Ondansetron", brand: "Ondem 4", defaultStrength: "4", typicalBrandedPrice: 45.00, typicalPack: "10's" },
  "ondem md": { generic: "Ondansetron", brand: "Ondem MD", defaultStrength: "4", typicalBrandedPrice: 45.00, typicalPack: "10's" },
  domstal: { generic: "Domperidone", brand: "Domstal", defaultStrength: "10", typicalBrandedPrice: 35.00, typicalPack: "10's" },
  "domstal 10": { generic: "Domperidone", brand: "Domstal 10", defaultStrength: "10", typicalBrandedPrice: 35.00, typicalPack: "10's" },
  "domstal dt": { generic: "Domperidone", brand: "Domstal DT", defaultStrength: "10", typicalBrandedPrice: 35.00, typicalPack: "10's" },
  cremaffin: { generic: "Liquid Paraffin and Milk of Magnesia", brand: "Cremaffin" },
  "cremaffin plus": { generic: "Liquid Paraffin, Milk of Magnesia and Sodium Picosulfate", brand: "Cremaffin Plus" },
  duphalac: { generic: "Lactulose", brand: "Duphalac" },
  dulcolax: { generic: "Bisacodyl", brand: "Dulcolax", defaultStrength: "5" },
  rifagut: { generic: "Rifaximin", brand: "Rifagut", defaultStrength: "400" },
  rcifax: { generic: "Rifaximin", brand: "Rcifax", defaultStrength: "400" },

  // Antibiotics & Antimicrobials
  augmentin: { generic: "Amoxycillin and Potassium Clavulanate", brand: "Augmentin", defaultStrength: "625", typicalBrandedPrice: 223.00, typicalPack: "10's" },
  "augmentin 625": { generic: "Amoxycillin and Potassium Clavulanate", brand: "Augmentin 625", defaultStrength: "625", typicalBrandedPrice: 223.00, typicalPack: "10's" },
  "augmentin 375": { generic: "Amoxycillin and Potassium Clavulanate", brand: "Augmentin 375", defaultStrength: "375", typicalBrandedPrice: 160.00, typicalPack: "10's" },
  "augmentin duo": { generic: "Amoxycillin and Potassium Clavulanate", brand: "Augmentin Duo", defaultStrength: "625", typicalBrandedPrice: 223.00, typicalPack: "10's" },
  "augmentin 1000": { generic: "Amoxycillin and Potassium Clavulanate", brand: "Augmentin 1000", defaultStrength: "1000", typicalBrandedPrice: 380.00, typicalPack: "10's" },
  clavam: { generic: "Amoxycillin and Potassium Clavulanate", brand: "Clavam", defaultStrength: "625", typicalBrandedPrice: 220.00, typicalPack: "10's" },
  "clavam 625": { generic: "Amoxycillin and Potassium Clavulanate", brand: "Clavam 625", defaultStrength: "625", typicalBrandedPrice: 220.00, typicalPack: "10's" },
  "clavam 375": { generic: "Amoxycillin and Potassium Clavulanate", brand: "Clavam 375", defaultStrength: "375", typicalBrandedPrice: 155.00, typicalPack: "10's" },
  "clavam forte": { generic: "Amoxycillin and Potassium Clavulanate", brand: "Clavam Forte", typicalBrandedPrice: 110.00, typicalPack: "30 ml" },
  "clavam bid": { generic: "Amoxycillin and Potassium Clavulanate", brand: "Clavam BID", defaultStrength: "625", typicalBrandedPrice: 220.00, typicalPack: "10's" },
  amoxyclav: { generic: "Amoxycillin and Potassium Clavulanate", brand: "Amoxyclav", defaultStrength: "625", typicalBrandedPrice: 200.00, typicalPack: "10's" },
  "amoxyclav 625": { generic: "Amoxycillin and Potassium Clavulanate", brand: "Amoxyclav 625", defaultStrength: "625", typicalBrandedPrice: 200.00, typicalPack: "10's" },
  moxclav: { generic: "Amoxycillin and Potassium Clavulanate", brand: "Moxclav", defaultStrength: "625", typicalBrandedPrice: 210.00, typicalPack: "10's" },
  "moxclav 625": { generic: "Amoxycillin and Potassium Clavulanate", brand: "Moxclav 625", defaultStrength: "625", typicalBrandedPrice: 210.00, typicalPack: "10's" },
  clamp: { generic: "Amoxycillin and Potassium Clavulanate", brand: "Clamp", defaultStrength: "625", typicalBrandedPrice: 200.00, typicalPack: "10's" },
  "clamp 625": { generic: "Amoxycillin and Potassium Clavulanate", brand: "Clamp 625", defaultStrength: "625", typicalBrandedPrice: 200.00, typicalPack: "10's" },
  moxikind: { generic: "Amoxycillin", brand: "Moxikind", defaultStrength: "500", typicalBrandedPrice: 85.00, typicalPack: "10's" },
  "moxikind 500": { generic: "Amoxycillin", brand: "Moxikind 500", defaultStrength: "500", typicalBrandedPrice: 85.00, typicalPack: "10's" },
  "moxikind cv": { generic: "Amoxycillin and Potassium Clavulanate", brand: "Moxikind CV", defaultStrength: "625", typicalBrandedPrice: 180.00, typicalPack: "10's" },
  novamox: { generic: "Amoxycillin", brand: "Novamox", defaultStrength: "500", typicalBrandedPrice: 90.00, typicalPack: "10's" },
  "novamox 500": { generic: "Amoxycillin", brand: "Novamox 500", defaultStrength: "500", typicalBrandedPrice: 90.00, typicalPack: "10's" },
  almox: { generic: "Amoxycillin", brand: "Almox", defaultStrength: "500", typicalBrandedPrice: 85.00, typicalPack: "10's" },
  "almox 500": { generic: "Amoxycillin", brand: "Almox 500", defaultStrength: "500", typicalBrandedPrice: 85.00, typicalPack: "10's" },
  amoxil: { generic: "Amoxycillin", brand: "Amoxil", defaultStrength: "500", typicalBrandedPrice: 95.00, typicalPack: "10's" },
  azithral: { generic: "Azithromycin", brand: "Azithral", defaultStrength: "500", typicalBrandedPrice: 132.00, typicalPack: "5's" },
  "azithral 500": { generic: "Azithromycin", brand: "Azithral 500", defaultStrength: "500", typicalBrandedPrice: 132.00, typicalPack: "5's" },
  "azithral 250": { generic: "Azithromycin", brand: "Azithral 250", defaultStrength: "250", typicalBrandedPrice: 95.00, typicalPack: "6's" },
  azee: { generic: "Azithromycin", brand: "Azee", defaultStrength: "500", typicalBrandedPrice: 130.00, typicalPack: "5's" },
  "azee 500": { generic: "Azithromycin", brand: "Azee 500", defaultStrength: "500", typicalBrandedPrice: 130.00, typicalPack: "5's" },
  "azee 250": { generic: "Azithromycin", brand: "Azee 250", defaultStrength: "250", typicalBrandedPrice: 95.00, typicalPack: "6's" },
  aziwok: { generic: "Azithromycin", brand: "Aziwok", defaultStrength: "500", typicalBrandedPrice: 125.00, typicalPack: "5's" },
  azax: { generic: "Azithromycin", brand: "Azax", defaultStrength: "500", typicalBrandedPrice: 120.00, typicalPack: "5's" },
  zithrox: { generic: "Azithromycin", brand: "Zithrox", defaultStrength: "500", typicalBrandedPrice: 125.00, typicalPack: "5's" },
  azimax: { generic: "Azithromycin", brand: "Azimax", defaultStrength: "500", typicalBrandedPrice: 120.00, typicalPack: "5's" },
  zifi: { generic: "Cefixime", brand: "Zifi", defaultStrength: "200", typicalBrandedPrice: 118.00, typicalPack: "10's" },
  "zifi 200": { generic: "Cefixime", brand: "Zifi 200", defaultStrength: "200", typicalBrandedPrice: 118.00, typicalPack: "10's" },
  "zifi 100": { generic: "Cefixime", brand: "Zifi 100", defaultStrength: "100", typicalBrandedPrice: 85.00, typicalPack: "10's" },
  "taxim o": { generic: "Cefixime", brand: "Taxim-O", defaultStrength: "200", typicalBrandedPrice: 115.00, typicalPack: "10's" },
  "taxim o 200": { generic: "Cefixime", brand: "Taxim-O 200", defaultStrength: "200", typicalBrandedPrice: 115.00, typicalPack: "10's" },
  mahacef: { generic: "Cefixime", brand: "Mahacef", defaultStrength: "200", typicalBrandedPrice: 112.00, typicalPack: "10's" },
  "mahacef 200": { generic: "Cefixime", brand: "Mahacef 200", defaultStrength: "200", typicalBrandedPrice: 112.00, typicalPack: "10's" },
  cefix: { generic: "Cefixime", brand: "Cefix", defaultStrength: "200", typicalBrandedPrice: 105.00, typicalPack: "10's" },
  ceftas: { generic: "Cefixime", brand: "Ceftas", defaultStrength: "200", typicalBrandedPrice: 110.00, typicalPack: "10's" },
  taxim: { generic: "Cefotaxime", brand: "Taxim", typicalBrandedPrice: 42.00, typicalPack: "1 vial" },
  "taxim 1g": { generic: "Cefotaxime", brand: "Taxim 1g", defaultStrength: "1000", typicalBrandedPrice: 42.00, typicalPack: "1 vial" },
  monocef: { generic: "Ceftriaxone", brand: "Monocef", defaultStrength: "1000", typicalBrandedPrice: 68.00, typicalPack: "1 vial" },
  "monocef 1g": { generic: "Ceftriaxone", brand: "Monocef 1g", defaultStrength: "1000", typicalBrandedPrice: 68.00, typicalPack: "1 vial" },
  "monocef 500": { generic: "Ceftriaxone", brand: "Monocef 500", defaultStrength: "500", typicalBrandedPrice: 52.00, typicalPack: "1 vial" },
  cifran: { generic: "Ciprofloxacin", brand: "Cifran", defaultStrength: "500", typicalBrandedPrice: 46.00, typicalPack: "10's" },
  "cifran 500": { generic: "Ciprofloxacin", brand: "Cifran 500", defaultStrength: "500", typicalBrandedPrice: 46.00, typicalPack: "10's" },
  ciplox: { generic: "Ciprofloxacin", brand: "Ciplox", defaultStrength: "500", typicalBrandedPrice: 46.00, typicalPack: "10's" },
  "ciplox 500": { generic: "Ciprofloxacin", brand: "Ciplox 500", defaultStrength: "500", typicalBrandedPrice: 46.00, typicalPack: "10's" },
  levomac: { generic: "Levofloxacin", brand: "Levomac", defaultStrength: "500", typicalBrandedPrice: 88.00, typicalPack: "10's" },
  "levomac 500": { generic: "Levofloxacin", brand: "Levomac 500", defaultStrength: "500", typicalBrandedPrice: 88.00, typicalPack: "10's" },
  levoflox: { generic: "Levofloxacin", brand: "Levoflox", defaultStrength: "500", typicalBrandedPrice: 85.00, typicalPack: "10's" },
  lquin: { generic: "Levofloxacin", brand: "Lquin", defaultStrength: "500", typicalBrandedPrice: 82.00, typicalPack: "10's" },
  glevo: { generic: "Levofloxacin", brand: "Glevo", defaultStrength: "500", typicalBrandedPrice: 85.00, typicalPack: "10's" },
  oflox: { generic: "Ofloxacin", brand: "Oflox", defaultStrength: "200", typicalBrandedPrice: 68.00, typicalPack: "10's" },
  "oflox 200": { generic: "Ofloxacin", brand: "Oflox 200", defaultStrength: "200", typicalBrandedPrice: 68.00, typicalPack: "10's" },
  zenflox: { generic: "Ofloxacin", brand: "Zenflox", defaultStrength: "200", typicalBrandedPrice: 68.00, typicalPack: "10's" },
  "zenflox 200": { generic: "Ofloxacin", brand: "Zenflox 200", defaultStrength: "200", typicalBrandedPrice: 68.00, typicalPack: "10's" },
  zanocin: { generic: "Ofloxacin", brand: "Zanocin", defaultStrength: "200", typicalBrandedPrice: 72.00, typicalPack: "10's" },
  oflomac: { generic: "Ofloxacin", brand: "Oflomac", defaultStrength: "200", typicalBrandedPrice: 65.00, typicalPack: "10's" },
  norbactin: { generic: "Norfloxacin", brand: "Norbactin", defaultStrength: "400", typicalBrandedPrice: 52.00, typicalPack: "10's" },
  "norbactin 400": { generic: "Norfloxacin", brand: "Norbactin 400", defaultStrength: "400", typicalBrandedPrice: 52.00, typicalPack: "10's" },
  norflox: { generic: "Norfloxacin", brand: "Norflox", defaultStrength: "400", typicalBrandedPrice: 48.00, typicalPack: "10's" },
  "norflox 400": { generic: "Norfloxacin", brand: "Norflox 400", defaultStrength: "400", typicalBrandedPrice: 48.00, typicalPack: "10's" },
  "norflox tz": { generic: "Norfloxacin and Tinidazole", brand: "Norflox TZ", typicalBrandedPrice: 110.00, typicalPack: "10's" },
  metrogyl: { generic: "Metronidazole", brand: "Metrogyl", defaultStrength: "400", typicalBrandedPrice: 24.00, typicalPack: "15's" },
  "metrogyl 400": { generic: "Metronidazole", brand: "Metrogyl 400", defaultStrength: "400", typicalBrandedPrice: 24.00, typicalPack: "15's" },
  "metrogyl 200": { generic: "Metronidazole", brand: "Metrogyl 200", defaultStrength: "200", typicalBrandedPrice: 18.00, typicalPack: "15's" },
  flagyl: { generic: "Metronidazole", brand: "Flagyl", defaultStrength: "400", typicalBrandedPrice: 22.00, typicalPack: "15's" },
  "flagyl 400": { generic: "Metronidazole", brand: "Flagyl 400", defaultStrength: "400", typicalBrandedPrice: 22.00, typicalPack: "15's" },
  doxy: { generic: "Doxycycline", brand: "Doxy", defaultStrength: "100", typicalBrandedPrice: 32.00, typicalPack: "10's" },
  "doxy 100": { generic: "Doxycycline", brand: "Doxy 100", defaultStrength: "100", typicalBrandedPrice: 32.00, typicalPack: "10's" },
  "doxt sl": { generic: "Doxycycline and Lactic Acid Bacillus", brand: "Doxt SL", typicalBrandedPrice: 135.00, typicalPack: "10's" },
  ceftum: { generic: "Cefuroxime Axetil", brand: "Ceftum", defaultStrength: "500", typicalBrandedPrice: 450.00, typicalPack: "10's" },
  "ceftum 500": { generic: "Cefuroxime Axetil", brand: "Ceftum 500", defaultStrength: "500", typicalBrandedPrice: 450.00, typicalPack: "10's" },
  "ceftum 250": { generic: "Cefuroxime Axetil", brand: "Ceftum 250", defaultStrength: "250", typicalBrandedPrice: 260.00, typicalPack: "10's" },
  sporidex: { generic: "Cephalexin", brand: "Sporidex", defaultStrength: "500", typicalBrandedPrice: 195.00, typicalPack: "10's" },
  phexin: { generic: "Cephalexin", brand: "Phexin", defaultStrength: "500", typicalBrandedPrice: 195.00, typicalPack: "10's" },
  bactrim: { generic: "Trimethoprim and Sulphamethoxazole", brand: "Bactrim", typicalBrandedPrice: 24.00, typicalPack: "10's" },
  septran: { generic: "Trimethoprim and Sulphamethoxazole", brand: "Septran", typicalBrandedPrice: 24.00, typicalPack: "10's" },
  claribid: { generic: "Clarithromycin", brand: "Claribid", defaultStrength: "500", typicalBrandedPrice: 380.00, typicalPack: "10's" },
  linex: { generic: "Linezolid", brand: "Linex", defaultStrength: "600", typicalBrandedPrice: 360.00, typicalPack: "10's" },
  lizomac: { generic: "Linezolid", brand: "Lizomac", defaultStrength: "600", typicalBrandedPrice: 360.00, typicalPack: "10's" },

  // Cardiovascular & Antihypertensive
  telma: { generic: "Telmisartan", brand: "Telma", defaultStrength: "40", typicalBrandedPrice: 130.00, typicalPack: "15's" },
  "telma 40": { generic: "Telmisartan", brand: "Telma 40", defaultStrength: "40", typicalBrandedPrice: 130.00, typicalPack: "15's" },
  "telma 20": { generic: "Telmisartan", brand: "Telma 20", defaultStrength: "20", typicalBrandedPrice: 85.00, typicalPack: "15's" },
  "telma 80": { generic: "Telmisartan", brand: "Telma 80", defaultStrength: "80", typicalBrandedPrice: 240.00, typicalPack: "15's" },
  "telma h": { generic: "Telmisartan and Hydrochlorothiazide", brand: "Telma H", typicalBrandedPrice: 190.00, typicalPack: "15's" },
  "telma am": { generic: "Telmisartan and Amlodipine", brand: "Telma AM", typicalBrandedPrice: 210.00, typicalPack: "15's" },
  telpres: { generic: "Telmisartan", brand: "Telpres", defaultStrength: "40", typicalBrandedPrice: 110.00, typicalPack: "15's" },
  telmikind: { generic: "Telmisartan", brand: "Telmikind", defaultStrength: "40", typicalBrandedPrice: 95.00, typicalPack: "10's" },
  "telmikind 40": { generic: "Telmisartan", brand: "Telmikind 40", defaultStrength: "40", typicalBrandedPrice: 95.00, typicalPack: "10's" },
  telsartan: { generic: "Telmisartan", brand: "Telsartan", defaultStrength: "40", typicalBrandedPrice: 105.00, typicalPack: "15's" },
  amlong: { generic: "Amlodipine", brand: "Amlong", defaultStrength: "5", typicalBrandedPrice: 42.00, typicalPack: "15's" },
  "amlong 5": { generic: "Amlodipine", brand: "Amlong 5", defaultStrength: "5", typicalBrandedPrice: 42.00, typicalPack: "15's" },
  "amlong 2.5": { generic: "Amlodipine", brand: "Amlong 2.5", defaultStrength: "2.5", typicalBrandedPrice: 28.00, typicalPack: "15's" },
  stamlo: { generic: "Amlodipine", brand: "Stamlo", defaultStrength: "5", typicalBrandedPrice: 45.00, typicalPack: "15's" },
  amlopres: { generic: "Amlodipine", brand: "Amlopres", defaultStrength: "5", typicalBrandedPrice: 42.00, typicalPack: "15's" },
  atorva: { generic: "Atorvastatin", brand: "Atorva", defaultStrength: "10", typicalBrandedPrice: 98.00, typicalPack: "15's" },
  "atorva 10": { generic: "Atorvastatin", brand: "Atorva 10", defaultStrength: "10", typicalBrandedPrice: 98.00, typicalPack: "15's" },
  "atorva 20": { generic: "Atorvastatin", brand: "Atorva 20", defaultStrength: "20", typicalBrandedPrice: 180.00, typicalPack: "15's" },
  "atorva 40": { generic: "Atorvastatin", brand: "Atorva 40", defaultStrength: "40", typicalBrandedPrice: 310.00, typicalPack: "15's" },
  atorlip: { generic: "Atorvastatin", brand: "Atorlip", defaultStrength: "10", typicalBrandedPrice: 95.00, typicalPack: "15's" },
  storvas: { generic: "Atorvastatin", brand: "Storvas", defaultStrength: "10", typicalBrandedPrice: 95.00, typicalPack: "15's" },
  lipitor: { generic: "Atorvastatin", brand: "Lipitor", defaultStrength: "10", typicalBrandedPrice: 280.00, typicalPack: "10's" },
  rosuvas: { generic: "Rosuvastatin", brand: "Rosuvas", defaultStrength: "10", typicalBrandedPrice: 185.00, typicalPack: "10's" },
  "rosuvas 10": { generic: "Rosuvastatin", brand: "Rosuvas 10", defaultStrength: "10", typicalBrandedPrice: 185.00, typicalPack: "10's" },
  "rosuvas 20": { generic: "Rosuvastatin", brand: "Rosuvas 20", defaultStrength: "20" },
  rozavel: { generic: "Rosuvastatin", brand: "Rozavel", defaultStrength: "10" },
  betaloc: { generic: "Metoprolol", brand: "Betaloc", defaultStrength: "50" },
  "betaloc 50": { generic: "Metoprolol", brand: "Betaloc 50", defaultStrength: "50" },
  "betaloc 25": { generic: "Metoprolol", brand: "Betaloc 25", defaultStrength: "25" },
  metolar: { generic: "Metoprolol", brand: "Metolar", defaultStrength: "50" },
  "metolar 50": { generic: "Metoprolol", brand: "Metolar 50", defaultStrength: "50" },
  "starpress xl": { generic: "Metoprolol", brand: "Starpress XL", defaultStrength: "50" },
  cilacar: { generic: "Cilnidipine", brand: "Cilacar", defaultStrength: "10", typicalBrandedPrice: 110.00, typicalPack: "10's" },
  "cilacar 10": { generic: "Cilnidipine", brand: "Cilacar 10", defaultStrength: "10", typicalBrandedPrice: 110.00, typicalPack: "10's" },
  "cilacar 5": { generic: "Cilnidipine", brand: "Cilacar 5", defaultStrength: "5", typicalBrandedPrice: 75.00, typicalPack: "10's" },
  "cilacar 20": { generic: "Cilnidipine", brand: "Cilacar 20", defaultStrength: "20", typicalBrandedPrice: 195.00, typicalPack: "10's" },
  cardace: { generic: "Ramipril", brand: "Cardace", defaultStrength: "5", typicalBrandedPrice: 115.00, typicalPack: "15's" },
  "cardace 5": { generic: "Ramipril", brand: "Cardace 5", defaultStrength: "5", typicalBrandedPrice: 115.00, typicalPack: "15's" },
  "cardace 2.5": { generic: "Ramipril", brand: "Cardace 2.5", defaultStrength: "2.5", typicalBrandedPrice: 75.00, typicalPack: "15's" },
  losar: { generic: "Losartan", brand: "Losar", defaultStrength: "50", typicalBrandedPrice: 95.00, typicalPack: "15's" },
  "losar 50": { generic: "Losartan", brand: "Losar 50", defaultStrength: "50", typicalBrandedPrice: 95.00, typicalPack: "15's" },
  "losar 25": { generic: "Losartan", brand: "Losar 25", defaultStrength: "25", typicalBrandedPrice: 60.00, typicalPack: "15's" },
  "losar h": { generic: "Losartan and Hydrochlorothiazide", brand: "Losar H", typicalBrandedPrice: 145.00, typicalPack: "15's" },
  repace: { generic: "Losartan", brand: "Repace", defaultStrength: "50", typicalBrandedPrice: 95.00, typicalPack: "15's" },
  envas: { generic: "Enalapril", brand: "Envas", defaultStrength: "5", typicalBrandedPrice: 58.00, typicalPack: "15's" },
  "envas 5": { generic: "Enalapril", brand: "Envas 5", defaultStrength: "5", typicalBrandedPrice: 58.00, typicalPack: "15's" },
  ciplar: { generic: "Propranolol", brand: "Ciplar", defaultStrength: "40", typicalBrandedPrice: 42.00, typicalPack: "15's" },
  "ciplar 40": { generic: "Propranolol", brand: "Ciplar 40", defaultStrength: "40", typicalBrandedPrice: 42.00, typicalPack: "15's" },
  "ciplar 10": { generic: "Propranolol", brand: "Ciplar 10", defaultStrength: "10", typicalBrandedPrice: 24.00, typicalPack: "15's" },
  concor: { generic: "Bisoprolol", brand: "Concor", defaultStrength: "5", typicalBrandedPrice: 110.00, typicalPack: "10's" },
  nebicip: { generic: "Nebivolol", brand: "Nebicip", defaultStrength: "5", typicalBrandedPrice: 125.00, typicalPack: "10's" },
  dytor: { generic: "Torsemide", brand: "Dytor", defaultStrength: "10", typicalBrandedPrice: 85.00, typicalPack: "15's" },
  lasix: { generic: "Furosemide", brand: "Lasix", defaultStrength: "40", typicalBrandedPrice: 12.00, typicalPack: "15's" },

  // Allergies & Respiratory
  allegra: { generic: "Fexofenadine", brand: "Allegra", defaultStrength: "120", typicalBrandedPrice: 215.00, typicalPack: "10's" },
  "allegra 120": { generic: "Fexofenadine", brand: "Allegra 120", defaultStrength: "120", typicalBrandedPrice: 215.00, typicalPack: "10's" },
  "allegra 180": { generic: "Fexofenadine", brand: "Allegra 180", defaultStrength: "180", typicalBrandedPrice: 260.00, typicalPack: "10's" },
  fexova: { generic: "Fexofenadine", brand: "Fexova", defaultStrength: "120", typicalBrandedPrice: 160.00, typicalPack: "10's" },
  okacet: { generic: "Cetirizine", brand: "Okacet", defaultStrength: "10", typicalBrandedPrice: 22.00, typicalPack: "10's" },
  cetzine: { generic: "Cetirizine", brand: "Cetzine", defaultStrength: "10", typicalBrandedPrice: 22.00, typicalPack: "10's" },
  alerid: { generic: "Cetirizine", brand: "Alerid", defaultStrength: "10", typicalBrandedPrice: 22.00, typicalPack: "10's" },
  zyrtec: { generic: "Cetirizine", brand: "Zyrtec", defaultStrength: "10", typicalBrandedPrice: 24.00, typicalPack: "10's" },
  avil: { generic: "Pheniramine", brand: "Avil", defaultStrength: "25", typicalBrandedPrice: 10.00, typicalPack: "15's" },
  "avil 25": { generic: "Pheniramine", brand: "Avil 25", defaultStrength: "25", typicalBrandedPrice: 10.00, typicalPack: "15's" },
  levocet: { generic: "Levocetirizine", brand: "Levocet", defaultStrength: "5", typicalBrandedPrice: 65.00, typicalPack: "10's" },
  "1 al": { generic: "Levocetirizine", brand: "1-AL", defaultStrength: "5", typicalBrandedPrice: 65.00, typicalPack: "10's" },
  teczine: { generic: "Levocetirizine", brand: "Teczine", defaultStrength: "5", typicalBrandedPrice: 70.00, typicalPack: "10's" },
  "montair lc": { generic: "Montelukast and Levocetirizine", brand: "Montair LC", typicalBrandedPrice: 320.00, typicalPack: "10's" },
  "montek lc": { generic: "Montelukast and Levocetirizine", brand: "Montek LC", typicalBrandedPrice: 310.00, typicalPack: "10's" },
  "telekast l": { generic: "Montelukast and Levocetirizine", brand: "Telekast L", typicalBrandedPrice: 280.00, typicalPack: "10's" },
  montair: { generic: "Montelukast", brand: "Montair", defaultStrength: "10", typicalBrandedPrice: 220.00, typicalPack: "10's" },
  "montair 10": { generic: "Montelukast", brand: "Montair 10", defaultStrength: "10", typicalBrandedPrice: 220.00, typicalPack: "10's" },
  ascoril: { generic: "Levosalbutamol, Ambroxol and Guaiphenesin", brand: "Ascoril", typicalBrandedPrice: 125.00, typicalPack: "100 ml" },
  "ascoril ls": { generic: "Levosalbutamol, Ambroxol and Guaiphenesin", brand: "Ascoril LS", typicalBrandedPrice: 125.00, typicalPack: "100 ml" },
  "ascoril d": { generic: "Dextromethorphan, Phenylephrine and Chlorpheniramine", brand: "Ascoril D", typicalBrandedPrice: 130.00, typicalPack: "100 ml" },
  grilinctus: { generic: "Dextromethorphan, Chlorpheniramine and Guaifenesin", brand: "Grilinctus", typicalBrandedPrice: 130.00, typicalPack: "100 ml" },
  benadryl: { generic: "Diphenhydramine, Ammonium Chloride and Sodium Citrate", brand: "Benadryl", typicalBrandedPrice: 135.00, typicalPack: "100 ml" },
  corex: { generic: "Chlorpheniramine and Dextromethorphan", brand: "Corex", typicalBrandedPrice: 120.00, typicalPack: "100 ml" },
  "corex dx": { generic: "Chlorpheniramine and Dextromethorphan", brand: "Corex DX", typicalBrandedPrice: 120.00, typicalPack: "100 ml" },
  alex: { generic: "Chlorpheniramine, Dextromethorphan and Phenylephrine", brand: "Alex", typicalBrandedPrice: 125.00, typicalPack: "100 ml" },
  chericof: { generic: "Dextromethorphan, Phenylephrine and Chlorpheniramine", brand: "Chericof", typicalBrandedPrice: 115.00, typicalPack: "100 ml" },
  "cheston cold": { generic: "Cetirizine, Paracetamol and Phenylephrine", brand: "Cheston Cold", typicalBrandedPrice: 55.00, typicalPack: "10's" },
  sinarest: { generic: "Paracetamol, Phenylephrine and Chlorpheniramine", brand: "Sinarest", typicalBrandedPrice: 65.00, typicalPack: "10's" },
  "solvin cold": { generic: "Paracetamol, Phenylephrine and Chlorpheniramine", brand: "Solvin Cold", typicalBrandedPrice: 62.00, typicalPack: "10's" },
  wikoryl: { generic: "Paracetamol, Phenylephrine and Chlorpheniramine", brand: "Wikoryl", typicalBrandedPrice: 58.00, typicalPack: "10's" },
  asthalin: { generic: "Salbutamol", brand: "Asthalin", defaultStrength: "4", typicalBrandedPrice: 40.00, typicalPack: "30's" },
  "asthalin 4": { generic: "Salbutamol", brand: "Asthalin 4", defaultStrength: "4", typicalBrandedPrice: 40.00, typicalPack: "30's" },
  deriphyllin: { generic: "Etophylline and Theophylline", brand: "Deriphyllin", typicalBrandedPrice: 38.00, typicalPack: "30's" },
  duolin: { generic: "Levosalbutamol and Ipratropium", brand: "Duolin", typicalBrandedPrice: 165.00, typicalPack: "Respules 5's" },
  budecort: { generic: "Budesonide", brand: "Budecort", defaultStrength: "200", typicalBrandedPrice: 380.00, typicalPack: "Inhaler" },
  foracort: { generic: "Formoterol and Budesonide", brand: "Foracort", defaultStrength: "200", typicalBrandedPrice: 490.00, typicalPack: "Inhaler" },
  seroflo: { generic: "Salmeterol and Fluticasone", brand: "Seroflo", defaultStrength: "250", typicalBrandedPrice: 580.00, typicalPack: "Inhaler" },

  // Vitamins, Minerals & Supplements
  shelcal: { generic: "Calcium and Vitamin D3", brand: "Shelcal", defaultStrength: "500", typicalBrandedPrice: 140.00, typicalPack: "15's" },
  "shelcal 500": { generic: "Calcium and Vitamin D3", brand: "Shelcal 500", defaultStrength: "500", typicalBrandedPrice: 140.00, typicalPack: "15's" },
  "shelcal hd": { generic: "Calcium and Vitamin D3", brand: "Shelcal HD", defaultStrength: "500", typicalBrandedPrice: 165.00, typicalPack: "15's" },
  cipcal: { generic: "Calcium and Vitamin D3", brand: "Cipcal", defaultStrength: "500", typicalBrandedPrice: 130.00, typicalPack: "15's" },
  becosules: { generic: "Vitamin B Complex", brand: "Becosules", typicalBrandedPrice: 56.00, typicalPack: "20's" },
  "becosules z": { generic: "Vitamin B Complex and Zinc", brand: "Becosules Z", typicalBrandedPrice: 62.00, typicalPack: "20's" },
  limcee: { generic: "Ascorbic Acid", brand: "Limcee", defaultStrength: "500", typicalBrandedPrice: 28.00, typicalPack: "15's" },
  celin: { generic: "Ascorbic Acid", brand: "Celin", defaultStrength: "500", typicalBrandedPrice: 42.00, typicalPack: "25's" },
  "celin 500": { generic: "Ascorbic Acid", brand: "Celin 500", defaultStrength: "500", typicalBrandedPrice: 42.00, typicalPack: "25's" },
  zincovit: { generic: "Multivitamin and Multimineral", brand: "Zincovit", typicalBrandedPrice: 110.00, typicalPack: "15's" },
  supradyn: { generic: "Multivitamin and Multimineral", brand: "Supradyn", typicalBrandedPrice: 65.00, typicalPack: "15's" },
  revital: { generic: "Multivitamin with Ginseng", brand: "Revital", typicalBrandedPrice: 320.00, typicalPack: "30's" },
  "orofer xt": { generic: "Ferrous Ascorbate and Folic Acid", brand: "Orofer XT", typicalBrandedPrice: 215.00, typicalPack: "10's" },
  evion: { generic: "Vitamin E", brand: "Evion", defaultStrength: "400", typicalBrandedPrice: 38.00, typicalPack: "10's" },
  "evion 400": { generic: "Vitamin E", brand: "Evion 400", defaultStrength: "400", typicalBrandedPrice: 38.00, typicalPack: "10's" },
  "evion 600": { generic: "Vitamin E", brand: "Evion 600", defaultStrength: "600", typicalBrandedPrice: 55.00, typicalPack: "10's" },
  calcirol: { generic: "Cholecalciferol", brand: "Calcirol", defaultStrength: "60000", typicalBrandedPrice: 120.00, typicalPack: "4's" },
  "calcirol 60k": { generic: "Cholecalciferol", brand: "Calcirol 60K", defaultStrength: "60000", typicalBrandedPrice: 120.00, typicalPack: "4's" },
  "uprise d3": { generic: "Cholecalciferol", brand: "Uprise D3", defaultStrength: "60000", typicalBrandedPrice: 130.00, typicalPack: "4's" },
  folvite: { generic: "Folic Acid", brand: "Folvite", defaultStrength: "5", typicalBrandedPrice: 75.00, typicalPack: "45's" },
  "folvite 5": { generic: "Folic Acid", brand: "Folvite 5", defaultStrength: "5", typicalBrandedPrice: 75.00, typicalPack: "45's" },
  neurobion: { generic: "Vitamin B Complex", brand: "Neurobion", typicalBrandedPrice: 42.00, typicalPack: "30's" },
  "neurobion forte": { generic: "Vitamin B Complex", brand: "Neurobion Forte", typicalBrandedPrice: 42.00, typicalPack: "30's" },
  eldoper: { generic: "Loperamide", brand: "Eldoper", defaultStrength: "2", typicalBrandedPrice: 32.00, typicalPack: "10's" },
  lopamide: { generic: "Loperamide", brand: "Lopamide", defaultStrength: "2", typicalBrandedPrice: 28.00, typicalPack: "10's" },
  stemetil: { generic: "Prochlorperazine", brand: "Stemetil", defaultStrength: "5", typicalBrandedPrice: 140.00, typicalPack: "10's" },
  vertin: { generic: "Betahistine", brand: "Vertin", defaultStrength: "16", typicalBrandedPrice: 245.00, typicalPack: "15's" },
  betadine: { generic: "Povidone Iodine", brand: "Betadine", typicalBrandedPrice: 120.00, typicalPack: "100 ml" },
  "t bact": { generic: "Mupirocin", brand: "T-Bact", typicalBrandedPrice: 135.00, typicalPack: "5g ointment" },
  candid: { generic: "Clotrimazole", brand: "Candid", typicalBrandedPrice: 110.00, typicalPack: "30g cream" },
  omnacortil: { generic: "Prednisolone", brand: "Omnacortil", defaultStrength: "10", typicalBrandedPrice: 24.00, typicalPack: "10's" },
  wysolone: { generic: "Prednisolone", brand: "Wysolone", defaultStrength: "5", typicalBrandedPrice: 18.00, typicalPack: "15's" },
  dexona: { generic: "Dexamethasone", brand: "Dexona", defaultStrength: "0.5", typicalBrandedPrice: 10.00, typicalPack: "30's" },
  betnesol: { generic: "Betamethasone", brand: "Betnesol", defaultStrength: "0.5", typicalBrandedPrice: 15.00, typicalPack: "20's" },
  thyronorm: { generic: "Levothyroxine", brand: "Thyronorm", defaultStrength: "100", typicalBrandedPrice: 165.00, typicalPack: "120's" },
  "thyronorm 100": { generic: "Levothyroxine", brand: "Thyronorm 100", defaultStrength: "100", typicalBrandedPrice: 165.00, typicalPack: "120's" },
  "thyronorm 50": { generic: "Levothyroxine", brand: "Thyronorm 50", defaultStrength: "50", typicalBrandedPrice: 145.00, typicalPack: "120's" },
  "thyronorm 25": { generic: "Levothyroxine", brand: "Thyronorm 25", defaultStrength: "25", typicalBrandedPrice: 130.00, typicalPack: "120's" },
  eltroxin: { generic: "Levothyroxine", brand: "Eltroxin", defaultStrength: "100", typicalBrandedPrice: 160.00, typicalPack: "120's" },
  electral: { generic: "Oral Rehydration Salts", brand: "Electral", typicalBrandedPrice: 24.00, typicalPack: "21.8g sachet" },
  volini: { generic: "Diclofenac", brand: "Volini", typicalBrandedPrice: 145.00, typicalPack: "50g gel" },
  moov: { generic: "Diclofenac", brand: "Moov", typicalBrandedPrice: 160.00, typicalPack: "50g gel" },
  omnigel: { generic: "Diclofenac", brand: "Omnigel", typicalBrandedPrice: 125.00, typicalPack: "50g gel" },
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
    .replace(/[^a-z0-9]/g, " ")
    .replace(/([a-z])(\d)/g, "$1 $2") // "dolo650" -> "dolo 650", "pan40" -> "pan 40"
    .replace(/(\d)([a-z])/g, "$1 $2") // "650mg" -> "650 mg"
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
  norm = norm.replace(/\bvitamin\s*d3?\b/g, "vitamin d3 cholecalciferol");
  norm = norm.replace(/\bcholecalciferol\b/g, "vitamin d3 cholecalciferol");
  norm = norm.replace(/\bvitamin\s*b\b/g, "vitamin b complex");
  norm = norm.replace(/\baspirin\b/g, "aspirin acetylsalicylic acid");
  return norm;
}

export function lookupBrandToGeneric(query: string): (BrandMapping & {
  strength: string | null;
  wasFuzzy?: boolean;
}) | null {
  const norm = normalize(query);
  if (!norm) return null;

  // 1. Direct exact match
  if (BRAND_TO_GENERIC[norm]) {
    const entry = BRAND_TO_GENERIC[norm];
    const numMatch = norm.match(/\b\d+(\.\d+)?\b/);
    const strength = numMatch ? numMatch[0] : (entry.defaultStrength || null);
    return { ...entry, strength };
  }

  // 2. Multi-token / prefix match where query starts with brand (e.g. "dolo 650", "pan 40 tab", "glycomet 500 sr")
  for (const [key, entry] of Object.entries(BRAND_TO_GENERIC)) {
    if (norm === key || norm.startsWith(key + " ")) {
      const remainder = norm.slice(key.length).trim();
      const numMatch = remainder.match(/\b\d+(\.\d+)?\b/);
      const strength = numMatch ? numMatch[0] : (entry.defaultStrength || null);
      return { ...entry, strength };
    }
  }

  // 3. Partial brand prefix match (if user typed partial brand name >= 3 chars, e.g. "dol", "croc", "augm", "calp", "glyc", "shelc", "beco", "vover", "zero")
  if (norm.length >= 3) {
    for (const [key, entry] of Object.entries(BRAND_TO_GENERIC)) {
      if (key.startsWith(norm)) {
        return {
          ...entry,
          strength: entry.defaultStrength || null,
        };
      }
    }
  }

  // 4. Fuzzy brand match for typos & spelling variations (e.g. "doloo", "crocine", "augmentn", "glycomett", "combiflamm", "pantocidd", "voveron", "shelcl")
  const brandWord = norm.split(" ")[0];
  if (brandWord.length >= 4) {
    let bestKey: string | null = null;
    let bestDist = Infinity;

    for (const key of Object.keys(BRAND_TO_GENERIC)) {
      const keyPrimary = key.split(" ")[0];
      const maxLen = Math.max(brandWord.length, keyPrimary.length);
      const maxAllowedDist = maxLen <= 5 ? 1 : 2;
      const dist = levenshtein(brandWord, keyPrimary);
      if (dist <= maxAllowedDist && dist < bestDist) {
        bestDist = dist;
        bestKey = key;
      }
    }

    if (bestKey) {
      const entry = BRAND_TO_GENERIC[bestKey];
      const numMatch = norm.match(/\b\d+(\.\d+)?\b/);
      const strength = numMatch ? numMatch[0] : (entry.defaultStrength || null);
      return {
        ...entry,
        strength,
        wasFuzzy: true,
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

// Build index of generic active salt tokens from the PMBJP catalog
const GENERIC_VOCABULARY_MAP = new Map<string, number>();
for (const prod of DATA) {
  const words = prod.generic_name
    .toLowerCase()
    .replace(/[^a-z0-9]/g, " ")
    .split(/\s+/);
  for (const w of words) {
    if (w.length >= 4 && !STOPWORDS.has(w) && !/^\d+$/.test(w)) {
      GENERIC_VOCABULARY_MAP.set(w, (GENERIC_VOCABULARY_MAP.get(w) || 0) + 1);
    }
  }
}
const GENERIC_VOCABULARY = Array.from(GENERIC_VOCABULARY_MAP.keys());

/**
 * Correct spelling variation or typo in a generic medicine token
 * (e.g. "paracetemol" -> "paracetamol", "metformn" -> "metformin", "amoxillin" -> "amoxycillin")
 */
export function correctGenericToken(token: string): string {
  if (token.length < 4) return token;
  const lower = token.toLowerCase();
  if (GENERIC_VOCABULARY_MAP.has(lower)) return lower;

  let best = lower;
  let bestDist = Infinity;
  for (const word of GENERIC_VOCABULARY) {
    const maxLen = Math.max(lower.length, word.length);
    const maxAllowedDist = maxLen <= 5 ? 1 : maxLen <= 8 ? 2 : 3;
    const dist = levenshtein(lower, word);
    if (dist <= maxAllowedDist && dist < bestDist) {
      bestDist = dist;
      best = word;
    }
  }
  return best;
}

/**
 * Find other strengths and pack sizes of the same active generic salt in Jan Aushadhi.
 */
export function findAlternativesForProduct(
  product: JanaushadhiProduct,
  max = 4
): JanaushadhiAlternative[] {
  const clean = product.generic_name.toLowerCase().replace(/[^a-z0-9\s]/g, " ");
  const words = clean.split(/\s+/).filter((w) => w.length > 2);
  const skip = new Set([
    "tablets", "tablet", "capsules", "capsule", "injection", "syrup",
    "suspension", "oral", "hydrochloride", "sodium", "potassium",
    "sustained", "release", "prolonged", "gastro", "resistant", "coated",
    "ip", "bp", "usp", "per", "infusion", "drops", "and", "for", "with",
    "solution", "eye", "ear", "cream", "ointment", "gel", "lotion", "powder", "vial"
  ]);
  const primarySalt = words.find((w) => !skip.has(w) && !/^\d+$/.test(w)) || "";
  if (!primarySalt || primarySalt.length < 3) return [];

  const prodLower = product.generic_name.toLowerCase();
  const prodIsCombo =
    prodLower.includes(" and ") ||
    prodLower.includes(",") ||
    prodLower.includes("+");

  const candidates = DATA.filter((x) => {
    if (x.drug_code === product.drug_code || x.mrp <= 0) return false;
    const xLower = x.generic_name.toLowerCase();
    if (!xLower.includes(primarySalt)) return false;
    if (!prodIsCombo) {
      // Never suggest multi-ingredient combinations as alternatives for a single-salt medicine
      const xIsCombo =
        xLower.includes(" and ") || xLower.includes(",") || xLower.includes("+");
      if (xIsCombo) return false;
    }
    return true;
  });

  candidates.sort((a, b) => {
    const aLower = a.generic_name.toLowerCase();
    const bLower = b.generic_name.toLowerCase();
    const aIsMono =
      aLower.startsWith(primarySalt) &&
      !aLower.includes(" and ") &&
      !aLower.includes(",");
    const bIsMono =
      bLower.startsWith(primarySalt) &&
      !bLower.includes(" and ") &&
      !bLower.includes(",");
    if (aIsMono && !bIsMono) return -1;
    if (!aIsMono && bIsMono) return 1;
    return a.mrp - b.mrp;
  });

  return candidates.slice(0, max).map((x) => ({
    drug_code: x.drug_code,
    generic_name: x.generic_name,
    unit_size: x.unit_size,
    mrp: x.mrp,
  }));
}

/**
 * Compute concrete savings comparing typical Indian branded MRP vs Jan Aushadhi Govt. MRP.
 */
export function computeSavings(
  janaushadhiMrp: number,
  brandedPrice?: number,
  brandName?: string,
  pack?: string
): EstimatedSavings | null {
  if (!brandedPrice || brandedPrice <= 0 || janaushadhiMrp <= 0) return null;
  const savingsAmount = Number(Math.max(0, brandedPrice - janaushadhiMrp).toFixed(2));
  const savingsPercent = Math.round((savingsAmount / brandedPrice) * 100);
  if (savingsPercent <= 0) return null;

  return {
    typicalBrandedPrice: brandedPrice,
    typicalPack: pack,
    savingsAmount,
    savingsPercent,
    brandedBrandName: brandName,
  };
}

/**
 * Generate closest suggestions when a search yields 0 results.
 */
export function suggestClosestMedicines(query: string, max = 5): string[] {
  const norm = normalize(query);
  if (!norm) return POPULAR_SUGGESTIONS.slice(0, max);

  const candidates: { name: string; dist: number }[] = [];

  // Check top brands
  for (const brandKey of Object.keys(BRAND_TO_GENERIC)) {
    const dist = levenshtein(norm, brandKey);
    if (dist <= 3) {
      candidates.push({ name: BRAND_TO_GENERIC[brandKey].brand, dist });
    }
  }

  // Check generic vocabulary
  for (const word of GENERIC_VOCABULARY) {
    const dist = levenshtein(norm, word);
    if (dist <= 3) {
      const cap = word.charAt(0).toUpperCase() + word.slice(1);
      candidates.push({ name: cap, dist });
    }
  }

  candidates.sort((a, b) => a.dist - b.dist);
  const seen = new Set<string>();
  const uniqueNames: string[] = [];
  for (const c of candidates) {
    if (!seen.has(c.name.toLowerCase())) {
      seen.add(c.name.toLowerCase());
      uniqueNames.push(c.name);
    }
  }

  if (uniqueNames.length === 0) {
    return POPULAR_SUGGESTIONS.slice(0, max);
  }
  return uniqueNames.slice(0, max);
}

const NORMALIZED_CACHE: {
  tokens: string[];
  synTokens: string[];
  normalized: string;
  normSyn: string;
}[] = DATA.map((p) => {
  const norm = normalize(p.generic_name);
  const normSyn = normalizeSynonyms(p.generic_name);
  return {
    tokens: tokenize(norm),
    synTokens: tokenize(normSyn),
    normalized: norm,
    normSyn: normSyn,
  };
});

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
    const { tokens, synTokens, normalized, normSyn } = NORMALIZED_CACHE[i];
    const overlap = Math.max(
      tokenOverlap(queryTokens, tokens),
      tokenOverlap(queryTokens, synTokens)
    );
    const editSim = Math.max(
      similarity(queryNormalized, normalized),
      similarity(queryNormalized, normSyn)
    );
    const containsBoost =
      normalized.includes(queryNormalized) || normSyn.includes(queryNormalized)
        ? 0.25
        : 0;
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
 * Search Jan Aushadhi products with brand-to-generic mapping, typo tolerance,
 * available alternatives, concrete savings, and verified suggestions.
 */
export function searchJanaushadhiDetailed(
  query: string,
  limit = 15,
  overrideBrandInfo?: (BrandMapping & { strength: string | null; wasFuzzy?: boolean }) | null
): JanaushadhiSearchResult {
  const qNorm = normalize(query);
  if (!qNorm) {
    const defaultProducts = DATA.slice(0, limit).map((product) => ({
      product,
      score: 1,
      alternatives: findAlternativesForProduct(product),
    }));
    return {
      query,
      suggestions: POPULAR_SUGGESTIONS,
      results: defaultProducts,
    };
  }

  // 1. Resolve brand name if searched (exact, prefix, partial, or fuzzy, or overridden via AI resolution)
  const brandInfo = overrideBrandInfo ? overrideBrandInfo : lookupBrandToGeneric(query);
  let searchTarget = brandInfo ? brandInfo.generic : query;
  let didYouMean: string | null = null;

  if (brandInfo && brandInfo.wasFuzzy) {
    didYouMean = brandInfo.brand;
  }

  // 2. If no brand matched, check if query contains typos in generic tokens
  if (!brandInfo) {
    const rawTokens = tokenize(query);
    let correctedAny = false;
    const correctedTokens = rawTokens.map((tok) => {
      const corrected = correctGenericToken(tok);
      if (corrected !== tok.toLowerCase()) {
        correctedAny = true;
      }
      return corrected;
    });

    if (correctedAny) {
      searchTarget = correctedTokens.join(" ");
      didYouMean = correctedTokens
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
    }
  }

  const numMatch = qNorm.match(/\b\d+(\.\d+)?\b/);
  const targetStrength = brandInfo?.strength || (numMatch ? numMatch[0] : null);

  const targetNorm = normalize(searchTarget);
  const targetNormSyn = normalizeSynonyms(searchTarget);
  const keyTokens = tokenize(targetNorm).filter((t) => t.length >= 2);
  const keySynTokens = tokenize(targetNormSyn).filter((t) => t.length >= 2);

  const isSingleSaltBrand = Boolean(
    brandInfo &&
      !/(\band\b|\bwith\b|\+|,)/i.test(brandInfo.generic)
  );
  const SALT_STOPWORDS = new Set([
    "and",
    "with",
    "ip",
    "usp",
    "bp",
    "hydrochloride",
    "hcl",
    "sodium",
    "potassium",
    "calcium",
    "maleate",
    "tartrate",
    "succinate",
    "fumarate",
    "mesylate",
    "besylate",
    "er",
    "sr",
    "xr",
    "cr",
  ]);
  const brandSaltTokens = brandInfo
    ? tokenize(normalizeSynonyms(brandInfo.generic)).filter(
        (t) => t.length >= 3 && !SALT_STOPWORDS.has(t)
      )
    : [];

  const directMatches: JanaushadhiMatch[] = [];

  for (let i = 0; i < DATA.length; i++) {
    const product = DATA[i];
    const { tokens, synTokens, normalized, normSyn } = NORMALIZED_CACHE[i];

    const isCombo =
      normalized.includes(" and ") ||
      normalized.includes(",") ||
      normalized.includes("+");

    // Strict Clinical Salt Verification:
    // When a brand or specific salt is matched, only include products that genuinely contain
    // ALL target active generic salts. For single-salt brands, exclude multi-salt combinations.
    if (brandInfo) {
      if (isSingleSaltBrand && isCombo) {
        continue;
      }
      const hasAllSalts =
        brandSaltTokens.length > 0 &&
        brandSaltTokens.every(
          (st) => normalized.includes(st) || normSyn.includes(st)
        );
      if (!hasAllSalts) {
        continue; // Exclude unrelated or partial-salt medicines immediately
      }
    }

    // Check substring & prefix match
    const startsWith =
      normalized.startsWith(targetNorm) || normSyn.startsWith(targetNorm);
    const includesTarget =
      normalized.includes(targetNorm) || normSyn.includes(targetNorm);

    // Multi-token match: check how many key tokens appear in the product
    const matchingTokens = keyTokens.filter(
      (tok) =>
        normalized.includes(tok) ||
        normSyn.includes(tok) ||
        tokens.some(
          (t) =>
            t.startsWith(tok) ||
            (t.length >= 4 && tok.startsWith(t)) ||
            (tok.length >= 4 && t.length >= 4 && levenshtein(tok, t) <= 1)
        )
    );
    const allTokensMatch =
      keyTokens.length > 0 && matchingTokens.length === keyTokens.length;

    // For multi-salt queries (e.g. 3 salts), partial token match (at least 2 matching)
    const partialTokensMatch =
      keyTokens.length > 1 && matchingTokens.length >= Math.min(2, keyTokens.length);

    // Partial prefix match: any product token starts with query token (query token >= 3 chars)
    const anyTokenStartsWith =
      keyTokens.length > 0 &&
      keyTokens.every((tok) =>
        tokens.some(
          (prodTok) =>
            prodTok.startsWith(tok) ||
            (tok.length >= 3 && prodTok.includes(tok)) ||
            (tok.length >= 5 && prodTok.length >= 5 && levenshtein(tok, prodTok) <= 1)
        )
      );

    // Synonyms match check
    const synMatching = keySynTokens.filter(
      (tok) => normSyn.includes(tok) || normalized.includes(tok)
    );
    const allSynTokensMatch =
      keySynTokens.length > 0 && synMatching.length === keySynTokens.length;

    if (
      startsWith ||
      includesTarget ||
      allTokensMatch ||
      allSynTokensMatch ||
      partialTokensMatch ||
      anyTokenStartsWith
    ) {
      let score = 50;
      if (startsWith) score += 35;
      if (includesTarget) score += 20;
      if (allTokensMatch || allSynTokensMatch) score += 25;
      if (partialTokensMatch) score += matchingTokens.length * 10;

      // Monotherapy ranking bonus (e.g. pure Paracetamol before combination products)
      const isCombo =
        normalized.includes(" and ") ||
        normalized.includes(",") ||
        normalized.includes("+");

      if (keyTokens.length === 1) {
        const singleSalt = keyTokens[0];
        if (tokens[0] === singleSalt || normalized.startsWith(singleSalt)) {
          score += 25;
        }
        if (!isCombo) {
          score += 45; // Heavy priority for pure monotherapy medicine
        }
      }

      // Exact strength / dosage match bonus (e.g. 650mg for Dolo 650, 500mg for Metformin 500)
      if (targetStrength) {
        const strengthRegex = new RegExp(`\\b${targetStrength}\\s*(mg|g|ml|iu)?\\b`);
        if (strengthRegex.test(normalized)) {
          score += 70; // Strong priority for requested dosage
        }
      }

      const overlap = Math.max(
        tokenOverlap(keyTokens, tokens),
        tokenOverlap(keySynTokens, synTokens)
      );
      score += Math.round(overlap * 15);

      directMatches.push({
        product,
        score,
        matchedBrand: brandInfo ? brandInfo.brand : undefined,
        genericEquivalent: brandInfo ? brandInfo.generic : undefined,
      });
    }
  }

  // If a specific strength was requested/resolved and exact-strength matches exist,
  // exclude mismatched strengths so patients only see true equivalents.
  let filteredDirect = directMatches;
  if (targetStrength && directMatches.length > 0) {
    const strengthRegex = new RegExp(`\\b${targetStrength}\\s*(mg|g|ml|mcg|iu)?\\b`);
    const exactStrengthMatches = directMatches.filter((m) =>
      strengthRegex.test(normalize(m.product.generic_name))
    );
    if (exactStrengthMatches.length > 0) {
      filteredDirect = exactStrengthMatches;
    }
  }

  // Sort direct matches by score descending
  filteredDirect.sort((a, b) => b.score - a.score);

  // Normalize scores to 0..1 range
  const normalizedDirect = filteredDirect.map((m) => ({
    ...m,
    score: Math.min(1, Math.max(0.35, Number((m.score / 200).toFixed(3)))),
  }));

  // 3. Fallback fuzzy search ONLY when not already resolved to a specific brand
  let finalMatches: JanaushadhiMatch[];
  if (brandInfo || normalizedDirect.length >= limit) {
    finalMatches = normalizedDirect.slice(0, limit);
  } else {
    const seenSr = new Set(normalizedDirect.map((d) => d.product.sr_no));
    const fuzzy = matchJanaushadhi(searchTarget, limit * 2, 0.40)
      .filter((m) => !seenSr.has(m.product.sr_no))
      .map((m) => ({
        ...m,
        matchedBrand: undefined,
        genericEquivalent: undefined,
      }));
    finalMatches = [...normalizedDirect, ...fuzzy].slice(0, limit);
  }

  // Calculate overall savings if branded mapping exists
  const overallSavings =
    brandInfo && brandInfo.typicalBrandedPrice && finalMatches.length > 0
      ? computeSavings(
          finalMatches[0].product.mrp,
          brandInfo.typicalBrandedPrice,
          brandInfo.brand,
          brandInfo.typicalPack
        )
      : null;

  // Attach alternatives and per-item savings to each match
  const enrichedResults = finalMatches.map((m) => ({
    ...m,
    alternatives: findAlternativesForProduct(m.product),
    estimatedSavings:
      brandInfo && brandInfo.typicalBrandedPrice
        ? computeSavings(
            m.product.mrp,
            brandInfo.typicalBrandedPrice,
            brandInfo.brand,
            brandInfo.typicalPack
          )
        : null,
  }));

  // If 0 results, generate smart "Did you mean?" suggestions
  const closestSuggestions =
    enrichedResults.length === 0
      ? suggestClosestMedicines(query)
      : POPULAR_SUGGESTIONS;

  if (enrichedResults.length === 0 && !didYouMean && closestSuggestions.length > 0) {
    didYouMean = closestSuggestions[0];
  }

  return {
    query,
    matchedBrand: brandInfo ? brandInfo.brand : null,
    genericEquivalent: brandInfo ? brandInfo.generic : null,
    didYouMean,
    estimatedSavings: overallSavings,
    suggestions: closestSuggestions,
    results: enrichedResults,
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
