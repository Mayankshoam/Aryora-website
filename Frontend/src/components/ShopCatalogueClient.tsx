"use client";

import { useEffect, useState, useMemo, useRef, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  SlidersHorizontal,
  X,
  Check,
  AlertCircle,
  RefreshCw,
  Search,
  ArrowUpDown,
  ChevronDown,
  MessageCircle,
  Sparkles,
  Ruler,
  Video,
  Award,
} from "lucide-react";
import Breadcrumbs from "@/components/Breadcrumbs";
import TrustStrip from "@/components/TrustStrip";
import ProductCard from "@/components/ProductCard";
import ShopSkeleton from "@/components/ShopSkeleton";
import DualRangeSlider from "@/components/DualRangeSlider";
import QuickViewModal from "@/components/QuickViewModal";
import CompareBar from "@/components/CompareBar";
import RecentlyViewedStrip from "@/components/RecentlyViewedStrip";
import JewelleryFinderQuiz from "@/components/JewelleryFinderQuiz";
import { Product, formatPriceINR } from "@/lib/data";
import { useAryoraStore } from "@/lib/store";
import { trackEvent } from "@/lib/analytics/events";
import { getWhatsAppUrl } from "@/lib/config/site";
import {
  buildInstantSuggestions,
  parseBudgetIntent,
  runSmartSearch,
  selectFallbackPopularPicks,
} from "@/lib/smartSearch";
import {
  AVAILABILITY_OPTIONS,
  CARAT_BOUNDS,
  CATEGORY_OPTIONS,
  CERTIFICATION_OPTIONS,
  METAL_OPTIONS,
  OCCASION_OPTIONS,
  PAGE_SIZE,
  PRICE_BOUNDS,
  PRICE_RANGES,
  SHAPE_OPTIONS,
  STONE_OPTIONS,
  ShopFilterParams,
  filterAndSortProducts,
  findCanonicalLabel,
  getCategoryHeroMeta,
  getCategorySeoCopy,
  getEffectivePrice,
  normalizeShopParams,
} from "@/lib/shopFilter";

interface ShopCatalogueClientProps {
  allProducts: Product[];
  initialProducts: Product[];
  totalCatalogCount: number;
  initialParams: ShopFilterParams;
  initialError?: string | null;
}

const SCROLL_RESTORE_KEY = "ayor_shop_scroll_restore_v1";

