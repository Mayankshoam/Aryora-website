"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ShieldCheck, Sparkles, Compass } from "lucide-react";
import { getSiteConfig } from "@/lib/data";
import CircularCarousel, { CircularCarouselItem } from "@/components/CircularCarousel";

const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  "Bridal Rings": "Heirloom-grade bridal solitaires and wedding bands crafted for lifelong promises.",
  "Rings": "Architectural solitaire and everyday stacking rings in BIS-hallmarked gold & 925 silver.",
  "Earrings": "Sculpted studs, drops, and diamond huggies designed to frame every movement in light.",
  "Bracelets": "Fluid tennis bracelets and refined wrist cuffs with seamless clasp engineering.",
  "Necklaces": "Statement chokers and delicate layered chains set with IGI-certified brilliance.",
  "Pendants": "Timeless solitaire pendants suspended on fine chains for effortless daily elegance.",
  "Solitaires": "Precision-cut Type IIa lab-grown solitaires from 1ct to 3ct with verifiable IGI dossiers.",
  "Mangalsutras": "Contemporary Awadhi-inspired mangalsutras blending sacred tradition with modern minimalism.",
  "Bangles": "Artisanal hallmarked bangles finished with mirror-bright diamond accents.",
};

export default function CategorySection() {
  const router = useRouter();
  const siteConfig = getSiteConfig();
  const tiles = siteConfig.categoryTiles;

  const [activeIndex, setActiveIndex] = useState(0);
  const [cardWidth, setCardWidth] = useState(300);

  useEffect(() => {
    const updateSize = () => {
      const w = window.innerWidth;
      if (w < 640) {
        setCardWidth(Math.max(175, Math.min(210, Math.round(w * 0.48))));
      } else if (w < 1024) {
        setCardWidth(250);
      } else if (w < 1280) {
        setCardWidth(295);
      } else {
        setCardWidth(335);
      }
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  const carouselItems: CircularCarouselItem[] = tiles.map((tile) => ({
    src: tile.image,
    alt: tile.name,
    title: tile.name,
    subtitle: "Shop Collection",
    href: tile.href,
  }));

  const activeTile = tiles[activeIndex] || tiles[0];
  const activeDesc =
    (activeTile && CATEGORY_DESCRIPTIONS[activeTile.name]) ||
    "Handcrafted fine jewellery with IGI certification and BIS hallmark assurance.";

  const handleItemClick = (item: CircularCarouselItem, index: number) => {
    if (index === activeIndex && item.href) {
      router.push(item.href);
    }
  };

  return (
    <section className="max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-14 space-y-6">
      {/* 1. Header */}
      <div className="text-center space-y-1.5">
        <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-[#1A1A1A] uppercase tracking-[0.14em] font-light">
          Shop By Category
        </h2>
        <p className="text-xs sm:text-sm text-[#4A4A4A] font-light tracking-wide">
          Choose what speaks to you · Drag, spin or click to explore
        </p>
      </div>

      {/* 2. Responsive Layout: Flanking Useful Panels on Laptop + Large 3D Ring */}
      <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-4 lg:gap-6">
        {/* Left Useful Rail (Laptop & Desktop): Quick Category Directory */}
        <aside className="hidden lg:flex lg:col-span-2 flex-col gap-1.5 bg-[#F5F0EA]/70 border border-[#DDD8D0] rounded-2xl p-4">
          <div className="flex items-center gap-1.5 pb-2 mb-1 border-b border-[#DDD8D0]">
            <Compass size={13} className="text-[#8E5B42]" />
            <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#1A1A1A]">
              Categories
            </span>
          </div>
          {tiles.map((tile, idx) => {
            const isActive = idx === activeIndex;
            return (
              <Link
                key={tile.name}
                href={tile.href}
                className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-all ${
                  isActive
                    ? "bg-[#0E382B] text-white font-medium shadow-xs"
                    : "text-[#4A4A4A] hover:bg-white hover:text-[#1A1A1A]"
                }`}
              >
                <span className="truncate">{tile.name}</span>
                <span className={`text-[10px] font-mono ${isActive ? "text-[#C5A880]" : "text-[#9A9A9A]"}`}>
                  {String(idx + 1).padStart(2, "0")}
                </span>
              </Link>
            );
          })}
        </aside>

        {/* Center: Large 3D Circular Carousel */}
        <div className="lg:col-span-8 relative w-full h-[360px] sm:h-[440px] md:h-[500px] lg:h-[560px] xl:h-[600px] ayor-circular-categories">
          <CircularCarousel
            items={carouselItems}
            preset="cylinder"
            intro="rise"
            cardWidth={cardWidth}
            aspectRatio={1}
            gap={32}
            curve={0.92}
            tilt={-6}
            autoplay="drift"
            speed={11}
            momentum={0.75}
            snap={true}
            pauseOnHover={true}
            focusOnClick={true}
            parallax={0.35}
            stretch={0.45}
            depthFade={0.38}
            fadeColor="#FDFBF9"
            innerShade={0.2}
            cornerRadius={18}
            captions={true}
            onChange={setActiveIndex}
            onItemClick={handleItemClick}
            className="text-[#1A1A1A]"
          />
        </div>

        {/* Right Useful Rail (Laptop & Desktop): Active Category Spotlight */}
        {activeTile && (
          <aside className="hidden lg:flex lg:col-span-2 flex-col justify-between gap-4 bg-white border border-[#DDD8D0] rounded-2xl p-5 shadow-xs">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] font-semibold text-[#8E5B42]">
                <Sparkles size={12} />
                <span>In Spotlight</span>
              </div>
              <h3 className="font-serif text-2xl text-[#1A1A1A] leading-snug">
                {activeTile.name}
              </h3>
              <p className="text-xs text-[#4A4A4A] leading-relaxed font-light">
                {activeDesc}
              </p>
            </div>

            <div className="space-y-3 pt-3 border-t border-[#EFEBE4]">
              <div className="flex items-center gap-1.5 text-[11px] text-[#0E382B] font-medium">
                <ShieldCheck size={14} className="text-[#108474] flex-shrink-0" />
                <span>IGI Certified · BIS Hallmarked</span>
              </div>
              <Link
                href={activeTile.href}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0E382B] hover:bg-[#144636] text-white text-[11px] uppercase tracking-[0.16em] font-medium transition-colors"
              >
                <span>Shop {activeTile.name}</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          </aside>
        )}
      </div>

      {/* 3. Mobile & Tablet Quick-Action CTA */}
      {activeTile && (
        <div className="flex lg:hidden justify-center pt-1">
          <Link
            href={activeTile.href}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-[#1A1A1A]/20 bg-[#F5F0EA] hover:bg-[#1A1A1A] text-[#1A1A1A] hover:text-[#FDFBF9] text-[11px] uppercase tracking-[0.2em] font-medium transition-all duration-300 shadow-xs"
          >
            <span>Explore {activeTile.name}</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      )}
    </section>
  );
}
