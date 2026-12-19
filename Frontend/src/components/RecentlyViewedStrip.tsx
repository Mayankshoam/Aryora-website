"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Clock } from "lucide-react";
import { Product, formatPriceINR } from "@/lib/data";
import { useAryoraStore } from "@/lib/store";
import { getEffectivePrice } from "@/lib/shopFilter";

export default function RecentlyViewedStrip({
  allProducts,
  onNavigate,
}: {
  allProducts: Product[];
  onNavigate?: () => void;
}) {
  const { recentlyViewed } = useAryoraStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || recentlyViewed.length === 0) return null;

  const items = recentlyViewed
    .map((slug) => allProducts.find((p) => p.slug === slug))
    .filter((p): p is Product => Boolean(p))
    .slice(0, 6);

  if (items.length === 0) return null;

  return (
    <section
      aria-label="Recently viewed creations"
      className="pt-8 border-t border-[#DDD8D0] space-y-4"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock size={16} className="text-[#8E5B42]" />
          <h2 className="font-serif text-xl sm:text-2xl text-[#111111] font-normal">
            Recently Viewed Creations
          </h2>
        </div>
        <span className="text-[11px] text-[#666666]">{items.length} saved in session</span>
      </div>

      <div className="flex gap-3.5 overflow-x-auto pb-2 scrollbar-none">
        {items.map((product) => (
          <Link
            key={product.slug}
            href={`/product/${product.slug}`}
            onClick={() => onNavigate?.()}
            className="w-40 sm:w-44 flex-shrink-0 group bg-white border border-[#E5E0D8] hover:border-[#C09981] rounded-xl overflow-hidden transition-all"
          >
            <div className="relative aspect-square w-full bg-[#FAF7F2]">
              <Image
                src={product.images?.[0] || "/products/ring-01-a.jpg"}
                alt={product.name}
                fill
                sizes="176px"
                className="object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div className="p-2.5 space-y-1">
              <p className="font-serif text-xs text-[#111111] line-clamp-1 group-hover:text-[#8E5B42]">
                {product.name}
              </p>
              <p className="text-[11px] font-semibold text-[#0E382B]">
                From {formatPriceINR(getEffectivePrice(product))}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
