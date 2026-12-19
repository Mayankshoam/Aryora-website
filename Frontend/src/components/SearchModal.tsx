"use client";

import { useEffect, useState, useRef, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, X, ArrowRight, Sparkles, Tag, TrendingUp } from "lucide-react";
import { useAryoraStore } from "@/lib/store";
import { getAllProducts, formatPriceINR } from "@/lib/data";
import { buildInstantSuggestions, type SearchSuggestion } from "@/lib/smartSearch";
import { POPULAR_SEARCH_TERMS } from "@/config/searchSynonyms";

export default function SearchModal() {
  const router = useRouter();
  const { isSearchOpen, closeSearch } = useAryoraStore();
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const products = useMemo(() => getAllProducts(), []);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      document.body.style.overflow = "hidden";
    } else {
      setQuery("");
      setDebouncedQuery("");
      setHighlightIndex(-1);
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isSearchOpen]);

  // Debounce instant suggestions cleanly (~120ms, well below 300ms target)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
      setHighlightIndex(-1);
    }, 120);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isSearchOpen) closeSearch();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSearchOpen, closeSearch]);

  const suggestions: SearchSuggestion[] = useMemo(() => {
    if (!isSearchOpen) return [];
    return buildInstantSuggestions(products, debouncedQuery);
  }, [isSearchOpen, products, debouncedQuery]);

  if (!isSearchOpen) return null;

  const navigateTo = (href: string) => {
    closeSearch();
    router.push(href);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (highlightIndex >= 0 && suggestions[highlightIndex]) {
      navigateTo(suggestions[highlightIndex].href);
      return;
    }
    const q = query.trim();
    navigateTo(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === "Escape") {
      e.preventDefault();
      closeSearch();
    }
  };

  const intentAndCats = suggestions.filter(
    (s) => s.type === "intent" || s.type === "category" || s.type === "popular"
  );
  const productSuggestions = suggestions.filter((s) => s.type === "product");

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-start"
      role="dialog"
      aria-modal="true"
      aria-label="Search Ayor Collection"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-ink/60 backdrop-blur-sm transition-opacity"
        onClick={closeSearch}
      />

      {/* Search container */}
      <div className="relative w-full bg-ivory-pure border-b border-border-subtle shadow-2xl z-10 animate-slideDown">
        <div className="max-w-content mx-auto px-5 sm:px-6 md:px-8 py-5 space-y-5">
          {/* Search Input Form */}
          <form onSubmit={handleSubmit} className="flex items-center gap-3 border-b border-ink/40 pb-3">
            <Search size={20} className="text-champagne-accessible flex-shrink-0" />
            <label htmlFor="global-search-input" className="sr-only">
              Search Ayor fine jewellery
            </label>
            <input
              id="global-search-input"
              ref={inputRef}
              type="search"
              role="combobox"
              aria-expanded={suggestions.length > 0}
              aria-controls="global-search-listbox"
              aria-activedescendant={
                highlightIndex >= 0 ? `global-search-opt-${highlightIndex}` : undefined
              }
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder="Search solitaires, anguthi, jhumka, ring under 15000, or SKU..."
              className="w-full bg-transparent text-base md:text-xl text-ink placeholder:text-ink-subtle focus:outline-none font-serif [&::-webkit-search-cancel-button]:appearance-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear query"
                className="text-ink-subtle hover:text-ink p-1"
              >
                <X size={18} />
              </button>
            )}
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg bg-[#0E382B] text-white text-xs uppercase tracking-wider font-semibold hover:bg-[#144636] transition-colors flex-shrink-0"
            >
              Search
            </button>
            <button
              type="button"
              onClick={closeSearch}
              aria-label="Close search"
              className="p-1.5 text-ink hover:text-champagne-accessible"
            >
              <X size={20} />
            </button>
          </form>

          {/* Popular Quick Pills when empty */}
          {!query.trim() && (
            <div className="space-y-2.5">
              <p className="text-[10px] uppercase tracking-wider font-semibold text-ink-muted flex items-center gap-1.5">
                <TrendingUp size={12} /> Popular Searches
              </p>
              <div className="flex flex-wrap gap-2">
                {POPULAR_SEARCH_TERMS.map((item) => (
                  <button
                    key={item.query}
                    type="button"
                    onClick={() => navigateTo(`/search?q=${encodeURIComponent(item.query)}`)}
                    className="px-3.5 py-1.5 bg-ivory-warm border border-border-subtle text-xs text-ink hover:border-ink transition-colors rounded-full"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Instant Suggestions Listbox (ArrowUp/Down/Enter/Esc accessible) */}
          {query.trim() && (
            <div
              id="global-search-listbox"
              role="listbox"
              aria-label="Search suggestions"
              className="space-y-4 max-h-[62vh] overflow-y-auto"
            >
              {/* Intent & Category pills */}
              {intentAndCats.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {intentAndCats.map((item) => {
                    const globalIdx = suggestions.indexOf(item);
                    const active = globalIdx === highlightIndex;
                    return (
                      <Link
                        id={`global-search-opt-${globalIdx}`}
                        role="option"
                        aria-selected={active}
                        key={`${item.type}-${item.href}`}
                        href={item.href}
                        onClick={closeSearch}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border transition-colors ${
                          active
                            ? "bg-[#0E382B] text-white border-[#0E382B]"
                            : "bg-[#FAF7F2] text-[#111111] border-[#DDD8D0] hover:border-[#0E382B]"
                        }`}
                      >
                        {item.type === "intent" ? <Sparkles size={12} /> : <Tag size={12} />}
                        <span className="font-medium">{item.label}</span>
                        {item.subtitle && (
                          <span className={`text-[10px] ${active ? "text-white/80" : "text-[#666666]"}`}>
                            · {item.subtitle}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}

              {/* Product suggestions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {productSuggestions.map((item) => {
                  const globalIdx = suggestions.indexOf(item);
                  const active = globalIdx === highlightIndex;
                  return (
                    <Link
                      id={`global-search-opt-${globalIdx}`}
                      role="option"
                      aria-selected={active}
                      key={item.href}
                      href={item.href}
                      onClick={closeSearch}
                      className={`flex items-center gap-3 p-2.5 rounded-xl border transition-all ${
                        active
                          ? "bg-[#FAF7F2] border-[#0E382B] ring-1 ring-[#0E382B]"
                          : "bg-white border-[#E5E0D8] hover:border-[#C09981]"
                      }`}
                    >
                      <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-[#FAF7F2] flex-shrink-0">
                        <Image
                          src={item.image || "/products/ring-01-a.jpg"}
                          alt={item.label}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-serif text-xs font-medium text-[#111111] line-clamp-1">
                          {item.label}
                        </p>
                        <p className="text-[10px] text-[#666666] truncate">{item.subtitle}</p>
                        {item.price !== undefined && (
                          <p className="text-xs font-semibold text-[#0E382B]">
                            From {formatPriceINR(item.price)}
                          </p>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-[#EAE5DE] text-xs">
                <span className="text-[#666666]">
                  Use <kbd className="px-1.5 py-0.5 bg-[#F5F0EA] rounded border text-[10px]">↑</kbd>{" "}
                  <kbd className="px-1.5 py-0.5 bg-[#F5F0EA] rounded border text-[10px]">↓</kbd> and{" "}
                  <kbd className="px-1.5 py-0.5 bg-[#F5F0EA] rounded border text-[10px]">Enter</kbd> to select
                </span>
                <Link
                  href={`/search?q=${encodeURIComponent(query.trim())}`}
                  onClick={closeSearch}
                  className="font-semibold text-[#0E382B] hover:text-[#8E5B42] inline-flex items-center gap-1"
                >
                  <span>See all smart search results</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
