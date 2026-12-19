/**
 * AYOR Smart Search Synonyms, Hindi/Hinglish Intent Map, and Fallback Rules.
 * Keep this config editable so unmatched search logs (`search_no_match`) can
 * continuously expand visitor intent coverage without changing engine code.
 */

export interface SynonymRule {
  triggers: string[];
  categories?: string[];
  subcategories?: string[];
  keywords: string[];
  label: string;
}

export const POPULAR_SEARCH_TERMS: Array<{ label: string; query: string }> = [
  { label: "Solitaire Rings", query: "Solitaire Rings" },
  { label: "Ring Under 15000", query: "ring under 15000" },
  { label: "Tennis Bracelets", query: "Tennis Bracelets" },
  { label: "18K Gold Earrings", query: "18K Gold Earrings" },
  { label: "925 Sterling Silver", query: "925 Sterling Silver" },
  { label: "Bridal Jewellery", query: "Bridal" },
];

export const SEARCH_SYNONYM_RULES: SynonymRule[] = [
  {
    triggers: ["engagement", "propose", "proposal", "promise", "soliter", "sagai", "ring"],
    categories: ["Rings", "Solitaires"],
    keywords: ["solitaire", "engagement", "ring", "band", "round", "oval"],
    label: "Engagement & Solitaire Rings",
  },
  {
    triggers: ["wedding", "bridal", "bride", "shaadi", "dulhan", "vivah", "trouss"],
    categories: ["Bridal", "Solitaires", "Necklaces", "Rings"],
    keywords: ["bridal", "solitaire", "choker", "wedding", "necklace"],
    label: "Bridal & Wedding Fine Jewellery",
  },
  {
    triggers: ["gift", "gifting", "anniversary", "birthday", "valentine", "rakhi", "diwali", "mothers day"],
    categories: ["Pendants", "Earrings", "Bracelets", "Rings"],
    keywords: ["stud", "pendant", "tennis", "ring", "silver", "bracelet"],
    label: "Thoughtful Gifting Edit",
  },
  {
    triggers: ["mangalsutra", "manglsutra", "suhag", "tanmaniya"],
    categories: ["Mangalsutras", "Necklaces", "Bridal"],
    keywords: ["mangalsutra", "pendant", "chain", "bridal"],
    label: "Modern Mangalsutras",
  },
  {
    triggers: ["kada", "kangan", "chudi", "bangle", "bangles", "cuff", "braclet"],
    categories: ["Bracelets", "Bangles"],
    keywords: ["bracelet", "cuff", "tennis", "bangle", "kada"],
    label: "Bracelets, Bangles & Kadas",
  },
  {
    triggers: ["chain", "haar", "mala", "gale", "choker", "neckles", "locket"],
    categories: ["Necklaces", "Pendants"],
    keywords: ["necklace", "pendant", "chain", "choker", "tennis"],
    label: "Necklaces & Pendants",
  },
  {
    triggers: ["nose pin", "nosepin", "nath", "laung", "nose ring"],
    categories: ["Earrings", "Pendants"],
    keywords: ["stud", "solitaire", "minimal", "delicate"],
    label: "Delicate Studs & Fine Accents",
  },
  {
    triggers: ["mens band", "men's band", "men ring", "gent", "gents", "groom", "boyfriend", "husband", "for him"],
    categories: ["Rings", "Bracelets"],
    keywords: ["men", "band", "signet", "classic", "cuff"],
    label: "Men's Bands & Signet Rings",
  },
  {
    triggers: ["anguthi", "challa", "mudrika", "finger ring"],
    categories: ["Rings", "Solitaires"],
    keywords: ["ring", "band", "solitaire"],
    label: "Rings (Anguthi)",
  },
  {
    triggers: ["jhumka", "jhumki", "bali", "kanbali", "tops", "dimond earing", "earing", "earings"],
    categories: ["Earrings"],
    keywords: ["earring", "stud", "drop", "hoop", "huggie"],
    label: "Earrings & Studs (Jhumka / Bali)",
  },
  {
    triggers: ["payal", "pajeb", "anklet", "anklets"],
    categories: ["Anklets & Payal"],
    keywords: ["anklet", "payal", "silver"],
    label: "Anklets & Payal",
  },
  {
    triggers: ["chandi", "sterling", "925"],
    keywords: ["silver", "925"],
    label: "925 Sterling Silver",
  },
  {
    triggers: ["sona", "swarna", "18k", "18kt", "hallmark"],
    keywords: ["gold", "18k", "bis"],
    label: "18K BIS-Hallmarked Gold",
  },
  {
    triggers: ["heera", "dimond", "diamond", "lab diamond", "lab-grown", "igi"],
    categories: ["Solitaires", "Rings", "Earrings", "Necklaces", "Bracelets"],
    keywords: ["diamond", "solitaire", "igi"],
    label: "IGI-Certified Lab-Grown Diamonds",
  },
];

export const SEARCH_FALLBACK_CONFIG = {
  // Configurable ceiling override in INR; null uses the catalog's lower quartile (Q1) dynamically.
  accessiblePriceCeilingOverride: null as number | null,
  fallbackLimit: 8,
  partialMatchThreshold: 4,
  preferredEverydayKeywords: ["stud", "pendant", "band", "earring", "solitaire", "bracelet", "ring"],
  excludedForFallback: ["sold-out"],
} as const;
