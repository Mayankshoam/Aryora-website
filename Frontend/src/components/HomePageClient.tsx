"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Gem, MessageCircle } from "lucide-react";
import Hero from "@/components/Hero";
import TrustStrip from "@/components/TrustStrip";
import CategorySection from "@/components/CategorySection";
import ProductCard from "@/components/ProductCard";
import QuickViewModal from "@/components/QuickViewModal";
import CompareBar from "@/components/CompareBar";
import InstagramIcon from "@/components/InstagramIcon";
import { Product, SiteConfig, formatPriceINR } from "@/lib/data";
import { SITE_CONFIG, getWhatsAppUrl } from "@/lib/config/site";
import { SILVER_PURITY_LABEL } from "@/config/policies";
import type { TestimonialItem } from "@/data/testimonials";
import { useAryoraStore } from "@/lib/store";

export interface SignatureSuiteCard {
  title: string;
  subtitle: string;
  desc: string;
  href: string;
  image: string;
  badge: string;
  startingPrice: number;
}

interface HomePageClientProps {
  allProducts: Product[];
  bestsellers: Product[];
  newArrivals: Product[];
  signatureSuites: SignatureSuiteCard[];
  whyAyor: SiteConfig["whyAyor"];
  testimonials: TestimonialItem[];
  isDevMode: boolean;
}

