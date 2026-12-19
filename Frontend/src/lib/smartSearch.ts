import type { Product } from "@/lib/data";
import {
  SEARCH_FALLBACK_CONFIG,
  SEARCH_SYNONYM_RULES,
  POPULAR_SEARCH_TERMS,
  type SynonymRule,
} from "@/config/searchSynonyms";
import { getEffectivePrice, getProductAvailability } from "@/lib/shopFilter";

export type MatchKind = "empty" | "exact" | "fuzzy" | "synonym" | "partial" | "no_match";

export interface ParsedBudgetIntent {
  minPrice?: number;
  maxPrice?: number;
  budgetLabel?: string;
  cleanedQuery: string;
}

export interface SearchSuggestion {
  type: "product" | "category" | "popular" | "intent";
  label: string;
  subtitle?: string;
  href: string;
  image?: string;
  price?: number;
  slug?: string;
}

export interface SmartSearchOutput {
  rawQuery: string;
  cleanedQuery: string;
  budgetIntent: ParsedBudgetIntent;
  matchKind: MatchKind;
  matchedSynonyms: string[];
  results: Product[];
  fallbackPicks: Product[];
  accessibleCeiling: number;
  honestHeading: string;
  honestSubtext: string;
  shouldNoIndex: boolean;
  isNoMatchEvent: boolean;
}

function normalizeText(value: string): string {
  return (value || "")
    .toLowerCase()
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9.\s-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(value: string): string[] {
  const norm = normalizeText(value);
  return norm ? norm.split(" ").filter((t) => t.length >= 2 || /^\d+$/.test(t)) : [];
}

function parseShorthandAmount(numStr: string, suffix?: string): number {
  const cleaned = Number(numStr.replace(/,/g, ""));
  if (!Number.isFinite(cleaned) || cleaned <= 0) return 0;
  if (suffix && suffix.toLowerCase() === "k") {
    return Math.round(cleaned * 1000);
  }
  if (suffix && /lac|lakh|l\b/i.test(suffix)) {
    return Math.round(cleaned * 100000);
  }
  return Math.round(cleaned);
}

/**
 * Extracts explicit budget constraints such as "under 20000", "below 50k",
 * "gift under 10,000", "ring under ₹15000", or "10000 to 25000".
 */
export function parseBudgetIntent(rawQuery: string): ParsedBudgetIntent {
  const input = (rawQuery || "").trim();
  if (!input) {
    return { cleanedQuery: "" };
  }

  let working = input;
  let minPrice: number | undefined;
  let maxPrice: number | undefined;
  let budgetLabel: string | undefined;

  // Range: "10000 to 25000" or "10k-25k"
  const rangeMatch = working.match(
    /(?:between\s+)?(?:rs\.?|inr|₹)?\s*(\d[\d,.]*)\s*(k|lac|lakh)?\s*(?:to|-|–)\s*(?:rs\.?|inr|₹)?\s*(\d[\d,.]*)\s*(k|lac|lakh)?/i
  );
  if (rangeMatch) {
    const low = parseShorthandAmount(rangeMatch[1], rangeMatch[2]);
    const high = parseShorthandAmount(rangeMatch[3], rangeMatch[4]);
    if (low > 0 && high >= low) {
      minPrice = low;
      maxPrice = high;
      budgetLabel = `₹${low.toLocaleString("en-IN")} – ₹${high.toLocaleString("en-IN")}`;
      working = working.replace(rangeMatch[0], " ");
    }
  }

  // Max ceiling: "under 20000", "below 50k", "less than 15,000", "upto 25k"
  if (maxPrice === undefined) {
    const maxMatch = working.match(
      /(?:under|below|less\s+than|up\s*to|upto|within|max)\s*(?:rs\.?|inr|₹)?\s*(\d[\d,.]*)\s*(k|lac|lakh)?\b/i
    );
    if (maxMatch) {
      const cap = parseShorthandAmount(maxMatch[1], maxMatch[2]);
      if (cap > 0) {
        maxPrice = cap;
        budgetLabel = `Under ₹${cap.toLocaleString("en-IN")}`;
        working = working.replace(maxMatch[0], " ");
      }
    }
  }

  // Min floor: "above 50000", "over 30k"
  if (minPrice === undefined) {
    const minMatch = working.match(
      /(?:above|over|more\s+than|min|from)\s*(?:rs\.?|inr|₹)?\s*(\d[\d,.]*)\s*(k|lac|lakh)?\b/i
    );
    if (minMatch) {
      const floor = parseShorthandAmount(minMatch[1], minMatch[2]);
      if (floor > 0) {
        minPrice = floor;
        budgetLabel = `Above ₹${floor.toLocaleString("en-IN")}`;
        working = working.replace(minMatch[0], " ");
      }
    }
  }

  const cleanedQuery = normalizeText(
    working.replace(/\b(in|for|with|and|or|jewellery|jewelry|pieces?)\b/gi, " ")
  );

  return {
    minPrice,
    maxPrice,
    budgetLabel,
    cleanedQuery,
  };
}

/**
 * Computes bounded Damerau-Levenshtein edit distance for fast typo tolerance.
 */
export function editDistance(a: string, b: string): number {
  const s = a.toLowerCase();
  const t = b.toLowerCase();
  if (s === t) return 0;
  const m = s.length;
  const n = t.length;
  if (m === 0) return n;
  if (n === 0) return m;
  if (Math.abs(m - n) > 3) return Math.abs(m - n);

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      let val = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && s[i - 1] === t[j - 2] && s[i - 2] === t[j - 1]) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = val;
    }
  }
  return dp[m][n];
}

