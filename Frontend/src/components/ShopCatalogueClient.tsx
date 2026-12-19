"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { SlidersHorizontal, X, Check, AlertCircle, RefreshCw } from "lucide-react";
import Breadcrumbs from "@/components/Breadcrumbs";
import ProductCard from "@/components/ProductCard";
import ShopSkeleton from "@/components/ShopSkeleton";
import { Product } from "@/lib/data";
import {
  CATEGORY_OPTIONS,
  PRICE_RANGES,
  STONE_OPTIONS,
  METAL_OPTIONS,
  SHAPE_OPTIONS,
  OCCASION_OPTIONS,
  ShopFilterParams,
  findCanonicalLabel,
  getCategoryHeroMeta,
} from "@/lib/shopFilter";

interface ShopCatalogueClientProps {
  initialProducts: Product[];
  totalCatalogCount: number;
  initialParams: ShopFilterParams;
  initialError?: string | null;
}

export default function ShopCatalogueClient({
  initialProducts,
  totalCatalogCount,
  initialParams,
  initialError = null,
}: ShopCatalogueClientProps) {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [catalogTotal, setCatalogTotal] = useState<number>(totalCatalogCount);
  const [activeParams, setActiveParams] = useState<ShopFilterParams>(initialParams);
  const [loadError, setLoadError] = useState<string | null>(initialError);
  const [isRetrying, setIsRetrying] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Sync whenever server props update via navigation or back/forward
  useEffect(() => {
    setProducts(initialProducts);
    setCatalogTotal(totalCatalogCount);
    setActiveParams(initialParams);
    setLoadError(initialError);
  }, [initialProducts, totalCatalogCount, initialParams, initialError]);

  // Escape closes mobile drawer & lock body scroll when open
  useEffect(() => {
    if (!mobileFilterOpen) {
      document.body.style.overflow = "";
      return;
    }
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileFilterOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileFilterOpen]);

  const buildQueryString = (next: ShopFilterParams) => {
    const qs = new URLSearchParams();
    if (next.category && next.category !== "All") qs.set("category", next.category);
    if (next.subcategory && next.subcategory !== "All") qs.set("subcategory", next.subcategory);
    if (next.price && next.price !== "all") qs.set("price", next.price);
    if (next.stone && next.stone !== "All") qs.set("stone", next.stone);
    if (next.metal && next.metal !== "All") qs.set("metal", next.metal);
    if (next.purity && next.purity !== "All") qs.set("purity", next.purity);
    if (next.shape && next.shape !== "All") qs.set("shape", next.shape);
    if (next.occasion && next.occasion !== "All") qs.set("occasion", next.occasion);
    if (next.gender && next.gender !== "All") qs.set("gender", next.gender);
    if (next.style && next.style !== "All") qs.set("style", next.style);
    if (next.search) qs.set("search", next.search);
    if (next.sort && next.sort !== "featured") qs.set("sort", next.sort);
    return qs.toString();
  };

  const updateFilter = (key: keyof ShopFilterParams, value: string) => {
    const normalizedVal =
      key === "price"
        ? value === "All"
          ? "all"
          : value
        : key === "search" && value === "All"
        ? ""
        : value;

    const next: ShopFilterParams = {
      ...activeParams,
      [key]: normalizedVal,
    };
    if (key === "category") {
      next.subcategory = "All";
    }
    setActiveParams(next);
    const query = buildQueryString(next);
    router.replace(query ? `/shop?${query}` : "/shop", { scroll: false });
  };

  const clearAllFilters = () => {
    const cleared: ShopFilterParams = {
      category: "All",
      subcategory: "All",
      price: "all",
      metal: "All",
      stone: "All",
      purity: "All",
      shape: "All",
      occasion: "All",
      gender: "All",
      style: "All",
      search: "",
      sort: activeParams.sort || "featured",
    };
    setActiveParams(cleared);
    router.replace(
      cleared.sort && cleared.sort !== "featured" ? `/shop?sort=${cleared.sort}` : "/shop",
      { scroll: false }
    );
  };

  const handleRetry = async () => {
    setIsRetrying(true);
    setLoadError(null);
    try {
      const qs = buildQueryString(activeParams);
      const res = await fetch(qs ? `/api/products?${qs}` : "/api/products", {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Unable to load catalogue.");
      }
      setProducts(data.products || []);
      setCatalogTotal(data.totalCatalog ?? data.products?.length ?? 0);
      router.refresh();
    } catch (err: any) {
      setLoadError(err?.message || "Unable to load catalogue. Please check your connection and try again.");
    } finally {
      setIsRetrying(false);
    }
  };

  const heroMeta = useMemo(
    () => getCategoryHeroMeta(activeParams.category, catalogTotal),
    [activeParams.category, catalogTotal]
  );

  const activeChips = useMemo(() => {
    const chips: { key: keyof ShopFilterParams; label: string }[] = [];
    if (activeParams.category !== "All") {
      chips.push({
        key: "category",
        label: `Category: ${findCanonicalLabel(CATEGORY_OPTIONS, activeParams.category)}`,
      });
    }
    if (activeParams.subcategory !== "All") {
      chips.push({ key: "subcategory", label: `Type: ${activeParams.subcategory}` });
    }
    if (activeParams.price !== "all") {
      const found = PRICE_RANGES.find((r) => r.id === activeParams.price);
      chips.push({ key: "price", label: `Price: ${found?.label || activeParams.price}` });
    }
    if (activeParams.stone !== "All") {
      chips.push({ key: "stone", label: `Stone: ${activeParams.stone}` });
    }
    if (activeParams.metal !== "All") {
      chips.push({
        key: "metal",
        label: `Metal: ${findCanonicalLabel(METAL_OPTIONS, activeParams.metal)}`,
      });
    }
    if (activeParams.purity !== "All") {
      chips.push({ key: "purity", label: `Purity: ${activeParams.purity}` });
    }
    if (activeParams.shape !== "All") {
      chips.push({
        key: "shape",
        label: `Shape: ${findCanonicalLabel(SHAPE_OPTIONS, activeParams.shape)}`,
      });
    }
    if (activeParams.occasion !== "All") {
      chips.push({
        key: "occasion",
        label: `Occasion: ${findCanonicalLabel(OCCASION_OPTIONS, activeParams.occasion)}`,
      });
    }
    if (activeParams.gender !== "All") {
      chips.push({ key: "gender", label: `Gender: ${activeParams.gender}` });
    }
    if (activeParams.style !== "All") {
      chips.push({ key: "style", label: `Style: ${activeParams.style}` });
    }
    if (activeParams.search) {
      chips.push({ key: "search", label: `Search: "${activeParams.search}"` });
    }
    return chips;
  }, [activeParams]);

  if (isRetrying) {
    return <ShopSkeleton />;
  }

  const canonicalCategory = findCanonicalLabel(CATEGORY_OPTIONS, activeParams.category);

  return (
    <>
    <div className="max-w-content mx-auto px-4 md:px-8 py-6 md:py-10 space-y-6">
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
      <div className="bg-[#F5F0EA] border border-[#DDD8D0] p-6 md:p-10 space-y-3 select-none">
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

      {/* 3. Filter Bar & Sorting Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-3 border-y border-border-subtle">
        <div className="flex items-center gap-3">
          {/* Mobile Filter Button */}
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 border border-border-subtle bg-ivory text-xs uppercase tracking-wider font-semibold text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C09981]"
          >
            <SlidersHorizontal size={14} />
            <span>Filters ({activeChips.length})</span>
          </button>

          <span className="text-xs text-ink-muted">
            Showing <strong>{products.length}</strong> of {catalogTotal} creations
          </span>
        </div>

        {/* Sort selector */}
        <div className="flex items-center gap-2 text-xs">
          <label htmlFor="sort-select" className="text-ink-muted font-medium">
            Sort by:
          </label>
          <select
            id="sort-select"
            value={activeParams.sort}
            onChange={(e) => updateFilter("sort", e.target.value)}
            className="px-3 py-1.5 border border-border-subtle bg-ivory text-ink text-xs focus:outline-none focus:border-ink font-medium"
          >
            <option value="featured">Featured &amp; Recommended</option>
            <option value="bestseller">Customer Bestsellers</option>
            <option value="newest">New Arrivals</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* 4. Active Filter Chips */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-ink-muted font-medium">Active Filters:</span>
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => updateFilter(chip.key, "All")}
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-ivory-warm border border-border-subtle text-xs text-ink rounded-full hover:border-ink transition-colors"
            >
              <span>{chip.label}</span>
              <X size={12} className="text-ink-muted hover:text-ink" />
            </button>
          ))}
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-xs text-[#B93826] hover:underline font-semibold ml-2"
          >
            Clear All
          </button>
        </div>
      )}

      {/* 5. Main Content Grid (Sidebar + Products) */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* DESKTOP FILTER SIDEBAR */}
        <aside className="hidden lg:block lg:col-span-3 space-y-6 bg-ivory-pure border border-border-subtle p-5 sticky top-24 max-h-[85vh] overflow-y-auto">
          <div className="flex items-center justify-between border-b border-border-subtle pb-3">
            <span className="font-serif text-lg text-ink font-medium">Filter By</span>
            {activeChips.length > 0 && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs text-champagne-accessible hover:underline font-medium"
              >
                Reset
              </button>
            )}
          </div>

          <FilterRadioList
            title="Category"
            options={CATEGORY_OPTIONS}
            selected={activeParams.category}
            onSelect={(val) => updateFilter("category", val)}
          />

          <div className="space-y-2 pt-3 border-t border-border-subtle">
            <p className="text-[11px] uppercase tracking-wider font-semibold text-ink">Price Range</p>
            <div className="space-y-1 text-xs">
              {PRICE_RANGES.map((range) => (
                <button
                  key={range.id}
                  type="button"
                  onClick={() => updateFilter("price", range.id)}
                  className={`w-full text-left py-1 flex items-center justify-between transition-colors ${
                    activeParams.price === range.id
                      ? "font-semibold text-champagne-accessible"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  <span>{range.label}</span>
                  {activeParams.price === range.id && <Check size={13} />}
                </button>
              ))}
            </div>
          </div>

          <FilterRadioList
            title="Stone & Gems"
            options={STONE_OPTIONS}
            selected={activeParams.stone}
            onSelect={(val) => updateFilter("stone", val)}
            bordered
          />

          <FilterRadioList
            title="Precious Metal"
            options={METAL_OPTIONS}
            selected={activeParams.metal}
            onSelect={(val) => updateFilter("metal", val)}
            bordered
          />

          <FilterRadioList
            title="Diamond Shape"
            options={SHAPE_OPTIONS}
            selected={activeParams.shape}
            onSelect={(val) => updateFilter("shape", val)}
            bordered
          />

          <FilterRadioList
            title="Occasion"
            options={OCCASION_OPTIONS}
            selected={activeParams.occasion}
            onSelect={(val) => updateFilter("occasion", val)}
            bordered
          />
        </aside>

        {/* PRODUCT CATALOGUE GRID / ERROR / EMPTY STATES */}
        <div className="lg:col-span-9 space-y-6">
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
          ) : products.length === 0 ? (
            <div className="bg-ivory-pure border border-border-subtle p-12 text-center space-y-4">
              <p className="font-serif text-2xl text-ink">No creations match the selected filters</p>
              <p className="text-xs text-ink-muted max-w-sm mx-auto">
                Try clearing one or more filters, or reset to explore all {catalogTotal} fine jewellery creations.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="btn-primary text-xs font-semibold px-6 py-3"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 md:gap-6">
              {products.map((product, index) => (
                <ProductCard key={product.id} product={product} priority={index < 3} />
              ))}
            </div>
          )}
        </div>
      </div>

      </div>

      {/* MOBILE FILTER DRAWER (outside space-y-6 so top:0 has zero margin offset, z-[70] above sticky header) */}
      {mobileFilterOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter jewellery catalogue"
          className="fixed inset-0 z-[70] bg-ink/60 backdrop-blur-sm lg:hidden flex justify-end animate-fadeIn"
          onClick={() => setMobileFilterOpen(false)}
        >
          <div
            className="w-4/5 max-w-xs h-full bg-ivory-pure flex flex-col animate-slideLeft shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-border-subtle flex-shrink-0">
              <span className="font-serif text-xl font-medium text-ink">Filters</span>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Close filters"
                className="p-1.5 text-ink-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C09981] rounded"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              <FilterRadioList
                title="Category"
                options={CATEGORY_OPTIONS}
                selected={activeParams.category}
                onSelect={(val) => {
                  updateFilter("category", val);
                  setMobileFilterOpen(false);
                }}
              />

              <FilterRadioList
                title="Stone & Gems"
                options={STONE_OPTIONS}
                selected={activeParams.stone}
                onSelect={(val) => {
                  updateFilter("stone", val);
                  setMobileFilterOpen(false);
                }}
                bordered
              />

              <FilterRadioList
                title="Precious Metal"
                options={METAL_OPTIONS}
                selected={activeParams.metal}
                onSelect={(val) => {
                  updateFilter("metal", val);
                  setMobileFilterOpen(false);
                }}
                bordered
              />

              <FilterRadioList
                title="Diamond Shape"
                options={SHAPE_OPTIONS}
                selected={activeParams.shape}
                onSelect={(val) => {
                  updateFilter("shape", val);
                  setMobileFilterOpen(false);
                }}
                bordered
              />

              <div className="space-y-2 pt-3 border-t border-border-subtle">
                <p className="text-[11px] uppercase tracking-wider font-semibold text-ink">Price Range</p>
                <div className="space-y-1 text-xs">
                  {PRICE_RANGES.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => {
                        updateFilter("price", r.id);
                        setMobileFilterOpen(false);
                      }}
                      className={`w-full text-left py-1 flex items-center justify-between ${
                        activeParams.price === r.id
                          ? "font-semibold text-champagne-accessible"
                          : "text-ink-muted hover:text-ink"
                      }`}
                    >
                      <span>{r.label}</span>
                      {activeParams.price === r.id && <Check size={13} />}
                    </button>
                  ))}
                </div>
              </div>

              <FilterRadioList
                title="Occasion"
                options={OCCASION_OPTIONS}
                selected={activeParams.occasion}
                onSelect={(val) => {
                  updateFilter("occasion", val);
                  setMobileFilterOpen(false);
                }}
                bordered
              />
            </div>

            <div className="p-5 border-t border-border-subtle space-y-2 bg-ivory-pure flex-shrink-0">
              <button
                type="button"
                onClick={() => {
                  clearAllFilters();
                  setMobileFilterOpen(false);
                }}
                className="w-full py-2.5 text-xs text-[#B93826] font-semibold border border-[#B93826]"
              >
                Clear All
              </button>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="btn-primary w-full py-2.5 text-xs font-semibold text-center"
              >
                Show {products.length} Results
              </button>
            </div>
          </div>
        </div>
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
