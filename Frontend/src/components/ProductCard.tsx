"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Heart,
  Sparkles,
  ShoppingBag,
  Eye,
  GitCompareArrows,
  Truck,
  Images,
  Check,
} from "lucide-react";
import { Product, formatPriceINR } from "@/lib/data";
import { useAryoraStore } from "@/lib/store";
import {
  calculateDynamicPrice,
  DEFAULT_METAL_RATES,
  getDailyMetalRates,
  isAntiTarnishProduct,
} from "@/lib/metalRates";
import { getActiveCustomer, toggleCustomerWishlist } from "@/lib/customerStore";
import {
  buildCustomizeUrl,
  getProductAvailability,
  getProductBadge,
  isCustomizableRing,
} from "@/lib/shopFilter";
import { SILVER_PURITY_LABEL } from "@/config/policies";
import { EMI_CONFIG, calculateMonthlyEmi } from "@/config/commerce";
import { trackEvent } from "@/lib/analytics/events";

interface ProductCardProps {
  product: Product;
  priority?: boolean;
  onQuickView?: (product: Product) => void;
  onNavigate?: () => void;
  onCompareLimit?: () => void;
}

const METAL_SWATCH_COLORS: Record<string, { bg: string; label: string }> = {
  "Yellow Gold": { bg: "#D4AF37", label: "Yellow Gold" },
  "Rose Gold": { bg: "#C98A7D", label: "Rose Gold" },
  "White Gold": { bg: "#D9D9D9", label: "White Gold" },
  "925 Sterling Silver": { bg: "#E6E8EA", label: SILVER_PURITY_LABEL },
  Silver: { bg: "#E6E8EA", label: SILVER_PURITY_LABEL },
};