export default function HomePageClient({
  allProducts,
  bestsellers,
  newArrivals,
  signatureSuites,
  whyAyor,
  testimonials,
  isDevMode,
}: HomePageClientProps) {
  const { addRecentlyViewed } = useAryoraStore();
  const [activeTab, setActiveTab] = useState<"bestsellers" | "new">("bestsellers");
  const [isTabLoading, setIsTabLoading] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [compareNotice, setCompareNotice] = useState("");

  const displayedProducts = activeTab === "bestsellers" ? bestsellers : newArrivals;

  const handleTabSwitch = (nextTab: "bestsellers" | "new") => {
    if (nextTab === activeTab) return;
    setIsTabLoading(true);
    setActiveTab(nextTab);
    window.setTimeout(() => setIsTabLoading(false), 120);
  };

  useEffect(() => {
    return () => setIsTabLoading(false);
  }, []);

  const handleCompareLimit = () => {
    setCompareNotice("Compare up to 3 creations at a time.");
    window.setTimeout(() => setCompareNotice(""), 3000);
  };

  const bridalConsultWhatsApp = getWhatsAppUrl(
    `Hello ${SITE_CONFIG.brandName}, I would like to book a free video consultation for Bridal Rings.`
  );

  return (
    <>
      <div className="space-y-14 sm:space-y-16 md:space-y-24 overflow-x-clip">
        {/* 1. LCP-OPTIMIZED HERO (Poster + Lazy Video, 1 H1, 1 Subtitle, 2 Distinct CTAs) */}
        <Hero />

        {/* 1B. SLIM ADVANCE-PURCHASE PLANS ENTRY BAND */}
        <section
          aria-label="Ayor Glow Plan and Heirloom Gift"
          className="max-w-content mx-auto px-4 md:px-8"
        >
          <div className="bg-[#FAF7F2] border border-[#DDD8D0] rounded-2xl px-6 py-5 sm:px-8 sm:py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 max-w-[70ch]">
              <p className="font-serif text-2xl sm:text-[26px] text-[#111111] font-medium leading-tight">
                Start small. Sparkle forever.
              </p>
              <p className="text-xs sm:text-sm text-[#2E2E2E]">
                Join the Ayor Glow Plan or gift an Heirloom Gift
              </p>
            </div>
            <Link
              href="/plans"
              className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-xl bg-[#0E382B] hover:bg-[#144636] text-white text-xs uppercase tracking-wider font-semibold transition-colors duration-200 whitespace-nowrap shrink-0"
            >
              Explore Ayor Plans
            </Link>
          </div>
        </section>

        {/* 2. SINGLE COMPACT TRUST STRIP (Consumes /config/policies.ts) */}
        <TrustStrip compact />

        {/* 3. CATEGORY CAROUSEL SECTION */}
        <CategorySection />

        {/* 4. CURATED SHOWCASE: BESTSELLERS & NEW ARRIVALS (SSR cards + "From Rs X" + Skeleton) */}
        <section
          aria-labelledby="curated-heading"
          className="max-w-content mx-auto px-4 md:px-8 space-y-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DDD8D0] pb-4">
            <div className="space-y-1">
              <p className="text-[10px] uppercase tracking-[0.26em] font-semibold text-[#8E5B42]">
                Curated Masterpieces
              </p>
              <h2
                id="curated-heading"
                className="font-serif text-2xl sm:text-3xl md:text-4xl text-ink font-light tracking-[-0.01em]"
              >
                Iconic Designs For Modern Royalty
              </h2>
            </div>

            <div className="flex items-center gap-6 sm:gap-8" role="tablist" aria-label="Curated collections">
              {(
                [
                  { id: "bestsellers", label: "Bestsellers" },
                  { id: "new", label: "New Arrivals" },
                ] as const
              ).map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleTabSwitch(tab.id)}
                    className={`relative pb-2 text-[11px] uppercase tracking-[0.22em] font-medium transition-colors duration-200 cursor-pointer ${
                      isActive
                        ? "text-[#1A1A1A] border-b-2 border-[#0E382B]"
                        : "text-[#7B7B7B] hover:text-[#1A1A1A]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}

              <Link
                href={activeTab === "bestsellers" ? "/shop?sort=bestsellers" : "/shop?sort=newest"}
                className="inline-flex items-center gap-1.5 pb-2 text-[11px] uppercase tracking-[0.22em] font-semibold text-[#8E5B42] hover:text-[#1A1A1A] transition-colors ml-auto sm:ml-0"
              >
                <span>View All</span>
                <ArrowRight size={12} />
              </Link>
            </div>
          </div>

          {isTabLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-white border border-[#E5E0D8] rounded-2xl overflow-hidden animate-pulse"
                >
                  <div className="aspect-square bg-[#FAF7F2]" />
                  <div className="p-4 space-y-2">
                    <div className="h-3 w-20 bg-[#EAE5DE] rounded" />
                    <div className="h-4 w-3/4 bg-[#EAE5DE] rounded" />
                    <div className="h-4 w-1/3 bg-[#EAE5DE] rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-5">
              {displayedProducts.map((product, idx) => (
                <ProductCard
                  key={`${activeTab}-${product.slug}`}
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
          )}

          <div className="text-center pt-2">
            <Link
              href="/shop"
              className="btn-primary inline-flex items-center gap-2 text-xs font-semibold px-8 py-3.5 shadow-sm rounded-xl"
            >
              <span>Explore All {allProducts.length} Creations in Shop</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </section>

        {/* 5. SIGNATURE SUITES (with Starting "From Rs X" Prices) */}
        <section
          aria-labelledby="suites-heading"
          className="max-w-content mx-auto px-4 md:px-8 space-y-8"
        >
          <div className="text-center max-w-xl mx-auto space-y-2">
            <p className="text-[10px] uppercase tracking-[0.22em] font-semibold text-[#8E5B42]">
              Signature Suites
            </p>
            <h2 id="suites-heading" className="font-serif text-3xl md:text-4xl text-ink font-light">
              Collections Born to Transcend Time
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {signatureSuites.map((suite) => (
              <Link
                key={suite.title}
                href={suite.href}
                className="group relative bg-white border border-[#DDD8D0] rounded-2xl p-6 flex flex-col justify-between hover:border-[#C09981] hover:shadow-lg transition-all space-y-5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[9px] uppercase tracking-widest font-semibold px-2.5 py-0.5 bg-[#F9F4F0] text-[#8E5B42] border border-[#D1B9A7]/50 rounded-full">
                      {suite.badge}
                    </span>
                    <span className="text-xs font-semibold text-[#0E382B]">
                      From {formatPriceINR(suite.startingPrice)}
                    </span>
                  </div>
                  <h3 className="font-serif text-2xl text-ink font-normal group-hover:text-[#8E5B42] transition-colors">
                    {suite.title}
                  </h3>
                  <p className="text-xs font-medium text-ink-muted">{suite.subtitle}</p>
                  <p className="text-xs text-ink-subtle leading-relaxed">{suite.desc}</p>
                </div>

                <div className="relative aspect-square w-full bg-[#F5F0EA] rounded-xl overflow-hidden border border-[#DDD8D0]/60">
                  <Image
                    src={suite.image}
                    alt={`${suite.title} — ${suite.subtitle}`}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>

                <div className="flex items-center justify-between text-xs font-semibold text-ink group-hover:text-[#8E5B42] transition-colors">
                  <span>Discover Collection</span>
                  <ArrowRight size={14} />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 6. WHY AYOR LAB-GROWN FINE JEWELLERY (Zero Earth Mining + Learn More -> /ethical-craft) */}
        <section className="bg-[#F5F0EA] border-y border-[#DDD8D0] py-14 md:py-20">
          <div className="max-w-content mx-auto px-4 md:px-8 space-y-10">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <p className="text-[10px] uppercase tracking-[0.22em] font-semibold text-[#8E5B42]">
                The Conscious Revolution
              </p>
              <h2 className="font-serif text-3xl md:text-4xl text-ink font-light">
                Why Choose Ayor Fine Lab Diamonds
              </h2>
              <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                Grown with Zero Earth Mining and renewable solar energy where certified, uniting Awadhi royal artistry with verifiable gemological transparency.
              </p>
              <div className="pt-1">
                <Link
                  href="/ethical-craft"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E382B] hover:text-[#8E5B42] underline underline-offset-4 transition-colors"
                >
                  <span>Learn more about our Ethical Craft &amp; Sourcing</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {whyAyor.map((pillar) => (
                <div
                  key={pillar.title}
                  className="bg-white border border-[#DDD8D0] rounded-2xl p-6 space-y-3 flex flex-col justify-between shadow-sm"
                >
                  <div className="w-10 h-10 rounded-full bg-[#F5F0EA] flex items-center justify-center text-[#108474] border border-[#DDD8D0]">
                    <Gem size={18} strokeWidth={1.5} />
                  </div>
                  <div className="space-y-1.5 flex-1">
                    <h3 className="font-serif text-lg text-ink font-normal">{pillar.title}</h3>
                    <p className="text-xs text-ink-muted leading-relaxed">{pillar.desc}</p>
                    {pillar.title.toLowerCase().includes("mining") && (
                      <Link
                        href="/ethical-craft"
                        className="inline-block pt-1 text-[11px] font-semibold text-[#0E382B] hover:underline"
                      >
                        Learn more →
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. BRIDAL RINGS SPOTLIGHT (Two Distinct CTAs: Shop Bridal Rings + Book Free Video Consultation) */}
        <section aria-labelledby="bridal-spotlight-heading" className="max-w-content mx-auto px-4 md:px-8">
          <div className="bg-[#FAF7F2] border border-[#DDD8D0] shadow-md rounded-2xl p-7 sm:p-10 md:p-12 grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs uppercase tracking-[0.2em] font-semibold text-[#0E382B] flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#0E382B]" />
                Bridal Rings Spotlight · Bespoke Atelier
              </p>
              <h2
                id="bridal-spotlight-heading"
                className="font-serif text-3xl sm:text-4xl md:text-5xl font-medium text-[#111111] leading-tight"
              >
                Heirloom Bridal Solitaires &amp; Wedding Suites
              </h2>
              <p className="text-sm md:text-base text-[#3A3A3A] leading-relaxed max-w-xl font-normal">
                Explore handcrafted bridal engagement rings and wedding suites in BIS-hallmarked 18K Gold &amp; {SILVER_PURITY_LABEL}, set with IGI-certified lab-grown diamonds.
              </p>
              <div className="pt-2 flex flex-wrap gap-3.5">
                <Link
                  href="/shop?category=Bridal"
                  className="bg-[#0E382B] hover:bg-[#144636] text-white transition-colors text-xs uppercase tracking-wider font-semibold px-7 py-3.5 rounded-xl inline-flex items-center gap-2 shadow-sm"
                >
                  <span>Shop Bridal Rings</span>
                  <ArrowRight size={14} />
                </Link>
                <a
                  href={bridalConsultWhatsApp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border border-[#0E382B] text-[#0E382B] hover:bg-[#0E382B] hover:text-white transition-colors text-xs uppercase tracking-wider font-semibold px-6 py-3.5 rounded-xl inline-flex items-center gap-2"
                >
                  <MessageCircle size={14} />
                  <span>Book Free Video Consultation</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative aspect-square max-w-sm mx-auto rounded-2xl overflow-hidden border border-[#DDD8D0] shadow-md bg-white">
                <Image
                  src="/site/cat-bridal.jpg"
                  alt="Ayor Heritage Bridal solitaire ring and diamond necklace suite"
                  fill
                  sizes="(max-width: 1024px) 90vw, 400px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 8. CLIENT TESTIMONIALS (Data-driven; unverified samples hidden in production) */}
        <section
          aria-labelledby="testimonials-heading"
          className="max-w-content mx-auto px-4 md:px-8 space-y-8"
        >
          <div className="text-center max-w-xl mx-auto space-y-2">
            <p className="text-[10px] uppercase tracking-[0.22em] font-semibold text-[#8E5B42]">
              Client Stories
            </p>
            <h2 id="testimonials-heading" className="font-serif text-3xl md:text-4xl text-ink font-light">
              Loved Across India
            </h2>
          </div>

          {testimonials.length > 0 ? (
            <div className="grid md:grid-cols-3 gap-6">
              {testimonials.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-white border border-[#DDD8D0] rounded-2xl p-6 space-y-4 flex flex-col justify-between shadow-sm"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1 text-[#C09981]" aria-label={`${rev.rating} out of 5 stars`}>
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <span key={i}>★</span>
                        ))}
                      </div>
                      {rev.isSample && isDevMode && (
                        <span className="text-[9px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#FAF7F2] border border-[#C09981]/50 text-[#8E5B42] font-semibold">
                          Sample · Dev Only
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-ink-muted leading-relaxed italic">
                      &ldquo;{rev.text}&rdquo;
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#DDD8D0]/70 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-semibold text-ink">{rev.name}</p>
                      <p className="text-[11px] text-ink-subtle">{rev.city}</p>
                    </div>
                    <span className="text-[10px] text-[#0E382B] font-medium">
                      {rev.verified ? "Verified Patron" : "Preview"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-[#FAF7F2] border border-[#DDD8D0] rounded-2xl p-8 text-center max-w-2xl mx-auto space-y-3">
              <p className="font-serif text-xl text-ink">
                Verified Client Reviews Launching Shortly
              </p>
              <p className="text-xs text-ink-muted leading-relaxed">
                We publish reviews strictly from verified studio and online orders. Share your unboxing or bridal moment with{" "}
                <a href={`mailto:${SITE_CONFIG.contactEmail}`} className="underline text-[#111111]">
                  {SITE_CONFIG.contactEmail}
                </a>
                .
              </p>
            </div>
          )}
        </section>

        {/* 9. INSTAGRAM JOURNAL (Unique Imagery + Alt Text) */}
        <section className="max-w-content mx-auto px-4 md:px-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center space-x-1.5 text-xs text-[#8E5B42] font-medium">
              <InstagramIcon size={14} />
              <a
                href={SITE_CONFIG.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline font-semibold"
              >
                {SITE_CONFIG.instagramHandle}
              </a>
            </div>
            <h2 className="font-serif text-2xl md:text-3xl text-ink font-light">
              Styled by Our Community
            </h2>
            <p className="text-xs text-ink-muted">
              Tag #AyorLegacy to be featured in our Lucknow studio editorial showcase.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { img: "/site/cat-rings.jpg", title: "Solitaire Engagement Rings", href: "/shop?category=Rings" },
              { img: "/site/cat-earrings.jpg", title: "Luminary Diamond Studs", href: "/shop?category=Earrings" },
              { img: "/site/cat-necklaces.jpg", title: "Fine Pendants & Chains", href: "/shop?category=Necklaces" },
              { img: "/site/cat-bracelets.jpg", title: "Diamond Tennis Bracelets", href: "/shop?category=Bracelets" },
            ].map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className="group relative aspect-square bg-[#F5F0EA] border border-[#DDD8D0] rounded-xl overflow-hidden block"
              >
                <Image
                  src={item.img}
                  alt={item.title}
                  fill
                  sizes="(max-width: 640px) 50vw, 25vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-ink/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="text-white text-xs font-serif tracking-wider font-light">
                    {item.title}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {compareNotice && (
        <div
          role="status"
          className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[65] bg-[#111111] text-white text-xs px-4 py-2.5 rounded-full shadow-xl"
        >
          {compareNotice}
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
