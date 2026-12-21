"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Sparkles,
  MessageCircle,
  ArrowRight,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { Product } from "@/lib/data";
import { formatPriceINR } from "@/lib/data";
import {
  filterAndSortProducts,
  normalizeShopParams,
  PRICE_BOUNDS,
  getEffectivePrice,
} from "@/lib/shopFilter";
import { POPULAR_SEARCH_TERMS } from "@/config/searchSynonyms";
import { SITE_CONFIG, getWhatsAppUrl } from "@/lib/config/site";
import type { MatchKind, ParsedBudgetIntent } from "@/lib/smartSearch";
import ProductCard from "@/components/ProductCard";
import QuickViewModal from "@/components/QuickViewModal";
import CompareBar from "@/components/CompareBar";
import RecentlyViewedStrip from "@/components/RecentlyViewedStrip";
import { useAryoraStore } from "@/lib/store";

interface SearchResultsClientProps {
  allProducts: Product[];
  rawQuery: string;
  cleanedQuery: string;
  budgetIntent: ParsedBudgetIntent;
  matchKind: MatchKind;
  matchedSynonyms: string[];
  initialMatches: Product[];
  fallbackPicks: Product[];
  honestHeading: string;
  honestSubtext: string;
  initialCategory: string;
  initialMetal: string;
  initialMaxPrice: number;
  initialSort: string;
  isNoMatchEvent: boolean;
}

const SORT_CHOICES = [
  { id: "relevance", label: "Best Match" },
  { id: "price-low", label: "Price: Low to High" },
  { id: "price-high", label: "Price: High to Low" },
  { id: "bestseller", label: "Bestsellers" },
  { id: "newest", label: "Newest" },
];