export default function ShopCatalogueClient({
  allProducts,
  initialProducts,
  totalCatalogCount,
  initialParams,
  initialError = null,
}: ShopCatalogueClientProps) {
  const router = useRouter();
  const [catalog, setCatalog] = useState<Product[]>(allProducts);
  const [activeParams, setActiveParams] = useState<ShopFilterParams>(initialParams);
  const [draftPrice, setDraftPrice] = useState<[number, number]>([
    initialParams.minPrice,
    initialParams.maxPrice,
  ]);
  const [draftCarat, setDraftCarat] = useState<[number, number]>([
    initialParams.minCarat,
    initialParams.maxCarat,
  ]);
  const [searchInput, setSearchInput] = useState(initialParams.search);
  const [searchFocused, setSearchFocused] = useState(false);
  const [debouncedSearch, setDebouncedSearch] = useState(initialParams.search);
  const [searchHighlightIdx, setSearchHighlightIdx] = useState(-1);

  const [loadError, setLoadError] = useState<string | null>(initialError);
  const [isRetrying, setIsRetrying] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [compareNotice, setCompareNotice] = useState<string | null>(null);
  const [quizOpen, setQuizOpen] = useState(false);
  const openSizeGuide = useAryoraStore((s) => s.openSizeGuide);

  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setSearchHighlightIdx(-1);
    }, 120);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Keep synced with Server Component props on route changes
  useEffect(() => {
    setCatalog(allProducts);
    setActiveParams(initialParams);
    setDraftPrice([initialParams.minPrice, initialParams.maxPrice]);
    setDraftCarat([initialParams.minCarat, initialParams.maxCarat]);
    setSearchInput(initialParams.search);
    setLoadError(initialError);
    trackEvent("view_item_list", {
      item_list_name: initialParams.category || "All",
      item_count: initialProducts.length,
    });
  }, [allProducts, initialParams, initialError, initialProducts.length]);

  // Back-button safe URL sync via popstate
  useEffect(() => {
    const onPopState = () => {
      const qs = new URLSearchParams(window.location.search);
      const raw: Record<string, string> = {};
      qs.forEach((v, k) => {
        raw[k] = v;
      });
      const parsed = normalizeShopParams(raw);
      setActiveParams(parsed);
      setDraftPrice([parsed.minPrice, parsed.maxPrice]);
      setDraftCarat([parsed.minCarat, parsed.maxCarat]);
      setSearchInput(parsed.search);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Scroll position & loaded page count restore when returning via browser Back
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = sessionStorage.getItem(SCROLL_RESTORE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as {
        pathWithSearch: string;
        scrollY: number;
        page: number;
        savedAt: number;
      };
      if (Date.now() - saved.savedAt > 30 * 60 * 1000) {
        sessionStorage.removeItem(SCROLL_RESTORE_KEY);
        return;
      }
      const currentKey = window.location.pathname + window.location.search;
      if (saved.pathWithSearch === currentKey) {
        if (saved.page > 1) {
          setActiveParams((prev) => ({ ...prev, page: Math.max(prev.page, saved.page) }));
        }
        requestAnimationFrame(() => {
          window.scrollTo({ top: saved.scrollY, behavior: "auto" });
        });
        sessionStorage.removeItem(SCROLL_RESTORE_KEY);
      }
    } catch {
      // ignore
    }
  }, []);

  const saveScrollState = useCallback(() => {
    if (typeof window === "undefined") return;
    try {
      sessionStorage.setItem(
        SCROLL_RESTORE_KEY,
        JSON.stringify({
          pathWithSearch: window.location.pathname + window.location.search,
          scrollY: window.scrollY,
          page: activeParams.page,
          savedAt: Date.now(),
        })
      );
    } catch {
      // ignore
    }
  }, [activeParams.page]);

  // Close search suggestions on outside click
  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  // Lock body scroll & Escape handler for Mobile Bottom Sheet Filter Drawer
  useEffect(() => {
    if (!mobileFilterOpen) {
      document.body.style.overflow = "";
      return;
    }
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileFilterOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileFilterOpen]);

  const buildQueryString = (next: ShopFilterParams) => {
    const qs = new URLSearchParams();
    if (next.category && next.category !== "All") qs.set("category", next.category);
    if (next.subcategory && next.subcategory !== "All") qs.set("subcategory", next.subcategory);
    if (next.minPrice > PRICE_BOUNDS.min) qs.set("minPrice", String(next.minPrice));
    if (next.maxPrice < PRICE_BOUNDS.max) qs.set("maxPrice", String(next.maxPrice));
    if (next.minCarat > CARAT_BOUNDS.min) qs.set("minCarat", String(next.minCarat));
    if (next.maxCarat < CARAT_BOUNDS.max) qs.set("maxCarat", String(next.maxCarat));
    if (next.stone && next.stone !== "All") qs.set("stone", next.stone);
    if (next.metal && next.metal !== "All") qs.set("metal", next.metal);
    if (next.purity && next.purity !== "All") qs.set("purity", next.purity);
    if (next.shape && next.shape !== "All") qs.set("shape", next.shape);
    if (next.certification && next.certification !== "All") {
      qs.set("certification", next.certification);
    }
    if (next.availability && next.availability !== "All") {
      qs.set("availability", next.availability);
    }
    if (next.occasion && next.occasion !== "All") qs.set("occasion", next.occasion);
    if (next.gender && next.gender !== "All") qs.set("gender", next.gender);
    if (next.style && next.style !== "All") qs.set("style", next.style);
    if (next.search) qs.set("search", next.search);
    if (next.sort && next.sort !== "featured") qs.set("sort", next.sort);
    if (next.page > 1) qs.set("page", String(next.page));
    return qs.toString();
  };

  const applyParams = (
    next: ShopFilterParams,
    mode: "push" | "replace" = "push"
  ) => {
    setActiveParams(next);
    const query = buildQueryString(next);
    const target = query ? `/shop?${query}` : "/shop";
    if (mode === "push") {
      router.push(target, { scroll: false });
    } else {
      router.replace(target, { scroll: false });
    }
  };

  const updateFilter = (key: keyof ShopFilterParams, value: string) => {
    trackEvent("filter_used", { filter_key: String(key), filter_value: value });
    const next: ShopFilterParams = {
      ...activeParams,
      page: 1,
      [key]: key === "search" && value === "All" ? "" : value,
    };
    if (key === "category") {
      next.subcategory = "All";
    }
    applyParams(next, "push");
  };

  const applyPriceBounds = (minP: number, maxP: number) => {
    setDraftPrice([minP, maxP]);
    applyParams(
      {
        ...activeParams,
        price: "all",
        minPrice: minP,
        maxPrice: maxP,
        page: 1,
      },
      "push"
    );
  };

  const applyCaratBounds = (minC: number, maxC: number) => {
    setDraftCarat([minC, maxC]);
    applyParams(
      {
        ...activeParams,
        minCarat: minC,
        maxCarat: maxC,
        page: 1,
      },
      "push"
    );
  };

  const clearAllFilters = () => {
    const cleared: ShopFilterParams = {
      category: "All",
      subcategory: "All",
      price: "all",
      minPrice: PRICE_BOUNDS.min,
      maxPrice: PRICE_BOUNDS.max,
      metal: "All",
      stone: "All",
      purity: "All",
      minCarat: CARAT_BOUNDS.min,
      maxCarat: CARAT_BOUNDS.max,
      shape: "All",
      certification: "All",
      availability: "All",
      occasion: "All",
      gender: "All",
      style: "All",
      search: "",
      sort: activeParams.sort || "featured",
      page: 1,
    };
    setDraftPrice([PRICE_BOUNDS.min, PRICE_BOUNDS.max]);
    setDraftCarat([CARAT_BOUNDS.min, CARAT_BOUNDS.max]);
    setSearchInput("");
    applyParams(cleared, "push");
  };

  const handleLoadMore = () => {
    const nextPage = activeParams.page + 1;
    const next = { ...activeParams, page: nextPage };
    setActiveParams(next);
    const query = buildQueryString(next);
    const target = query ? `/shop?${query}` : "/shop";
    router.replace(target, { scroll: false });
  };

  const handleRetry = async () => {
    setIsRetrying(true);
    setLoadError(null);
    try {
      const res = await fetch("/api/products", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Unable to load catalogue.");
      }
      setCatalog(data.products || []);
      router.refresh();
    } catch (err: any) {
      setLoadError(
        err?.message || "Unable to load catalogue. Please check your connection and try again."
      );
    } finally {
      setIsRetrying(false);
    }
  };

  const handleCompareLimit = () => {
    setCompareNotice("You can compare up to 3 creations at a time. Remove one to add another.");
    setTimeout(() => setCompareNotice(null), 3200);
  };

  // Filtered & sorted list (uses live catalog + activeParams; falls back cleanly to initialProducts on SSR)
  const filteredProducts = useMemo(() => {
    if (catalog.length === 0) return initialProducts;
    return filterAndSortProducts(catalog, activeParams);
  }, [catalog, activeParams, initialProducts]);

  const visibleLimit = activeParams.page * PAGE_SIZE;
  const visibleProducts = useMemo(
    () => filteredProducts.slice(0, visibleLimit),
    [filteredProducts, visibleLimit]
  );
  const hasMore = visibleProducts.length < filteredProducts.length;

  // Instant search suggestions powered by WS2 Smart Search (<15ms debounced)
  const smartSuggestions = useMemo(() => {
    const q = debouncedSearch.trim();
    if (!q) return [];
    return buildInstantSuggestions(catalog, q);
  }, [catalog, debouncedSearch]);

  // Honest popular picks for zero-match filter / search combinations (no dead ends)
  const zeroMatchFallback = useMemo(() => {
    if (filteredProducts.length > 0) return [];
    return selectFallbackPopularPicks(catalog, new Set(), 4).picks;
  }, [catalog, filteredProducts.length]);

  const heroMeta = useMemo(
    () => getCategoryHeroMeta(activeParams.category, catalog.length || totalCatalogCount),
    [activeParams.category, catalog.length, totalCatalogCount]
  );

  const hasPriceRange =
    activeParams.minPrice > PRICE_BOUNDS.min ||
    activeParams.maxPrice < PRICE_BOUNDS.max;
  const hasCaratRange =
    activeParams.minCarat > CARAT_BOUNDS.min ||
    activeParams.maxCarat < CARAT_BOUNDS.max;

  const activeChips = useMemo(() => {
    const chips: { key: string; label: string; onClear: () => void }[] = [];
    if (activeParams.category !== "All") {
      chips.push({
        key: "category",
        label: `Category: ${findCanonicalLabel(CATEGORY_OPTIONS, activeParams.category)}`,
        onClear: () => updateFilter("category", "All"),
      });
    }
    if (activeParams.subcategory !== "All") {
      chips.push({
        key: "subcategory",
        label: `Type: ${activeParams.subcategory}`,
        onClear: () => updateFilter("subcategory", "All"),
      });
    }
    if (hasPriceRange) {
      chips.push({
        key: "price",
        label: `Price: ${formatPriceINR(activeParams.minPrice)} – ${formatPriceINR(activeParams.maxPrice)}`,
        onClear: () => applyPriceBounds(PRICE_BOUNDS.min, PRICE_BOUNDS.max),
      });
    }
    if (activeParams.metal !== "All") {
      chips.push({
        key: "metal",
        label: `Metal: ${findCanonicalLabel(METAL_OPTIONS, activeParams.metal)}`,
        onClear: () => updateFilter("metal", "All"),
      });
    }
    if (hasCaratRange) {
      chips.push({
        key: "carat",
        label: `Carat: ${activeParams.minCarat}–${activeParams.maxCarat} ct`,
        onClear: () => applyCaratBounds(CARAT_BOUNDS.min, CARAT_BOUNDS.max),
      });
    }
    if (activeParams.shape !== "All") {
      chips.push({
        key: "shape",
        label: `Shape: ${findCanonicalLabel(SHAPE_OPTIONS, activeParams.shape)}`,
        onClear: () => updateFilter("shape", "All"),
      });
    }
    if (activeParams.certification !== "All") {
      chips.push({
        key: "certification",
        label: `Cert: ${findCanonicalLabel(CERTIFICATION_OPTIONS, activeParams.certification)}`,
        onClear: () => updateFilter("certification", "All"),
      });
    }
    if (activeParams.availability !== "All") {
      chips.push({
        key: "availability",
        label: `Availability: ${findCanonicalLabel(AVAILABILITY_OPTIONS, activeParams.availability)}`,
        onClear: () => updateFilter("availability", "All"),
      });
    }
    if (activeParams.stone !== "All") {
      chips.push({
        key: "stone",
        label: `Stone: ${activeParams.stone}`,
        onClear: () => updateFilter("stone", "All"),
      });
    }
    if (activeParams.occasion !== "All") {
      chips.push({
        key: "occasion",
        label: `Occasion: ${findCanonicalLabel(OCCASION_OPTIONS, activeParams.occasion)}`,
        onClear: () => updateFilter("occasion", "All"),
      });
    }
    if (activeParams.gender !== "All") {
      chips.push({
        key: "gender",
        label: `Gender: ${activeParams.gender}`,
        onClear: () => updateFilter("gender", "All"),
      });
    }
    if (activeParams.style !== "All") {
      chips.push({
        key: "style",
        label: `Style: ${activeParams.style}`,
        onClear: () => updateFilter("style", "All"),
      });
    }
    if (activeParams.search) {
      chips.push({
        key: "search",
        label: `Search: "${activeParams.search}"`,
        onClear: () => {
          setSearchInput("");
          updateFilter("search", "");
        },
      });
    }
    return chips;
  }, [activeParams, hasPriceRange, hasCaratRange]);

  if (isRetrying) {
    return <ShopSkeleton />;
  }

  const canonicalCategory = findCanonicalLabel(CATEGORY_OPTIONS, activeParams.category);

  const renderFilterSections = (closeOnPick: boolean) => (
    <>
      <FilterRadioList
        title="Category"
        options={CATEGORY_OPTIONS}
        selected={activeParams.category}
        onSelect={(val) => {
          updateFilter("category", val);
          if (closeOnPick) setMobileFilterOpen(false);
        }}
      />

      {/* Price Range Slider + Quick Presets */}
      <div className="space-y-3 pt-3 border-t border-border-subtle">
        <div className="flex items-center justify-between">
          <p className="text-[11px] uppercase tracking-wider font-semibold text-ink">
            Price Range
          </p>
          {hasPriceRange && (
            <button
              type="button"
              onClick={() => applyPriceBounds(PRICE_BOUNDS.min, PRICE_BOUNDS.max)}
              className="text-[10px] text-[#8E5B42] hover:underline font-medium"
            >
              Reset
            </button>
          )}
        </div>
        <DualRangeSlider
          label="price"
          min={PRICE_BOUNDS.min}
          max={PRICE_BOUNDS.max}
          step={PRICE_BOUNDS.step}
          valueMin={draftPrice[0]}
          valueMax={draftPrice[1]}
          formatValue={(v) => formatPriceINR(v)}
          onChange={(minP, maxP) => setDraftPrice([minP, maxP])}
          onCommit={(minP, maxP) => applyPriceBounds(minP, maxP)}
        />
        <div className="flex flex-wrap gap-1.5 pt-1">
          {PRICE_RANGES.slice(1).map((r) => {
            const active =
              activeParams.minPrice === r.min && activeParams.maxPrice === r.max;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => applyPriceBounds(r.min, r.max)}
                className={`px-2 py-1 rounded-full text-[10px] border transition-colors ${
                  active
                    ? "bg-[#0E382B] text-white border-[#0E382B] font-semibold"
                    : "bg-[#FAF7F2] text-[#4A4A4A] border-[#DDD8D0] hover:border-[#0E382B]"
                }`}
              >
                {r.label}
              </button>
            );
          })}
        </div>
      </div>

      <FilterRadioList
        title="Metal"
        options={METAL_OPTIONS}
        selected={activeParams.metal}
        onSelect={(val) => {
          updateFilter("metal", val);
          if (closeOnPick) setMobileFilterOpen(false);
        }}
        bordered
      />

      {/* Carat Range Slider */}
      <div className="space-y-2.5 pt-3 border-t border-border-subtle">
        <div className="flex items-center justify-between">
          <p className="text-[11px] uppercase tracking-wider font-semibold text-ink">
            Carat Range
          </p>
          {hasCaratRange && (
            <button
              type="button"
              onClick={() => applyCaratBounds(CARAT_BOUNDS.min, CARAT_BOUNDS.max)}
              className="text-[10px] text-[#8E5B42] hover:underline font-medium"
            >
              Reset
            </button>
          )}
        </div>
        <DualRangeSlider
          label="carat"
          min={CARAT_BOUNDS.min}
          max={CARAT_BOUNDS.max}
          step={CARAT_BOUNDS.step}
          valueMin={draftCarat[0]}
          valueMax={draftCarat[1]}
          formatValue={(c) => `${c.toFixed(2)} ct`}
          onChange={(minC, maxC) => setDraftCarat([minC, maxC])}
          onCommit={(minC, maxC) => applyCaratBounds(minC, maxC)}
        />
      </div>

      <FilterRadioList
        title="Diamond Shape"
        options={SHAPE_OPTIONS}
        selected={activeParams.shape}
        onSelect={(val) => {
          updateFilter("shape", val);
          if (closeOnPick) setMobileFilterOpen(false);
        }}
        bordered
      />

      <FilterRadioList
        title="Certification"
        options={CERTIFICATION_OPTIONS}
        selected={activeParams.certification}
        onSelect={(val) => {
          updateFilter("certification", val);
          if (closeOnPick) setMobileFilterOpen(false);
        }}
        bordered
      />

      <FilterRadioList
        title="Availability"
        options={AVAILABILITY_OPTIONS}
        selected={activeParams.availability}
        onSelect={(val) => {
          updateFilter("availability", val);
          if (closeOnPick) setMobileFilterOpen(false);
        }}
        bordered
      />

      <FilterRadioList
        title="Stone & Gems"
        options={STONE_OPTIONS}
        selected={activeParams.stone}
        onSelect={(val) => {
          updateFilter("stone", val);
          if (closeOnPick) setMobileFilterOpen(false);
        }}
        bordered
      />

      <FilterRadioList
        title="Occasion"
        options={OCCASION_OPTIONS}
        selected={activeParams.occasion}
        onSelect={(val) => {
          updateFilter("occasion", val);
          if (closeOnPick) setMobileFilterOpen(false);
        }}
        bordered
      />
    </>
  );

  return (
    <>
      <div className="max-w-content mx-auto px-4 md:px-8 py-5 md:py-8 space-y-5 overflow-x-clip">
        {/* 1. Breadcrumbs */}
        <Breadcrumbs
          items={
            activeParams.category !== "All"
              ? [
                  { label: "Shop Catalogue", href: "/shop" },
                  { label: canonicalCategory },
                ]
              : [{ label: "Shop Catalogue" }]
          }
        />

        {/* 2. Hero Header Banner */}
        <div className="bg-[#F5F0EA] border border-[#DDD8D0] p-5 md:p-8 space-y-2.5 select-none rounded-xl">
          <p className="text-[10px] uppercase tracking-[0.22em] font-semibold text-[#8E5B42]">
            {heroMeta.eyebrow}
          </p>
          <h1 className="font-serif text-3xl md:text-4xl text-ink font-light">
            {heroMeta.title}
          </h1>
          <p className="text-xs md:text-sm text-ink-muted max-w-2xl leading-relaxed font-light">
            {heroMeta.description}
          </p>
        </div>

        {/* 3. Compact Interactive Trust Strip + Consultation & Finder Actions */}
        <TrustStrip compact />

        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 bg-[#FAF7F2] border border-[#DDD8D0] rounded-xl">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setQuizOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0E382B] hover:bg-[#144636] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Sparkles size={13} />
              <span>Find Your Ring Quiz</span>
            </button>
            <button
              type="button"
              onClick={openSizeGuide}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DDD8D0] bg-white hover:border-[#0E382B] text-[#111111] text-xs font-medium transition-colors cursor-pointer"
            >
              <Ruler size={13} className="text-[#8E5B42]" />
              <span>Ring Size Guide</span>
            </button>
            <Link
              href="/verify-certificate"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DDD8D0] bg-white hover:border-[#0E382B] text-[#111111] text-xs font-medium transition-colors"
            >
              <Award size={13} className="text-[#0E382B]" />
              <span>Verify IGI Certificate</span>
            </Link>
          </div>
          <a
            href={getWhatsAppUrl(
              `Hello AYOR team, I would like to book a live WhatsApp Video Consultation while browsing ${canonicalCategory}.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#25D366]/60 bg-white hover:bg-[#0E382B] hover:border-[#0E382B] hover:text-white text-[#0E382B] text-xs font-semibold transition-colors"
          >
            <Video size={13} />
            <span>Book Video Consultation</span>
          </a>
        </div>

        {/* 4. Instant Search Box + Result Count + Desktop Sort */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 py-3 border-y border-border-subtle">
          {/* Search box with instant suggestions */}
          <div ref={searchContainerRef} className="relative z-40 flex-1 min-w-0 max-w-md">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (searchHighlightIdx >= 0 && smartSuggestions[searchHighlightIdx]) {
                  saveScrollState();
                  setSearchFocused(false);
                  router.push(smartSuggestions[searchHighlightIdx].href);
                  return;
                }
                setSearchFocused(false);
                const q = searchInput.trim();
                const budget = parseBudgetIntent(q);
                const smart = runSmartSearch(catalog, q);
                // Natural-language, budget, typo, or unmatched queries route cleanly to SSR /search
                if (
                  q &&
                  (budget.maxPrice !== undefined ||
                    budget.minPrice !== undefined ||
                    smart.matchKind === "fuzzy" ||
                    smart.matchKind === "synonym" ||
                    smart.matchKind === "no_match")
                ) {
                  router.push(`/search?q=${encodeURIComponent(q)}`);
                  return;
                }
                updateFilter("search", q);
              }}
              className="relative flex items-center"
            >
              <Search
                size={15}
                className="absolute left-3 text-[#666666] pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="shop-inline-search" className="sr-only">
                Search jewellery catalogue
              </label>
              <input
                id="shop-inline-search"
                type="search"
                role="combobox"
                aria-expanded={searchFocused && smartSuggestions.length > 0}
                aria-controls="shop-inline-listbox"
                aria-activedescendant={
                  searchHighlightIdx >= 0 ? `shop-inline-opt-${searchHighlightIdx}` : undefined
                }
                value={searchInput}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  setSearchFocused(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setSearchFocused(false);
                  } else if (e.key === "ArrowDown" && smartSuggestions.length > 0) {
                    e.preventDefault();
                    setSearchFocused(true);
                    setSearchHighlightIdx((prev) => (prev + 1) % smartSuggestions.length);
                  } else if (e.key === "ArrowUp" && smartSuggestions.length > 0) {
                    e.preventDefault();
                    setSearchFocused(true);
                    setSearchHighlightIdx((prev) =>
                      prev <= 0 ? smartSuggestions.length - 1 : prev - 1
                    );
                  }
                }}
                placeholder="Search rings, anguthi, diamond studs, under 15000..."
                className="w-full h-10 pl-9 pr-9 rounded-xl border border-[#DDD8D0] bg-white text-xs text-[#111111] placeholder:text-[#7B7B7B] focus:outline-none focus:border-[#0E382B] [&::-webkit-search-cancel-button]:appearance-none"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput("");
                    setSearchHighlightIdx(-1);
                    if (activeParams.search) updateFilter("search", "");
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 p-1 text-[#777777] hover:text-[#111111]"
                >
                  <X size={14} />
                </button>
              )}
            </form>

            {/* Instant suggestions dropdown */}
            {searchFocused && searchInput.trim().length > 0 && (
              <div
                id="shop-inline-listbox"
                role="listbox"
                aria-label="Instant search suggestions"
                className="absolute left-0 right-0 top-full mt-1.5 z-40 bg-white border border-[#DDD8D0] rounded-xl shadow-xl overflow-hidden"
              >
                <div className="divide-y divide-[#F0EBE1] max-h-80 overflow-y-auto">
                  {smartSuggestions.map((item, idx) => {
                    const active = idx === searchHighlightIdx;
                    return (
                      <Link
                        id={`shop-inline-opt-${idx}`}
                        role="option"
                        aria-selected={active}
                        key={`${item.type}-${item.href}-${idx}`}
                        href={item.href}
                        onClick={() => {
                          saveScrollState();
                          setSearchFocused(false);
                        }}
                        className={`flex items-center gap-3 p-2.5 transition-colors ${
                          active ? "bg-[#FAF7F2]" : "hover:bg-[#FAF7F2]"
                        }`}
                      >
                        {item.image ? (
                          <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-[#FAF7F2] border border-[#EAE5DE] flex-shrink-0">
                            <Image
                              src={item.image}
                              alt={item.label}
                              fill
                              sizes="40px"
                              className="object-cover"
                            />
                          </div>
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-[#FAF7F2] border border-[#EAE5DE] flex items-center justify-center flex-shrink-0 text-[#0E382B]">
                            <Sparkles size={15} />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="font-serif text-xs font-medium text-[#111111] truncate">
                            {item.label}
                          </p>
                          <p className="text-[10px] text-[#666666] truncate">
                            {item.subtitle || "Smart Suggestion"}
                          </p>
                        </div>
                        {item.price !== undefined && (
                          <span className="text-xs font-semibold text-[#0E382B] flex-shrink-0">
                            From {formatPriceINR(item.price)}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
                <Link
                  href={`/search?q=${encodeURIComponent(searchInput.trim())}`}
                  onClick={() => setSearchFocused(false)}
                  className="block w-full py-2.5 px-3 bg-[#FAF7F2] border-t border-[#DDD8D0] text-[11px] font-semibold text-[#8E5B42] hover:text-[#111111] text-center"
                >
                  Open Smart Search for &ldquo;{searchInput.trim()}&rdquo; →
                </Link>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between md:justify-end gap-4">
            {/* Result Count Label */}
            <span className="text-xs text-ink-muted" aria-live="polite">
              Showing <strong>{visibleProducts.length}</strong> of{" "}
              <strong>{filteredProducts.length}</strong> {heroMeta.nounPlural}
            </span>

            {/* Desktop Sort Selector */}
            <div className="hidden lg:flex items-center gap-2 text-xs">
              <label htmlFor="sort-select" className="text-ink-muted font-medium">
                Sort by:
              </label>
              <select
                id="sort-select"
                value={activeParams.sort}
                onChange={(e) => updateFilter("sort", e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-border-subtle bg-ivory text-ink text-xs focus:outline-none focus:border-ink font-medium"
              >
                <option value="featured">Featured</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="newest">Newest</option>
                <option value="bestseller">Bestsellers</option>
              </select>
            </div>
          </div>
        </div>

        {/* 5. Mobile Sticky Filter & Sort Bar */}
        <div className="lg:hidden sticky top-[72px] z-20 -mx-4 px-4 py-2.5 bg-ivory-pure/95 backdrop-blur-md border-b border-border-subtle flex items-center gap-2.5 shadow-2xs min-w-0 overflow-hidden">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="flex-1 inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border border-[#DDD8D0] bg-[#FAF7F2] text-xs uppercase tracking-wider font-semibold text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C09981]"
          >
            <SlidersHorizontal size={14} />
            <span>Filter ({activeChips.length})</span>
          </button>

          <div className="flex-1 relative">
            <label htmlFor="mobile-sort-select" className="sr-only">
              Sort products
            </label>
            <ArrowUpDown
              size={13}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#4A4A4A] pointer-events-none"
              aria-hidden="true"
            />
            <select
              id="mobile-sort-select"
              value={activeParams.sort}
              onChange={(e) => updateFilter("sort", e.target.value)}
              className="w-full pl-8 pr-7 py-2.5 rounded-xl border border-[#DDD8D0] bg-[#FAF7F2] text-xs uppercase tracking-wider font-semibold text-ink appearance-none focus:outline-none focus:border-[#0E382B]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-low">Sort: Price Low–High</option>
              <option value="price-high">Sort: Price High–Low</option>
              <option value="newest">Sort: Newest</option>
              <option value="bestseller">Sort: Bestsellers</option>
            </select>
            <ChevronDown
              size={14}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#4A4A4A] pointer-events-none"
              aria-hidden="true"
            />
          </div>
        </div>

        {/* 6. Applied-Filter Chips Row with "Clear all" */}
        {activeChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <span className="text-xs text-ink-muted font-medium">Applied Filters:</span>
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.onClear}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-ivory-warm border border-border-subtle text-xs text-ink rounded-full hover:border-ink transition-colors"
              >
                <span>{chip.label}</span>
                <X size={12} className="text-ink-muted hover:text-ink" />
              </button>
            ))}
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-xs text-[#B93826] hover:underline font-semibold ml-1"
            >
              Clear all
            </button>
          </div>
        )}

        {/* 7. Main Content Grid (Sidebar + Products) */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* DESKTOP FILTER SIDEBAR */}
          <aside className="hidden lg:block lg:col-span-3 space-y-5 bg-ivory-pure border border-border-subtle rounded-xl p-5 sticky top-24 max-h-[82vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <span className="font-serif text-lg text-ink font-medium">Filter By</span>
              {activeChips.length > 0 && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-xs text-champagne-accessible hover:underline font-medium"
                >
                  Clear all
                </button>
              )}
            </div>

            {renderFilterSections(false)}
          </aside>

          {/* PRODUCT CATALOGUE GRID + LOAD MORE */}
          <div className="lg:col-span-9 min-w-0 space-y-8">
            {loadError ? (
              <div
                role="alert"
                className="bg-ivory-pure border border-[#E5C9C9] p-10 text-center space-y-4 rounded-xl"
              >
                <AlertCircle size={28} className="mx-auto text-[#B93826]" />
                <div className="space-y-1">
                  <p className="font-serif text-2xl text-ink">Unable to load catalogue</p>
                  <p className="text-xs text-ink-muted max-w-md mx-auto">{loadError}</p>
                </div>
                <button
                  type="button"
                  onClick={handleRetry}
                  className="btn-primary text-xs font-semibold px-6 py-3 inline-flex items-center gap-2"
                >
                  <RefreshCw size={14} />
                  <span>Retry Loading Catalogue</span>
                </button>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="space-y-6">
                <div className="bg-ivory-pure border border-border-subtle rounded-2xl p-8 sm:p-10 text-center space-y-4">
                  <p className="font-serif text-2xl text-ink">
                    {activeParams.search
                      ? `We couldn't find an exact filter match for "${activeParams.search}". Here are our most-loved pieces.`
                      : "Your current filter combination returned no exact matches — here are popular creations you may love."}
                  </p>
                  <p className="text-xs text-ink-muted max-w-md mx-auto">
                    You can reset filters, try smart intent search, custom design your own solitaire, or chat directly with an Ayor specialist.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="btn-primary text-xs font-semibold px-6 py-3 rounded-xl"
                    >
                      Browse All Jewellery
                    </button>
                    <Link
                      href="/customize"
                      className="px-5 py-3 rounded-xl border border-[#0E382B] text-[#0E382B] hover:bg-[#0E382B] hover:text-white text-xs font-semibold transition-colors"
                    >
                      Design Your Own Ring
                    </Link>
                    <a
                      href={getWhatsAppUrl("Hello Ayor, I'd like help finding a piece matching my preferences.")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-5 py-3 rounded-xl border border-[#25D366] text-[#0E382B] hover:bg-[#25D366] hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <MessageCircle size={14} />
                      <span>Chat on WhatsApp</span>
                    </a>
                  </div>
                </div>

                {zeroMatchFallback.length > 0 && (
                  <div className="space-y-3">
                    <h2 className="font-serif text-xl text-ink font-light">
                      Popular Picks You May Love
                    </h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-5">
                      {zeroMatchFallback.map((product) => (
                        <ProductCard
                          key={`zero-fb-${product.slug}`}
                          product={product}
                          onQuickView={(p) => setQuickViewProduct(p)}
                          onNavigate={saveScrollState}
                          onCompareLimit={handleCompareLimit}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-5">
                  {visibleProducts.map((product, index) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      priority={index < 3}
                      onQuickView={(p) => setQuickViewProduct(p)}
                      onNavigate={saveScrollState}
                      onCompareLimit={handleCompareLimit}
                    />
                  ))}
                </div>

                {/* Load More with Scroll Position Preservation */}
                {hasMore && (
                  <div className="pt-4 text-center space-y-2.5">
                    <p className="text-xs text-[#666666]">
                      Showing {visibleProducts.length} of {filteredProducts.length} {heroMeta.nounPlural}
                    </p>
                    <button
                      type="button"
                      onClick={handleLoadMore}
                      className="btn-outline px-8 py-3 text-xs font-semibold rounded-xl cursor-pointer"
                    >
                      Load More Creations ({filteredProducts.length - visibleProducts.length} remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Category SEO Editorial Context */}
        <section
          aria-label="Collection craftsmanship overview"
          className="mt-8 border-t border-border-subtle pt-8 max-w-4xl space-y-2"
        >
          <h2 className="font-serif text-xl sm:text-2xl text-ink font-light">
            {getCategorySeoCopy(activeParams.category).heading}
          </h2>
          <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
            {getCategorySeoCopy(activeParams.category).body}
          </p>
        </section>

        {/* 8. Recently Viewed Creations Strip */}
        <RecentlyViewedStrip allProducts={catalog} onNavigate={saveScrollState} />
      </div>

      {/* MOBILE BOTTOM SHEET FILTER DRAWER */}
      {mobileFilterOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter jewellery catalogue"
          className="fixed inset-0 z-[70] bg-ink/60 backdrop-blur-sm lg:hidden flex items-end animate-fadeIn"
          onClick={() => setMobileFilterOpen(false)}
        >
          <div
            className="w-full max-w-full max-h-[86vh] bg-ivory-pure rounded-t-3xl flex flex-col shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drag Handle + Sheet Header */}
            <div className="px-6 pt-3 pb-4 border-b border-border-subtle flex-shrink-0">
              <div className="w-10 h-1 bg-[#DDD8D0] rounded-full mx-auto mb-3" />
              <div className="flex items-center justify-between">
                <span className="font-serif text-xl font-medium text-ink">
                  Filter Creations
                </span>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  aria-label="Close filters"
                  className="p-1.5 text-ink-muted hover:text-ink rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C09981]"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {renderFilterSections(false)}
            </div>

            <div className="p-4 border-t border-border-subtle grid grid-cols-2 gap-3 bg-ivory-pure flex-shrink-0">
              <button
                type="button"
                onClick={() => {
                  clearAllFilters();
                  setMobileFilterOpen(false);
                }}
                className="py-3 text-xs text-[#B93826] font-semibold border border-[#B93826] rounded-xl"
              >
                Clear All
              </button>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="btn-primary py-3 text-xs font-semibold text-center rounded-xl"
              >
                Show {filteredProducts.length} Results
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QUICK VIEW MODAL */}
      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onSaveScroll={saveScrollState}
      />

      {/* COMPARE BAR & MODAL */}
      <CompareBar allProducts={catalog} />

      {/* GUIDED RING & JEWELLERY FINDER QUIZ */}
      <JewelleryFinderQuiz
        isOpen={quizOpen}
        onClose={() => setQuizOpen(false)}
        allProducts={catalog}
      />

      {/* Compare Max-3 Notice Toast */}
      {compareNotice && (
        <aside
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-[80] bg-[#1A1A1A] text-white px-4 py-2.5 rounded-xl text-xs font-medium shadow-xl border border-[#C09981]/50"
        >
          {compareNotice}
        </aside>
      )}
    </>
  );
}

function FilterRadioList({
  title,
  options,
  selected,
  onSelect,
  bordered = false,
}: {
  title: string;
  options: readonly string[];
  selected: string;
  onSelect: (value: string) => void;
  bordered?: boolean;
}) {
  return (
    <div className={`space-y-2 ${bordered ? "pt-3 border-t border-border-subtle" : ""}`}>
      <p className="text-[11px] uppercase tracking-wider font-semibold text-ink">{title}</p>
      <div className="space-y-1 text-xs">
        {options.map((opt) => {
          const isActive = selected.toLowerCase() === opt.toLowerCase();
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onSelect(opt)}
              className={`w-full text-left py-1 flex items-center justify-between transition-colors ${
                isActive
                  ? "font-semibold text-champagne-accessible"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              <span>{opt}</span>
              {isActive && <Check size={13} />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