interface SearchableFields {
  name: string;
  category: string;
  subcategory: string;
  metal: string;
  shape: string;
  style: string;
  tags: string[];
  sku: string;
  nameWords: string[];
  catWords: string[];
  metaWords: string[];
  combinedWords: string[];
}

const fieldsCache = new WeakMap<Product, SearchableFields>();

function getSearchableFields(product: Product): SearchableFields {
  const cached = fieldsCache.get(product);
  if (cached) return cached;

  const name = normalizeText(product.name || "");
  const category = normalizeText(product.category || "");
  const subcategory = normalizeText(product.subcategory || "");
  const metal = normalizeText(product.metal || "");
  const shape = normalizeText(product.shape || "");
  const style = normalizeText(product.style || "");
  const tags = (product.tags || []).map((t) => normalizeText(t)).filter(Boolean);
  const sku = normalizeText(product.id || "");
  const nameWords = tokenize(name);
  const catWords = [...tokenize(category), ...tokenize(subcategory)];
  const metaWords = [
    ...tokenize(metal),
    ...tokenize(shape),
    ...tokenize(style),
    ...tags.flatMap(tokenize),
  ];
  const combinedWords = Array.from(
    new Set([...nameWords, ...catWords, ...metaWords, sku].filter(Boolean))
  );
  const computed: SearchableFields = {
    name,
    category,
    subcategory,
    metal,
    shape,
    style,
    tags,
    sku,
    nameWords,
    catWords,
    metaWords,
    combinedWords,
  };
  fieldsCache.set(product, computed);
  return computed;
}