export default function SearchResultsClient({
  allProducts,
  rawQuery,
  budgetIntent,
  matchKind,
  matchedSynonyms,
  initialMatches,
  fallbackPicks,
  honestHeading,
  honestSubtext,
  initialCategory,
  initialMetal,
  initialMaxPrice,
  initialSort,
  isNoMatchEvent,
}: SearchResultsClientProps) {
  const router = useRouter();
  const { addRecentlyViewed } = useAryoraStore();

  const [queryInput, setQueryInput] = useState(rawQuery);
  const [categoryFilter, setCategoryFilter] = useState(initialCategory);
  const [metalFilter, setMetalFilter] = useState(initialMetal);
  const [maxPriceFilter, setMaxPriceFilter] = useState(initialMaxPrice);
  const [sortBy, setSortBy] = useState(initialSort);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [compareToast, setCompareToast] = useState("");

  useEffect(() => {
    setQueryInput(rawQuery);
    setCategoryFilter(initialCategory);
    setMetalFilter(initialMetal);
    setMaxPriceFilter(initialMaxPrice);
    setSortBy(initialSort);
  }, [rawQuery, initialCategory, initialMetal, initialMaxPrice, initialSort]);

  // Track unmatched search queries anonymously for synonym improvement
  useEffect(() => {
    if (!isNoMatchEvent || !rawQuery.trim()) return;
    fetch("/api/analytics/insights", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventType: "search_no_match",
        query: rawQuery.trim().slice(0, 120),
      }),
    }).catch(() => null);
  }, [isNoMatchEvent, rawQuery]);

  const syncUrl = (overrides: {
    q?: string;
    category?: string;
    metal?: string;
    maxPrice?: number;
    sort?: string;
  }) => {
    const q = overrides.q !== undefined ? overrides.q : rawQuery;
    const cat = overrides.category !== undefined ? overrides.category : categoryFilter;
    const met = overrides.metal !== undefined ? overrides.metal : metalFilter;
    const maxP = overrides.maxPrice !== undefined ? overrides.maxPrice : maxPriceFilter;
    const sort = overrides.sort !== undefined ? overrides.sort : sortBy;

    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (cat && cat !== "All") params.set("category", cat);
    if (met && met !== "All") params.set("metal", met);
    if (maxP > 0 && maxP < PRICE_BOUNDS.max) params.set("maxPrice", String(maxP));
    if (sort && sort !== "relevance") params.set("sort", sort);

    const target = params.toString() ? `/search?${params.toString()}` : "/search";
    router.push(target, { scroll: false });
  };

  const filteredResults = useMemo(() => {
    if (initialMatches.length === 0) return [];
    const filterState = normalizeShopParams({
      category: categoryFilter || "All",
      metal: metalFilter || "All",
      maxPrice: String(maxPriceFilter > 0 ? maxPriceFilter : PRICE_BOUNDS.max),
      sort: sortBy === "relevance" ? "featured" : sortBy,
    });

    if (
      sortBy === "relevance" &&
      filterState.category === "All" &&
      filterState.metal === "All" &&
      filterState.maxPrice === PRICE_BOUNDS.max
    ) {
      return initialMatches;
    }

    const filteredSet = filterAndSortProducts(initialMatches, filterState);
    if (sortBy === "relevance") {
      const allowed = new Set(filteredSet.map((p) => p.slug));
      return initialMatches.filter((p) => allowed.has(p.slug));
    }
    return filteredSet;
  }, [initialMatches, categoryFilter, metalFilter, maxPriceFilter, sortBy]);

  const categoriesAvailable = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of initialMatches) {
      const c = p.category || "Jewellery";
      counts.set(c, (counts.get(c) || 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [initialMatches]);

  const handleCompareLimit = () => {
    setCompareToast("Compare up to 3 creations at a time.");
    setTimeout(() => setCompareToast(""), 3000);
  };

  const whatsappSearchUrl = getWhatsAppUrl(
    rawQuery
      ? `Hello ${SITE_CONFIG.brandName}, I was searching for "${rawQuery}" on your website and would love personal assistance.`
      : `Hello ${SITE_CONFIG.brandName}, help me choose a jewellery piece.`
  );

  const showPrimaryGrid = filteredResults.length > 0;
  const showFallbackStrip = fallbackPicks.length > 0;

  return (
    <>
      <div className="max-w-content mx-auto px-4 md:px-8 py-8 md:py-12 space-y-8">
        {/* Search Input Header */}
        <section className="bg-[#FAF7F2] border border-[#DDD8D0] rounded-2xl p-6 sm:p-8 space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              syncUrl({ q: queryInput, category: "All", metal: "All", maxPrice: PRICE_BOUNDS.max, sort: "relevance" });
            }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8E5B42] pointer-events-none"
              />
              <label htmlFor="search-page-input" className="sr-only">
                Search Ayor fine jewellery
              </label>
              <input
                id="search-page-input"
                type="search"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder="Search solitaire rings, anguthi under 15000, diamond studs, 18K gold..."
                className="w-full h-12 pl-11 pr-10 rounded-xl border border-[#DDD8D0] bg-white text-sm text-[#111111] placeholder:text-[#7B7B7B] focus:outline-none focus:border-[#0E382B] [&::-webkit-search-cancel-button]:appearance-none"
              />
              {queryInput && (
                <button
                  type="button"
                  onClick={() => setQueryInput("")}
                  aria-label="Clear search query"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7B7B7B] hover:text-[#111111] p-1"
                >
                  <X size={16} />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="h-12 px-7 rounded-xl bg-[#0E382B] hover:bg-[#144636] text-white text-xs uppercase tracking-wider font-semibold transition-colors cursor-pointer"
            >
              Search Catalogue
            </button>
          </form>

          {/* Honest Search Feedback Banner */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.2em] font-semibold text-[#8E5B42]">
              <span>
                {matchKind === "no_match"
                  ? "Curated Recommendations"
                  : matchKind === "empty"
                  ? "Signature Edit"
                  : matchKind === "partial"
                  ? "Close Matches + Recommendations"
                  : "Smart Search Results"}
              </span>
              {budgetIntent.budgetLabel && (
                <span className="px-2 py-0.5 rounded-full bg-[#0E382B] text-white tracking-wider normal-case font-medium">
                  Budget: {budgetIntent.budgetLabel}
                </span>
              )}
              {matchedSynonyms.length > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-white border border-[#DDD8D0] text-[#353535] tracking-normal normal-case font-medium">
                  Intent: {matchedSynonyms[0]}
                </span>
              )}
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl text-[#1A1A1A] font-light">
              {honestHeading}
            </h1>
            <p className="text-xs sm:text-sm text-[#4A4A4A]">{honestSubtext}</p>
          </div>

          {/* Popular Quick Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-[11px] text-[#777777] font-medium">Try:</span>
            {POPULAR_SEARCH_TERMS.map((item) => (
              <Link
                key={item.query}
                href={`/search?q=${encodeURIComponent(item.query)}`}
                className="px-3 py-1 rounded-full bg-white border border-[#DDD8D0] text-[11px] text-[#353535] hover:border-[#0E382B] hover:text-[#0E382B] transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </section>

        {/* Filter & Sort Controls (synced with URL params) */}
        {initialMatches.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 py-3 border-y border-[#DDD8D0]">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 text-[#555555] font-medium mr-1">
                <SlidersHorizontal size={14} /> Refine:
              </span>

              <button
                type="button"
                onClick={() => {
                  setCategoryFilter("All");
                  syncUrl({ category: "All" });
                }}
                className={`px-3 py-1.5 rounded-full border transition-colors ${
                  categoryFilter === "All"
                    ? "bg-[#0E382B] text-white border-[#0E382B]"
                    : "bg-white text-[#353535] border-[#DDD8D0] hover:border-[#0E382B]"
                }`}
              >
                All ({initialMatches.length})
              </button>

              {categoriesAvailable.slice(0, 5).map(([cat, count]) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategoryFilter(cat);
                    syncUrl({ category: cat });
                  }}
                  className={`px-3 py-1.5 rounded-full border transition-colors ${
                    categoryFilter.toLowerCase() === cat.toLowerCase()
                      ? "bg-[#0E382B] text-white border-[#0E382B]"
                      : "bg-white text-[#353535] border-[#DDD8D0] hover:border-[#0E382B]"
                  }`}
                >
                  {cat} ({count})
                </button>
              ))}

              <select
                id="search-metal-filter"
                name="metal"
                aria-label="Filter search results by metal"
                value={metalFilter}
                onChange={(e) => {
                  setMetalFilter(e.target.value);
                  syncUrl({ metal: e.target.value });
                }}
                className="h-8 px-3 rounded-full border border-[#DDD8D0] bg-white text-xs text-[#111111]"
              >
                <option value="All">All Metals</option>
                <option value="18K Gold">18K Gold</option>
                <option value="925 Sterling Silver">925 Sterling Silver</option>
              </select>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <label htmlFor="search-sort-select" className="text-[#555555]">
                Sort:
              </label>
              <select
                id="search-sort-select"
                name="sort"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  syncUrl({ sort: e.target.value });
                }}
                className="h-9 px-3 rounded-xl border border-[#DDD8D0] bg-white text-xs text-[#111111]"
              >
                {SORT_CHOICES.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Primary Matched Grid */}
        {showPrimaryGrid ? (
          <section aria-label="Matched products" className="space-y-4">
            <div className="flex items-center justify-between text-xs text-[#666666]">
              <span>
                Showing <strong>{filteredResults.length}</strong>{" "}
                {matchKind === "empty" ? "popular creations" : "matched creations"}
                {filteredResults.length > 0 && (
                  <> · starting from {formatPriceINR(Math.min(...filteredResults.map(getEffectivePrice)))}</>
                )}
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
              {filteredResults.map((product, idx) => (
                <ProductCard
                  key={product.slug}
                  product={product}
                  priority={idx < 4}
                  onQuickView={(p) => {
                    addRecentlyViewed(p.slug);
                    setQuickViewProduct(p);
                  }}
                  onNavigate={() => addRecentlyViewed(product.slug)}
                  onCompareLimit={handleCompareLimit}
                />
              ))}
            </div>
          </section>
        ) : (
          initialMatches.length > 0 && (
            <div className="bg-white border border-[#DDD8D0] rounded-2xl p-6 text-center space-y-2">
              <p className="text-sm font-medium text-[#111111]">
                Your selected refine filters narrowed these results to 0 pieces.
              </p>
              <button
                type="button"
                onClick={() => syncUrl({ category: "All", metal: "All", maxPrice: PRICE_BOUNDS.max })}
                className="text-xs font-semibold text-[#0E382B] underline"
              >
                Reset search filters
              </button>
            </div>
          )
        )}

        {/* Honest Fallback Section: "Popular picks you may love" or "You may also like" */}
        {showFallbackStrip && (
          <section
            aria-label={matchKind === "partial" ? "You may also like" : "Popular picks you may love"}
            className="pt-4 border-t border-[#DDD8D0] space-y-5"
          >
            <div className="space-y-1">
              <p className="text-[10px] uppercase tracking-[0.22em] font-semibold text-[#8E5B42]">
                {matchKind === "partial" ? "More From Ayor" : "Most-Loved Everyday Picks"}
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl text-[#1A1A1A] font-light">
                {matchKind === "partial" ? "You may also like" : "Popular picks you may love"}
              </h2>
              <p className="text-xs text-[#666666]">
                Selected from in-stock bestsellers and everyday pieces across rings, studs, pendants, and bracelets.
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
              {fallbackPicks.map((product, idx) => (
                <ProductCard
                  key={`fallback-${product.slug}`}
                  product={product}
                  priority={!showPrimaryGrid && idx < 4}
                  onQuickView={(p) => {
                    addRecentlyViewed(p.slug);
                    setQuickViewProduct(p);
                  }}
                  onNavigate={() => addRecentlyViewed(product.slug)}
                  onCompareLimit={handleCompareLimit}
                />
              ))}
            </div>
          </section>
        )}

        {/* Never a Dead End: Required 3 Helpful CTAs */}
        <section className="bg-[#0E382B] text-white rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <h2 className="font-serif text-2xl font-light text-white">
              Looking for a custom cut, weight, or gift recommendation?
            </h2>
            <p className="text-xs sm:text-sm text-white/80">
              Explore our complete fine jewellery catalogue, design your own solitaire in 3D, or message our Lucknow stylists directly.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/shop"
              className="px-5 py-3 rounded-xl bg-white text-[#0E382B] hover:bg-[#FAF7F2] text-xs uppercase tracking-wider font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <span>Browse all jewellery</span>
              <ArrowRight size={14} />
            </Link>
            <Link
              href="/customize"
              className="px-5 py-3 rounded-xl bg-[#C09981] text-white hover:bg-[#A97B63] text-xs uppercase tracking-wider font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <Sparkles size={14} />
              <span>Design your own ring</span>
            </Link>
            <a
              href={whatsappSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-xl border border-white/50 text-white hover:bg-white/10 text-xs uppercase tracking-wider font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <MessageCircle size={14} />
              <span>Chat with us on WhatsApp</span>
            </a>
          </div>
        </section>

        <RecentlyViewedStrip allProducts={allProducts} />
      </div>

      {compareToast && (
        <div
          role="status"
          className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[65] bg-[#111111] text-white text-xs px-4 py-2.5 rounded-full shadow-xl"
        >
          {compareToast}
        </div>
      )}

      <CompareBar allProducts={allProducts} />
      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </>
  );
}
