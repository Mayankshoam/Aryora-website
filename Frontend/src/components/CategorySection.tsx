"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ChevronLeft, ChevronRight, ShieldCheck, Sparkles, Compass } from "lucide-react";
import { getSiteConfig } from "@/lib/data";

const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  "Bridal Rings": "Heirloom-grade bridal solitaires and wedding bands crafted for lifelong promises.",
  "Rings": "Architectural solitaire and everyday stacking rings in BIS-hallmarked 18K gold & 925 Sterling Silver.",
  "Earrings": "Sculpted studs, drops, and diamond huggies designed to frame every movement in light.",
  "Bracelets": "Fluid tennis bracelets and refined wrist cuffs with seamless clasp engineering.",
  "Necklaces": "Statement chokers and delicate layered chains set with IGI-certified brilliance.",
  "Pendants": "Timeless solitaire pendants suspended on fine chains for effortless daily elegance.",
  "Solitaires": "Precision-cut Type IIa lab-grown solitaires from 1ct to 3ct with verifiable IGI dossiers.",
  "Mangalsutras": "Contemporary Awadhi-inspired mangalsutras blending sacred tradition with modern minimalism.",
  "Bangles": "Artisanal hallmarked bangles finished with mirror-bright diamond accents.",
};

export default function CategorySection() {
  const siteConfig = getSiteConfig();
  const tiles = siteConfig.categoryTiles;

  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);

  const activeTile = tiles[activeIndex] || tiles[0];
  const activeDesc =
    (activeTile && CATEGORY_DESCRIPTIONS[activeTile.name]) ||
    "Handcrafted fine jewellery with IGI certification and BIS hallmark assurance.";

  const scrollToTile = (index: number) => {
    const safeIdx = ((index % tiles.length) + tiles.length) % tiles.length;
    setActiveIndex(safeIdx);
    const el = trackRef.current?.querySelector<HTMLElement>(`[data-cat-idx="${safeIdx}"]`);
    if (el && trackRef.current) {
      const targetLeft = el.offsetLeft - trackRef.current.clientWidth / 2 + el.clientWidth / 2;
      trackRef.current.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      scrollToTile(activeIndex + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      scrollToTile(activeIndex - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      scrollToTile(0);
    } else if (e.key === "End") {
      e.preventDefault();
      scrollToTile(tiles.length - 1);
    }
  };

  return (
    <section
      aria-labelledby="category-carousel-heading"
      className="max-w-content mx-auto px-4 md:px-8 py-6 md:py-10 space-y-6"
    >
      {/* 1. Header + Visible View All Link + Keyboard/Button Controls */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#EFEBE4] pb-4">
        <div className="space-y-1">
          <p className="text-[10px] uppercase tracking-[0.22em] font-semibold text-[#8E5B42]">
            Curated Departments
          </p>
          <h2
            id="category-carousel-heading"
            className="font-serif text-2xl sm:text-3xl md:text-4xl text-[#1A1A1A] font-light tracking-[-0.01em]"
          >
            Shop By Category
          </h2>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollToTile(activeIndex - 1)}
              aria-label="Previous jewellery category"
              className="w-9 h-9 rounded-full border border-[#DDD8D0] bg-white hover:border-[#0E382B] text-[#111111] flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C09981]"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() => scrollToTile(activeIndex + 1)}
              aria-label="Next jewellery category"
              className="w-9 h-9 rounded-full border border-[#DDD8D0] bg-white hover:border-[#0E382B] text-[#111111] flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C09981]"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] font-semibold text-[#0E382B] hover:text-[#8E5B42] transition-colors"
          >
            <span>View All</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      {/* 2. Responsive Showcase: Quick Category Directory + Swipe/Keyboard Carousel + Active Spotlight */}
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-5">
        {/* Desktop Quick Index */}
        <aside className="hidden lg:flex lg:col-span-3 flex-col justify-between gap-2 bg-[#F5F0EA]/70 border border-[#DDD8D0] rounded-2xl p-4">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 pb-2 mb-1 border-b border-[#DDD8D0]">
              <Compass size={13} className="text-[#8E5B42]" />
              <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#1A1A1A]">
                All Categories ({tiles.length})
              </span>
            </div>
            <div className="grid grid-cols-1 gap-1">
              {tiles.map((tile, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={tile.name}
                    type="button"
                    onClick={() => scrollToTile(idx)}
                    className={`w-full text-left flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[#0E382B] text-white font-medium shadow-xs"
                        : "text-[#4A4A4A] hover:bg-white hover:text-[#1A1A1A]"
                    }`}
                  >
                    <span className="truncate">{tile.name}</span>
                    <span className={`text-[10px] font-mono ${isActive ? "text-[#C5A880]" : "text-[#9A9A9A]"}`}>
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {activeTile && (
            <div className="pt-3 border-t border-[#DDD8D0] space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] text-[#0E382B] font-medium">
                <ShieldCheck size={14} className="text-[#108474] flex-shrink-0" />
                <span>IGI Certified · BIS Hallmarked</span>
              </div>
              <p className="text-[11px] text-[#4A4A4A] leading-relaxed">{activeDesc}</p>
            </div>
          )}
        </aside>

        {/* Interactive Horizontal Swipe & Keyboard Carousel (9 unique images, zero duplicates, lazy off-screen) */}
        <div className="lg:col-span-9 min-w-0 flex flex-col justify-between space-y-4">
          <div
            ref={trackRef}
            role="region"
            aria-roledescription="carousel"
            aria-label="Jewellery categories showcase"
            tabIndex={0}
            onKeyDown={handleKeyDown}
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const diff = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
              touchStartX.current = null;
              if (diff < -40) scrollToTile(activeIndex + 1);
              else if (diff > 40) scrollToTile(activeIndex - 1);
            }}
            className="flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C09981] rounded-xl"
            style={{ scrollbarWidth: "none" }}
          >
            {tiles.map((tile, idx) => {
              const isActive = idx === activeIndex;
              return (
                <Link
                  key={tile.name}
                  href={tile.href}
                  data-cat-idx={idx}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onFocus={() => setActiveIndex(idx)}
                  className={`group snap-start flex-shrink-0 w-[170px] sm:w-[215px] md:w-[235px] bg-white border rounded-2xl overflow-hidden transition-all duration-200 flex flex-col ${
                    isActive
                      ? "border-[#0E382B] ring-1 ring-[#0E382B]/40 shadow-md"
                      : "border-[#DDD8D0] hover:border-[#C09981] hover:shadow-sm"
                  }`}
                >
                  <div className="relative aspect-square w-full bg-[#FAF7F2] overflow-hidden">
                    <Image
                      src={tile.image}
                      alt={`${tile.name} — ${tile.count || "Ayor Fine Jewellery"}`}
                      fill
                      sizes="(max-width: 640px) 170px, (max-width: 1024px) 215px, 235px"
                      loading={idx > 3 ? "lazy" : "eager"}
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-3.5 space-y-1 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-serif text-base font-medium text-[#111111] group-hover:text-[#0E382B] transition-colors truncate">
                        {tile.name}
                      </h3>
                      <p className="text-[11px] text-[#666666] truncate">{tile.count}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8E5B42] pt-1">
                      <span>Explore</span>
                      <ArrowRight size={11} className="group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Active Category Quick Summary + Spotlight CTA */}
          {activeTile && (
            <div className="bg-[#FAF7F2] border border-[#DDD8D0] rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <Sparkles size={14} className="text-[#8E5B42] flex-shrink-0" />
                <p className="text-xs text-[#353535] truncate">
                  <strong className="text-[#111111]">{activeTile.name}:</strong> {activeDesc}
                </p>
              </div>
              <Link
                href={activeTile.href}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E382B] hover:text-[#8E5B42] flex-shrink-0"
              >
                <span>Shop {activeTile.name}</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