function scoreExactAndPrefix(product: Product, query: string, tokens: string[]): number {
  if (!query || tokens.length === 0) return 0;
  const f = getSearchableFields(product);

  // Direct SKU / exact name hit gets highest score
  if (f.sku === query || f.name === query) return 100;
  if (f.name.startsWith(query)) return 85;
  if (f.category === query || f.subcategory === query) return 75;

  const { nameWords, catWords, metaWords } = f;

  let matchedCount = 0;
  let score = 0;

  for (const tok of tokens) {
    if (nameWords.some((w) => w === tok || (tok.length >= 3 && w.startsWith(tok)))) {
      matchedCount++;
      score += nameWords.includes(tok) ? 28 : 20;
      if (f.category === tok || catWords.includes(tok)) {
        score += 18;
      }
    } else if (catWords.some((w) => w === tok || (tok.length >= 3 && w.startsWith(tok)))) {
      matchedCount++;
      score += 24;
    } else if (
      metaWords.some((w) => w === tok || (tok.length >= 3 && w.startsWith(tok))) ||
      f.sku.includes(tok)
    ) {
      matchedCount++;
      score += 16;
    }
  }

  // Require all query tokens to match for multi-word queries (unless phrase hit)
  if (tokens.length > 1 && matchedCount < tokens.length) {
    return 0;
  }

  return matchedCount > 0 ? score : 0;
}

function scoreFuzzy(product: Product, tokens: string[]): number {
  if (tokens.length === 0) return 0;
  const f = getSearchableFields(product);
  let matched = 0;
  let totalScore = 0;

  for (const tok of tokens) {
    if (tok.length < 3) continue;
    let bestTokenScore = 0;
    const maxAllowed = tok.length >= 6 ? 2 : 1;

    for (const word of f.combinedWords) {
      if (word.startsWith(tok)) {
        bestTokenScore = Math.max(bestTokenScore, 20);
        break;
      }
      const dist = editDistance(tok, word);
      if (dist <= maxAllowed) {
        bestTokenScore = Math.max(bestTokenScore, dist === 1 ? 15 : 10);
      }
    }
    if (bestTokenScore > 0) {
      matched++;
      totalScore += bestTokenScore;
    }
  }

  // Require majority of tokens >= 3 chars to match fuzzily so garbage words don't falsely match single fragments
  const meaningfulTokens = tokens.filter((t) => t.length >= 3);
  if (meaningfulTokens.length === 0 || matched < meaningfulTokens.length) return 0;
  return totalScore;
}

function findMatchedSynonymRules(rawNormalized: string, cleanedNormalized: string): SynonymRule[] {
  const haystacks = [rawNormalized, cleanedNormalized].filter(Boolean);
  const hits: SynonymRule[] = [];

  for (const rule of SEARCH_SYNONYM_RULES) {
    const matched = rule.triggers.some((trig) => {
      const cleanTrig = normalizeText(trig);
      return haystacks.some((h) => {
        if (cleanTrig.includes(" ")) return h.includes(cleanTrig);
        const words = tokenize(h);
        return (
          words.includes(cleanTrig) ||
          words.some((w) => w.length >= 4 && editDistance(w, cleanTrig) <= 1)
        );
      });
    });
    if (matched) hits.push(rule);
  }
  return hits;
}

function scoreSynonymMatch(product: Product, rules: SynonymRule[]): number {
  if (rules.length === 0) return 0;
  const f = getSearchableFields(product);
  let score = 0;

  for (const rule of rules) {
    if (
      rule.categories &&
      rule.categories.some((c) => f.category === normalizeText(c) || f.category.includes(normalizeText(c)))
    ) {
      score += 24;
    }
    for (const kw of rule.keywords) {
      const cleanKw = normalizeText(kw);
      if (
        f.name.includes(cleanKw) ||
        f.subcategory.includes(cleanKw) ||
        f.metal.includes(cleanKw) ||
        f.style.includes(cleanKw) ||
        f.tags.some((t) => t.includes(cleanKw))
      ) {
        score += 10;
      }
    }
  }
  return score;
}

export function computeLowerQuartilePrice(products: Product[]): number {
  const prices = products
    .map((p) => getEffectivePrice(p))
    .filter((n) => n > 0)
    .sort((a, b) => a - b);
  if (prices.length === 0) return 5000;
  const q1Idx = Math.floor(prices.length * 0.25);
  return prices[Math.min(q1Idx, prices.length - 1)];
}

/**
 * Selects best-selling, in-stock/readily-available, accessibly priced everyday pieces
 * spanning diverse categories for zero-dead-end fallback & "You may also like" strips.
 */