export default function ProductCard({
  product,
  priority = false,
  onQuickView,
  onNavigate,
  onCompareLimit,
}: ProductCardProps) {
  const isAntiTarnish = isAntiTarnishProduct(product);
  const isSilver =
    !isAntiTarnish &&
    ((product.metal || "").toLowerCase().includes("silver") ||
      (product.purity || "").toLowerCase().includes("silver") ||
      (product.purity || "").includes("925"));

  const [selectedMetal, setSelectedMetal] = useState<string>(
    isAntiTarnish
      ? "Anti-Tarnish PVD"
      : isSilver
      ? SILVER_PURITY_LABEL
      : product.metal || "Yellow Gold"
  );
  const [isHovered, setIsHovered] = useState(false);
  const [tapShowSecond, setTapShowSecond] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [dynamicPrice, setDynamicPrice] = useState<number>(() =>
    isAntiTarnish
      ? product.price
      : calculateDynamicPrice(product, DEFAULT_METAL_RATES).finalPrice
  );

  const {
    toggleWishlist,
    isInWishlist,
    addToCart,
    toggleCompare,
    isInCompare,
  } = useAryoraStore();

  const wishlisted = mounted ? isInWishlist(product.slug) : false;
  const inCompare = mounted ? isInCompare(product.slug) : false;

  useEffect(() => {
    setMounted(true);
    if (isAntiTarnish) {
      setDynamicPrice(product.price);
      return;
    }

    const rates = getDailyMetalRates();
    const calculated = calculateDynamicPrice(product, rates);
    setDynamicPrice(calculated.finalPrice);

    const handleRatesUpdate = () => {
      const updatedRates = getDailyMetalRates();
      const updatedPrice = calculateDynamicPrice(product, updatedRates);
      setDynamicPrice(updatedPrice.finalPrice);
    };

    window.addEventListener("ayor_metal_rates_updated", handleRatesUpdate);
    return () => window.removeEventListener("ayor_metal_rates_updated", handleRatesUpdate);
  }, [product, isAntiTarnish]);

  const [imgSrcError, setImgSrcError] = useState(false);
  const rawPrimary = product.images?.[0] || "/products/ring-01-a.jpg";
  const primaryImage = imgSrcError ? "/site/cat-rings.jpg" : rawPrimary;
  const secondImage = imgSrcError ? primaryImage : product.images?.[1] || primaryImage;
  const hasSecondImage = secondImage !== primaryImage;
  const showSecond = hasSecondImage && (isHovered || tapShowSecond);

  const availability = getProductAvailability(product);
  const badge = getProductBadge(product);
  const customizable = isCustomizableRing(product);
  const displayName = product.name
    ? product.name.replace(/\bPRAO\b/gi, "AYOR")
    : "AYOR Jewellery";

  const shortMetalTag = isAntiTarnish
    ? "Anti-Tarnish PVD"
    : (product.metal || "").toLowerCase().includes("silver")
    ? SILVER_PURITY_LABEL
    : product.purity
    ? `${product.purity} Gold`
    : product.metal;

  const emiEligible = dynamicPrice >= EMI_CONFIG.minEligibleAmountINR;
  const monthlyEmi = emiEligible
    ? calculateMonthlyEmi(dynamicPrice, EMI_CONFIG.defaultTenureMonths).monthlyEmi
    : 0;

  return (
    <article
      className="group relative min-w-0 flex flex-col bg-white rounded-2xl border border-[#E5E0D8] hover:border-[#C5A880] hover:shadow-lg transition-all duration-200 ease-out overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 1. Image Container with Desktop Hover + Mobile Tap 2nd Image Toggle */}
      <div className="relative aspect-square w-full bg-[#FAF7F2] overflow-hidden">
        <Link
          href={`/product/${product.slug}`}
          onClick={() => {
            trackEvent("select_item", {
              item_id: product.slug,
              item_name: displayName,
              item_category: product.category,
              price: dynamicPrice,
            });
            onNavigate?.();
          }}
          className="block w-full h-full relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C09981]"
        >
          <Image
            src={primaryImage}
            alt={displayName}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            priority={priority}
            onError={() => setImgSrcError(true)}
            className={`object-cover transition-opacity duration-200 ${
              showSecond ? "opacity-0" : "opacity-100"
            }`}
          />
          {hasSecondImage && (
            <Image
              src={secondImage}
              alt={`${displayName} alternate view`}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className={`object-cover transition-opacity duration-200 absolute inset-0 ${
                showSecond ? "opacity-100" : "opacity-0"
              }`}
            />
          )}
        </Link>

        {/* Top-left Status Badge ("Made to order", "Sold out", "New", "Bestseller") */}
        {badge && (
          <div className="absolute top-2.5 left-2.5 pointer-events-none z-10">
            <span
              className={`backdrop-blur-md text-[9px] uppercase tracking-widest font-semibold px-2.5 py-1 rounded-full shadow-2xs border border-white/20 ${
                badge.tone === "sold-out"
                  ? "bg-[#7A2020]/90 text-white"
                  : badge.tone === "made-to-order"
                  ? "bg-[#0E382B]/90 text-[#FAF7F2]"
                  : badge.tone === "bestseller"
                  ? "bg-[#111111]/85 text-[#FAF7F2]"
                  : "bg-[#8E5B42]/90 text-white"
              }`}
            >
              {badge.label}
            </span>
          </div>
        )}

        {/* Top-right Action Icons: Wishlist + Quick View */}
        <div className="absolute top-2.5 right-2.5 z-10 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              const nextLiked = !wishlisted;
              toggleWishlist(product.slug);
              if (nextLiked) {
                trackEvent("add_to_wishlist", {
                  item_id: product.slug,
                  item_name: displayName,
                  item_category: product.category,
                  price: dynamicPrice,
                });
              }
              const customer = getActiveCustomer();
              if (customer) {
                toggleCustomerWishlist(customer.customerId, product.slug);
              }
              if (typeof window !== "undefined") {
                fetch("/api/analytics/insights", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    eventType: nextLiked ? "product_like" : "product_unlike",
                    productSlug: product.slug,
                    productName: product.name,
                    category: product.category,
                  }),
                }).catch(() => null);
              }
            }}
            aria-label={
              wishlisted
                ? `Remove ${displayName} from wishlist`
                : `Add ${displayName} to wishlist`
            }
            className={`p-2 rounded-full backdrop-blur-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C09981] ${
              wishlisted
                ? "bg-[#C09981] text-white shadow-sm"
                : "bg-white/90 text-[#4A4A4A] hover:text-[#111111] hover:bg-white shadow-2xs"
            }`}
          >
            <Heart size={14} fill={wishlisted ? "currentColor" : "none"} strokeWidth={1.6} />
          </button>

          {onQuickView && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onQuickView(product);
              }}
              aria-label={`Quick view ${displayName}`}
              title="Quick View"
              className="p-2 rounded-full bg-white/90 text-[#4A4A4A] hover:text-[#111111] hover:bg-white backdrop-blur-md shadow-2xs transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C09981]"
            >
              <Eye size={14} strokeWidth={1.6} />
            </button>
          )}
        </div>

        {/* Mobile / Tap-friendly 2nd image toggle */}
        {hasSecondImage && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setTapShowSecond((prev) => !prev);
            }}
            aria-label={`Toggle alternate photo for ${displayName}`}
            aria-pressed={tapShowSecond}
            className="absolute bottom-2.5 left-2.5 z-20 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-white/90 text-[#353535] hover:bg-white text-[9px] font-semibold shadow-2xs backdrop-blur-md touch-manipulation lg:opacity-0 lg:group-hover:opacity-100 transition-opacity focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C09981]"
          >
            <Images size={11} />
            <span>{showSecond ? "2/2" : "1/2"}</span>
          </button>
        )}

        {/* Quick Add Pill on Desktop Hover */}
        {availability.status !== "sold-out" && (
          <div
            className={`hidden sm:block absolute bottom-2.5 right-2.5 z-10 transition-all duration-200 ${
              isHovered
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-1 pointer-events-none"
            }`}
          >
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                addToCart(product, 1, product.sizes?.[0] || "One Size", selectedMetal);
              }}
              className="px-3 py-1.5 rounded-full bg-[#0E382B] hover:bg-[#144636] text-white text-[10px] uppercase tracking-wider font-semibold flex items-center gap-1 shadow-md transition-colors cursor-pointer"
            >
              <ShoppingBag size={12} />
              <span>Quick Add</span>
            </button>
          </div>
        )}
      </div>

      {/* 2. Product Details */}
      <div className="p-3.5 sm:p-4 flex flex-col flex-1 justify-between space-y-2.5 select-none">
        <div className="space-y-1.5">
          {/* Metal Swatches + Metal & Carat Tags */}
          <div className="flex items-center justify-between gap-1.5 flex-wrap">
            {isAntiTarnish ? (
              <span className="text-[9px] font-semibold text-[#0E382B] bg-[#EAF3DE] px-2 py-0.5 rounded-full">
                Waterproof
              </span>
            ) : isSilver ? (
              <div className="flex items-center space-x-1.5">
                <span
                  title={SILVER_PURITY_LABEL}
                  className="w-3 h-3 rounded-full ring-2 ring-ink ring-offset-1 inline-block"
                  style={{ backgroundColor: "#E6E8EA" }}
                  aria-label={SILVER_PURITY_LABEL}
                />
                <span className="text-[9px] font-semibold text-[#2E2E2E]">925 Silver</span>
              </div>
            ) : (
              <div className="flex items-center space-x-1">
                {["Yellow Gold", "Rose Gold", "White Gold"].map((metal) => {
                  const meta = METAL_SWATCH_COLORS[metal] || { bg: "#D4AF37", label: metal };
                  const isSelected = selectedMetal === metal;
                  return (
                    <button
                      key={metal}
                      type="button"
                      onClick={() => setSelectedMetal(metal)}
                      title={meta.label}
                      aria-label={`Select ${meta.label}`}
                      className={`w-3 h-3 rounded-full transition-transform ${
                        isSelected
                          ? "ring-2 ring-ink ring-offset-1 scale-110"
                          : "opacity-80 hover:opacity-100"
                      }`}
                      style={{ backgroundColor: meta.bg }}
                    />
                  );
                })}
              </div>
            )}

            <div className="flex items-center gap-1 flex-wrap">
              <span className="text-[9px] uppercase tracking-wider font-semibold text-[#4A4A4A] bg-[#FAF7F2] border border-[#E5E0D8] px-1.5 py-0.5 rounded">
                {shortMetalTag}
              </span>
              {product.carat > 0 && (
                <span className="text-[9px] font-semibold text-[#8E5B42] bg-[#F9F4F0] border border-[#E7D8CD] px-1.5 py-0.5 rounded">
                  {product.carat} ct
                </span>
              )}
            </div>
          </div>

          {/* Product Name (2 lines for clean scannability) */}
          <h3 className="font-serif text-sm sm:text-[15px] text-[#1A1A1A] leading-snug line-clamp-2 min-h-[2.4rem] group-hover:text-[#8E5B42] transition-colors">
            <Link href={`/product/${product.slug}`} onClick={() => onNavigate?.()}>
              {displayName}
            </Link>
          </h3>

          {/* Estimated Delivery Time */}
          <p className="text-[10px] text-[#0E382B] flex items-center gap-1 font-medium">
            <Truck size={11} className="flex-shrink-0" aria-hidden="true" />
            <span className="truncate">{availability.deliveryEstimate}</span>
          </p>
        </div>

        {/* Pricing + Customize + Compare Row */}
        <div className="pt-2 border-t border-[#F0EBE1] space-y-2">
          <div className="space-y-0.5">
            <div className="flex items-baseline justify-between gap-1 flex-wrap">
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="font-serif text-sm sm:text-base font-semibold text-[#111111]">
                  From {formatPriceINR(dynamicPrice)}
                </span>
                {product.mrp && product.mrp > dynamicPrice ? (
                  <span className="line-through text-[10px] text-[#888888]">
                    {formatPriceINR(product.mrp)}
                  </span>
                ) : null}
              </div>
            </div>
            {emiEligible && monthlyEmi > 0 ? (
              <p className="text-[10px] font-medium text-[#0E382B]">
                From {formatPriceINR(monthlyEmi)}/month{" "}
                <span className="font-normal text-[#666666]">(EMI)</span>
              </p>
            ) : null}
          </div>

          <div className="flex items-center justify-between gap-1.5">
            {customizable ? (
              <Link
                href={buildCustomizeUrl(product)}
                onClick={() => onNavigate?.()}
                className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg border border-[#C09981] bg-[#FAF7F2] hover:bg-[#0E382B] hover:border-[#0E382B] hover:text-white text-[#8E5B42] text-[10px] font-semibold transition-colors truncate"
              >
                <Sparkles size={11} className="flex-shrink-0" />
                <span className="truncate">Customize this ring</span>
              </Link>
            ) : availability.status !== "sold-out" ? (
              <button
                type="button"
                onClick={() =>
                  addToCart(product, 1, product.sizes?.[0] || "One Size", selectedMetal)
                }
                className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg border border-[#DDD8D0] bg-[#FAF7F2] hover:bg-[#0E382B] hover:border-[#0E382B] hover:text-white text-[#111111] text-[10px] font-semibold transition-colors cursor-pointer"
              >
                <ShoppingBag size={11} className="flex-shrink-0" />
                <span>Add to Bag</span>
              </button>
            ) : (
              <Link
                href={`/product/${product.slug}`}
                onClick={() => onNavigate?.()}
                className="flex-1 inline-flex items-center justify-center py-1.5 px-2 rounded-lg border border-[#DDD8D0] text-[#555555] text-[10px] font-semibold"
              >
                View Details
              </Link>
            )}

            <button
              type="button"
              onClick={() => {
                const res = toggleCompare(product.slug);
                if (res.limitReached) {
                  onCompareLimit?.();
                }
              }}
              aria-pressed={inCompare}
              aria-label={inCompare ? `Remove ${displayName} from compare` : `Compare ${displayName}`}
              className={`px-2 py-1.5 rounded-lg border text-[10px] font-semibold inline-flex items-center gap-1 transition-colors flex-shrink-0 cursor-pointer ${
                inCompare
                  ? "bg-[#0E382B] border-[#0E382B] text-white"
                  : "bg-white border-[#DDD8D0] text-[#555555] hover:border-[#111111] hover:text-[#111111]"
              }`}
            >
              {inCompare ? <Check size={11} /> : <GitCompareArrows size={11} />}
              <span className="hidden sm:inline">{inCompare ? "Added" : "Compare"}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
