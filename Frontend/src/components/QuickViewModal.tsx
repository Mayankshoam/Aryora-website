"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  X,
  Heart,
  ShoppingBag,
  Sparkles,
  MessageCircle,
  Truck,
  ShieldCheck,
  Award,
  ArrowRight,
} from "lucide-react";
import { Product, formatPriceINR } from "@/lib/data";
import { useAryoraStore } from "@/lib/store";
import { POLICY_CONFIG } from "@/config/policies";
import { getAbsoluteUrl, getWhatsAppUrl } from "@/lib/config/site";
import {
  buildCustomizeUrl,
  getEffectivePrice,
  getProductAvailability,
  getProductBadge,
  isCustomizableRing,
} from "@/lib/shopFilter";
import { getActiveCustomer, toggleCustomerWishlist } from "@/lib/customerStore";

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
  onSaveScroll?: () => void;
}

export default function QuickViewModal({
  product,
  onClose,
  onSaveScroll,
}: QuickViewModalProps) {
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const { addToCart, toggleWishlist, isInWishlist, addRecentlyViewed } = useAryoraStore();

  useEffect(() => {
    if (!product) return;
    setActiveImgIdx(0);
    setSelectedSize(product.sizes?.[0] || "One Size");
    addRecentlyViewed(product.slug);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    setTimeout(() => closeBtnRef.current?.focus(), 20);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [product, onClose, addRecentlyViewed]);

  if (!product) return null;

  const images =
    product.images && product.images.length > 0
      ? product.images
      : ["/products/ring-01-a.jpg"];
  const activeImg = images[activeImgIdx] || images[0];
  const price = getEffectivePrice(product);
  const avail = getProductAvailability(product);
  const badge = getProductBadge(product);
  const wishlisted = isInWishlist(product.slug);
  const customizable = isCustomizableRing(product);
  const productUrl = getAbsoluteUrl(`/product/${product.slug}`);

  const whatsappUrl = getWhatsAppUrl(
    `Hello AYOR team, I'm interested in ${product.name} (${formatPriceINR(price)}, SKU: ${product.sku || product.id}). Link: ${productUrl}`
  );

  const handleToggleWishlist = () => {
    const nextLiked = !wishlisted;
    toggleWishlist(product.slug);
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
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
      className="fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-6 bg-ink/60 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-ivory-pure border border-[#DDD8D0] rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-white/95 border border-[#DDD8D0] flex items-center justify-center text-[#353535] hover:text-[#111111] shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C09981]"
        >
          <X size={18} />
        </button>

        <div className="overflow-y-auto grid md:grid-cols-12">
          {/* Left Gallery */}
          <div className="md:col-span-6 bg-[#FAF7F2] p-4 sm:p-6 flex flex-col gap-3">
            <div className="relative aspect-square w-full bg-white rounded-xl overflow-hidden border border-[#EAE5DE]">
              <Image
                src={activeImg}
                alt={product.name}
                fill
                sizes="(max-width: 768px) 90vw, 420px"
                className="object-cover"
              />
              {badge && (
                <span
                  className={`absolute top-3 left-3 text-[10px] uppercase tracking-widest font-semibold px-2.5 py-1 rounded-full ${
                    badge.tone === "sold-out"
                      ? "bg-[#7A2020] text-white"
                      : badge.tone === "made-to-order"
                      ? "bg-[#0E382B] text-white"
                      : badge.tone === "bestseller"
                      ? "bg-[#1A1A1A] text-white"
                      : "bg-[#8E5B42] text-white"
                  }`}
                >
                  {badge.label}
                </span>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveImgIdx(i)}
                    aria-label={`View photo ${i + 1}`}
                    className={`relative w-16 h-16 rounded-lg overflow-hidden border flex-shrink-0 transition-all ${
                      activeImgIdx === i
                        ? "border-[#0E382B] ring-2 ring-[#0E382B]/40"
                        : "border-[#DDD8D0] opacity-75 hover:opacity-100"
                    }`}
                  >
                    <Image src={img} alt={`${product.name} angle ${i + 1}`} fill sizes="64px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Specs & CTAs */}
          <div className="md:col-span-6 p-5 sm:p-7 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="space-y-1 pr-8">
                <p className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#8E5B42]">
                  {product.category} · {product.sku || product.id.toUpperCase()}
                </p>
                <h2
                  id="quick-view-title"
                  className="font-serif text-2xl sm:text-3xl text-[#111111] font-normal leading-snug"
                >
                  {product.name}
                </h2>
              </div>

              {/* Price & Availability */}
              <div className="flex items-baseline justify-between flex-wrap gap-2 pb-3 border-b border-[#EFEBE4]">
                <div className="flex items-baseline gap-2">
                  <span className="font-serif text-2xl font-semibold text-[#111111]">
                    From {formatPriceINR(price)}
                  </span>
                  {product.mrp && product.mrp > price && (
                    <span className="text-xs line-through text-[#888888]">
                      {formatPriceINR(product.mrp)}
                    </span>
                  )}
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#0E382B] bg-[#EAF3DE] px-2.5 py-0.5 rounded-full">
                  <Truck size={12} />
                  <span>{avail.deliveryEstimate}</span>
                </span>
              </div>

              {/* Key Specs Grid */}
              <dl className="grid grid-cols-2 gap-2.5 text-xs bg-[#FAF7F2] border border-[#E5E0D8] rounded-xl p-3.5">
                <div>
                  <dt className="text-[10px] uppercase tracking-wider text-[#777777]">Metal &amp; Purity</dt>
                  <dd className="font-medium text-[#111111]">{product.metal} ({product.purity})</dd>
                </div>
                <div>
                  <dt className="text-[10px] uppercase tracking-wider text-[#777777]">Stone</dt>
                  <dd className="font-medium text-[#111111]">
                    {product.stone !== "None" ? product.stone : "Precision Metalwork"}
                  </dd>
                </div>
                {product.carat > 0 && (
                  <div>
                    <dt className="text-[10px] uppercase tracking-wider text-[#777777]">Carat &amp; Cut</dt>
                    <dd className="font-medium text-[#111111]">
                      {product.carat} ct · {product.shape}
                    </dd>
                  </div>
                )}
                <div>
                  <dt className="text-[10px] uppercase tracking-wider text-[#777777]">Certification</dt>
                  <dd className="font-medium text-[#111111]">{product.certificate}</dd>
                </div>
                {product.weightGrams > 0 && (
                  <div>
                    <dt className="text-[10px] uppercase tracking-wider text-[#777777]">Approx Weight</dt>
                    <dd className="font-medium text-[#111111]">{product.weightGrams} g</dd>
                  </div>
                )}
                <div>
                  <dt className="text-[10px] uppercase tracking-wider text-[#777777]">Availability</dt>
                  <dd className="font-medium text-[#0E382B]">{avail.label}</dd>
                </div>
              </dl>

              {/* Size Picker if applicable */}
              {product.sizes && product.sizes.length > 0 && product.sizes[0] !== "One Size" && (
                <div className="space-y-1.5">
                  <span className="text-[11px] uppercase tracking-wider font-semibold text-[#111111]">
                    Select Size: <strong>{selectedSize}</strong>
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {product.sizes.slice(0, 8).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSelectedSize(s)}
                        className={`px-3 py-1.5 text-xs rounded-lg border transition-colors ${
                          selectedSize === s
                            ? "bg-[#0E382B] text-white border-[#0E382B] font-semibold"
                            : "bg-white text-[#111111] border-[#DDD8D0] hover:border-[#0E382B]"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-xs text-[#555555] line-clamp-3 leading-relaxed">
                {(product.description || "").replace(
                  /The image\s+\S+\.(?:jpg|jpeg|png|webp)\s+showcases\s+/gi,
                  "This design showcases "
                )}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5 pt-2 border-t border-[#EFEBE4]">
              <div className="flex gap-2.5">
                {avail.status !== "sold-out" ? (
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(product, 1, selectedSize || product.sizes?.[0] || "One Size", product.metal);
                      onClose();
                    }}
                    className="flex-1 py-3 px-4 rounded-xl bg-[#0E382B] hover:bg-[#144636] text-white text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <ShoppingBag size={15} />
                    <span>Add to Bag</span>
                  </button>
                ) : (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-3 px-4 rounded-xl bg-[#0E382B] hover:bg-[#144636] text-white text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle size={15} />
                    <span>Notify / Enquire</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={handleToggleWishlist}
                  aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
                  className={`px-4 py-3 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                    wishlisted
                      ? "bg-[#C09981] border-[#C09981] text-white"
                      : "bg-white border-[#DDD8D0] text-[#111111] hover:border-[#0E382B]"
                  }`}
                >
                  <Heart size={15} fill={wishlisted ? "currentColor" : "none"} />
                  <span>{wishlisted ? "Saved" : "Wishlist"}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {customizable && (
                  <Link
                    href={buildCustomizeUrl(product)}
                    onClick={() => {
                      onSaveScroll?.();
                      onClose();
                    }}
                    className="py-2.5 px-3 rounded-xl border border-[#8E5B42] text-[#8E5B42] hover:bg-[#8E5B42] hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Sparkles size={14} />
                    <span>Customize this ring</span>
                  </Link>
                )}

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`py-2.5 px-3 rounded-xl border border-[#25D366] text-[#0E382B] hover:bg-[#25D366] hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                    customizable ? "" : "sm:col-span-2"
                  }`}
                >
                  <MessageCircle size={14} />
                  <span>{customizable ? "Chat about this ring" : "Chat on WhatsApp"}</span>
                </a>
              </div>

              <div className="flex items-center justify-between pt-1 text-[11px] text-[#666666]">
                <span className="inline-flex items-center gap-1">
                  <Award size={12} className="text-[#108474]" />
                  <ShieldCheck size={12} className="text-[#108474]" />
                  {POLICY_CONFIG.returnShortTitle}
                </span>
                <Link
                  href={`/product/${product.slug}`}
                  onClick={() => {
                    onSaveScroll?.();
                    onClose();
                  }}
                  className="font-semibold text-[#111111] hover:text-[#8E5B42] inline-flex items-center gap-1"
                >
                  <span>Full Details</span>
                  <ArrowRight size={12} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