export function selectFallbackPopularPicks(
  products: Product[],
  excludeSlugs: Set<string> = new Set(),
  limit: number = SEARCH_FALLBACK_CONFIG.fallbackLimit
): { picks: Product[]; accessibleCeiling: number } {
  const dynamicQ1 = computeLowerQuartilePrice(products);
  const ceiling = SEARCH_FALLBACK_CONFIG.accessiblePriceCeilingOverride ?? dynamicQ1;

  const availablePool = products.filter((p) => {
    if (excludeSlugs.has(p.slug)) return false;
    const avail = getProductAvailability(p);
    if (avail.status === "sold-out") return false;
    return true;
  });

  // Strict lower-quartile ceiling enforcement per WS2 fallback rules
  const withinCeiling = availablePool.filter((p) => getEffectivePrice(p) <= ceiling);
  const eligible = withinCeiling.length >= limit ? withinCeiling : availablePool;

  const ranked = [...eligible]
    .map((p) => {
      const effPrice = getEffectivePrice(p);
      const avail = getProductAvailability(p);
      const nameLower = `${p.name} ${p.category} ${p.subcategory}`.toLowerCase();
      let score = 0;

      if (avail.status === "ready") score += 35;
      else if (avail.status === "made-to-order") score += 15;

      if (effPrice <= ceiling) score += 45;
      else if (effPrice <= ceiling * 1.6) score += 20;

      if (p.isBestseller) score += 30;
      if (p.isNew) score += 12;
      if ((p.images?.length || 0) >= 2) score += 6;

      for (const kw of SEARCH_FALLBACK_CONFIG.preferredEverydayKeywords) {
        if (nameLower.includes(kw)) {
          score += 8;
          break;
        }
      }

      return { product: p, score, price: effPrice };
    })
    .sort((a, b) => b.score - a.score || a.price - b.price);

  // Pick across diverse categories first so visitors see balanced jewellery variety
  const chosen: Product[] = [];
  const usedCategories = new Set<string>();

  for (const entry of ranked) {
    if (chosen.length >= limit) break;
    const catKey = (entry.product.category || "Fine Jewellery").toLowerCase();
    if (!usedCategories.has(catKey)) {
      chosen.push(entry.product);
      usedCategories.add(catKey);
    }
  }

  for (const entry of ranked) {
    if (chosen.length >= limit) break;
    if (!chosen.some((p) => p.slug === entry.product.slug)) {
      chosen.push(entry.product);
    }
  }

  return { picks: chosen, accessibleCeiling: ceiling };
}

/**
 * Full 4-stage Smart Search pipeline:
 * (a) Exact/prefix -> (b) Fuzzy -> (c) Synonyms -> (d) Budget parsing -> Honest Fallback.
 */
