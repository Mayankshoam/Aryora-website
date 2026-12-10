"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { getSiteConfig } from "@/lib/data";
import CircularCarousel, { CircularCarouselItem } from "@/components/CircularCarousel";

export default function CategorySection() {
  const router = useRouter();
  const siteConfig = getSiteConfig();
  const tiles = siteConfig.categoryTiles;

  const [activeIndex, setActiveIndex] = useState(0);
  const [cardWidth, setCardWidth] = useState(250);

  useEffect(() => {
    const updateSize = () => {
      setCardWidth(window.innerWidth < 640 ? 185 : window.innerWidth < 1024 ? 225 : 255);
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

  const handleItemClick = (item: CircularCarouselItem, index: number) => {
    if (index === activeIndex && item.href) {
      router.push(item.href);
    }
  };

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-8 py-8 md:py-14 space-y-4 md:space-y-6">
      {/* 1. Header */}
      <div className="text-center space-y-1.5">
        <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl text-[#1A1A1A] uppercase tracking-[0.14em] font-light">
          Shop By Category
        </h2>
        <p className="text-xs sm:text-sm text-[#4A4A4A] font-light tracking-wide">
          Choose what speaks to you · Drag or click to explore
        </p>
      </div>

      {/* 2. 3D Circular Carousel (React Bits) */}
      <div className="relative w-full h-[380px] sm:h-[440px] md:h-[500px] ayor-circular-categories">
        <CircularCarousel
          items={carouselItems}
          preset="cylinder"
          intro="rise"
          cardWidth={cardWidth}
          aspectRatio={1}
          gap={28}
          curve={0.9}
          tilt={-6}
          autoplay="drift"
          speed={11}
          momentum={0.75}
          snap={true}
          pauseOnHover={true}
          focusOnClick={true}
          parallax={0.35}
          stretch={0.45}
          depthFade={0.42}
          fadeColor="#FDFBF9"
          innerShade={0.22}
          cornerRadius={18}
          captions={true}
          onChange={setActiveIndex}
          onItemClick={handleItemClick}
          className="text-[#1A1A1A]"
        />
      </div>

      {/* 3. Active Category Quick-Action CTA */}
      {activeTile && (
        <div className="flex justify-center pt-1">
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