export function runSmartSearch(products: Product[], rawQuery: string): SmartSearchOutput {
  const trimmed = (rawQuery || "").trim();
  const budgetIntent = parseBudgetIntent(trimmed);
  const cleaned = budgetIntent.cleanedQuery;
  const rawNorm = normalizeText(trimmed);
  const hasBudgetFilter =
    budgetIntent.minPrice !== undefined || budgetIntent.maxPrice !== undefined;

  const budgetFilteredPool = products.filter((p) => {
    const price = getEffectivePrice(p);
    if (budgetIntent.minPrice !== undefined && price < budgetIntent.minPrice) return false;
    if (budgetIntent.maxPrice !== undefined && price > budgetIntent.maxPrice) return false;
    return true;
  });

  // Case 0: Completely empty query (or only filler)
  if (!trimmed || (!cleaned && !hasBudgetFilter)) {
    const { picks, accessibleCeiling } = selectFallbackPopularPicks(products);
    return {
      rawQuery: trimmed,
      cleanedQuery: cleaned,
      budgetIntent,
      matchKind: "empty",
      matchedSynonyms: [],
      results: picks,
      fallbackPicks: [],
      accessibleCeiling,
      honestHeading: "Explore our signature collection",
      honestSubtext:
        "Here are our most-loved everyday pieces crafted in 18K gold, 925 Sterling Silver, and IGI-certified diamonds.",
      shouldNoIndex: true,
      isNoMatchEvent: false,
    };
  }

  // Case 0b: Pure budget query like "under 15000" with no extra keywords
  if (!cleaned && hasBudgetFilter) {
    const sorted = [...budgetFilteredPool].sort(
      (a, b) =>
        Number(Boolean(b.isBestseller)) - Number(Boolean(a.isBestseller)) ||
        getEffectivePrice(a) - getEffectivePrice(b)
    );
    const exclude = new Set(sorted.map((p) => p.slug));
    const needFallback = sorted.length < SEARCH_FALLBACK_CONFIG.partialMatchThreshold;
    const { picks, accessibleCeiling } = selectFallbackPopularPicks(products, exclude);
    return {
      rawQuery: trimmed,
      cleanedQuery: cleaned,
      budgetIntent,
      matchKind: sorted.length === 0 ? "no_match" : sorted.length < 4 ? "partial" : "exact",
      matchedSynonyms: [],
      results: sorted,
      fallbackPicks: sorted.length === 0 || needFallback ? picks : [],
      accessibleCeiling,
      honestHeading:
        sorted.length === 0
          ? `We couldn't find pieces within ${budgetIntent.budgetLabel}. Here are our most-loved pieces.`
          : `Jewellery ${budgetIntent.budgetLabel}`,
      honestSubtext:
        sorted.length === 0
          ? "Explore popular accessibly priced pieces from Ayor."
          : `Showing ${sorted.length} curated creations matching ${budgetIntent.budgetLabel}.`,
      shouldNoIndex: sorted.length === 0,
      isNoMatchEvent: sorted.length === 0,
    };
  }

  const tokens = tokenize(cleaned);

  // Stage A: Exact & Prefix match
  const exactMatches = budgetFilteredPool
    .map((p) => ({ product: p, score: scoreExactAndPrefix(p, cleaned, tokens) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || Number(Boolean(b.product.isBestseller)) - Number(Boolean(a.product.isBestseller)));

  let ranked = exactMatches;
  let matchKind: MatchKind = "exact";

  // Stage B: Fuzzy (typo-tolerant) match
  if (ranked.length === 0) {
    ranked = budgetFilteredPool
      .map((p) => ({ product: p, score: scoreFuzzy(p, tokens) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score);
    if (ranked.length > 0) {
      matchKind = "fuzzy";
    }
  }

  // Stage C: Synonym & Hinglish intent mapping
  const matchedRules = findMatchedSynonymRules(rawNorm, cleaned);
  const matchedSynonyms = matchedRules.map((r) => r.label);

  if (ranked.length === 0 && matchedRules.length > 0) {
    ranked = budgetFilteredPool
      .map((p) => ({ product: p, score: scoreSynonymMatch(p, matchedRules) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || getEffectivePrice(a.product) - getEffectivePrice(b.product));
    if (ranked.length > 0) {
      matchKind = "synonym";
    }
  }

  const results = ranked.map((r) => r.product);
  const exclude = new Set(results.map((p) => p.slug));
  const { picks: fallbackPicks, accessibleCeiling } = selectFallbackPopularPicks(
    products,
    exclude,
    SEARCH_FALLBACK_CONFIG.fallbackLimit
  );

  // No match case -> Honest fallback, never a dead end
  if (results.length === 0) {
    return {
      rawQuery: trimmed,
      cleanedQuery: cleaned,
      budgetIntent,
      matchKind: "no_match",
      matchedSynonyms,
      results: [],
      fallbackPicks,
      accessibleCeiling,
      honestHeading: `We couldn't find an exact match for "${trimmed}". Here are our most-loved pieces.`,
      honestSubtext:
        "Browse customer favourites below or explore our custom 3D ring studio.",
      shouldNoIndex: true,
      isNoMatchEvent: true,
    };
  }

  // Partial match case (< 4 results) -> show matches first + "You may also like"
  if (results.length < SEARCH_FALLBACK_CONFIG.partialMatchThreshold) {
    matchKind = "partial";
    return {
      rawQuery: trimmed,
      cleanedQuery: cleaned,
      budgetIntent,
      matchKind,
      matchedSynonyms,
      results,
      fallbackPicks,
      accessibleCeiling,
      honestHeading: `Showing ${results.length} close match${results.length === 1 ? "" : "es"} for "${trimmed}"`,
      honestSubtext: budgetIntent.budgetLabel
        ? `Filtered by ${budgetIntent.budgetLabel} — plus more pieces you may like below.`
        : "Showing matched pieces first, followed by popular recommendations below.",
      shouldNoIndex: false,
      isNoMatchEvent: false,
    };
  }

  return {
    rawQuery: trimmed,
    cleanedQuery: cleaned,
    budgetIntent,
    matchKind,
    matchedSynonyms,
    results,
    fallbackPicks: [],
    accessibleCeiling,
    honestHeading:
      matchKind === "synonym" && matchedSynonyms.length > 0
        ? `Showing curated picks for ${matchedSynonyms[0]}`
        : matchKind === "fuzzy"
        ? `Showing closest matches for "${trimmed}"`
        : `Search results for "${trimmed}"`,
    honestSubtext: budgetIntent.budgetLabel
      ? `Applied budget filter: ${budgetIntent.budgetLabel}`
      : `Found ${results.length} fine jewellery creations.`,
    shouldNoIndex: false,
    isNoMatchEvent: false,
  };
}

/**
 * Generates instant search dropdown suggestions (< 10ms) including budget intent,
 * matching categories, matching products, and popular terms.
 */
export function buildInstantSuggestions(products: Product[], rawQuery: string): SearchSuggestion[] {
  const trimmed = (rawQuery || "").trim();
  const suggestions: SearchSuggestion[] = [];

  if (!trimmed) {
    for (const pop of POPULAR_SEARCH_TERMS.slice(0, 5)) {
      suggestions.push({
        type: "popular",
        label: pop.label,
        subtitle: "Popular search",
        href: `/search?q=${encodeURIComponent(pop.query)}`,
      });
    }
    return suggestions;
  }

  const output = runSmartSearch(products, trimmed);

  if (output.budgetIntent.budgetLabel) {
    suggestions.push({
      type: "intent",
      label: `Search "${trimmed}"`,
      subtitle: `Budget applied: ${output.budgetIntent.budgetLabel}`,
      href: `/search?q=${encodeURIComponent(trimmed)}`,
    });
  }

  // Category shortcuts from synonym rules or matching categories
  const seenCats = new Set<string>();
  const rules = findMatchedSynonymRules(normalizeText(trimmed), output.cleanedQuery);
  for (const r of rules) {
    for (const c of r.categories || []) {
      if (!seenCats.has(c)) {
        seenCats.add(c);
        suggestions.push({
          type: "category",
          label: `${c} Collection`,
          subtitle: r.label,
          href: `/shop?category=${encodeURIComponent(c)}`,
        });
      }
    }
  }

  const productPool = output.results.length > 0 ? output.results : output.fallbackPicks;
  const prodPrefix = output.results.length > 0 ? "" : "Popular pick · ";
  for (const p of productPool.slice(0, 5)) {
    suggestions.push({
      type: "product",
      label: p.name.replace(/\bPRAO\b/gi, "AYOR"),
      subtitle: `${prodPrefix}${p.category} · ${p.metal}`,
      href: `/product/${p.slug}`,
      image: p.images?.[0] || "/products/ring-01-a.jpg",
      price: getEffectivePrice(p),
      slug: p.slug,
    });
  }

  return suggestions.slice(0, 8);
}
