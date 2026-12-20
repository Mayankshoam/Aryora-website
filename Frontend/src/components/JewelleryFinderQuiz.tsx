"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { X, Sparkles, ArrowRight, RotateCcw, MessageCircle } from "lucide-react";
import { Product, formatPriceINR } from "@/lib/data";
import { getEffectivePrice, buildCustomizeUrl, isCustomizableRing } from "@/lib/shopFilter";
import { selectFallbackPopularPicks } from "@/lib/smartSearch";
import { calculateMonthlyEmi, EMI_CONFIG } from "@/config/commerce";
import { getWhatsAppUrl } from "@/lib/config/site";

interface JewelleryFinderQuizProps {
  isOpen: boolean;
  onClose: () => void;
  allProducts: Product[];
}

const OCCASIONS = [
  { id: "engagement", label: "Engagement & Proposal", desc: "Solitaires & promise bands" },
  { id: "bridal", label: "Bridal & Wedding", desc: "Heirloom suites & chokers" },
  { id: "gift", label: "Gift & Anniversary", desc: "Timeless pendants, studs & bands" },
  { id: "daily", label: "Everyday Luxury", desc: "Comfortable daily-wear brilliance" },
] as const;

const BUDGETS = [
  { id: "under5k", label: "Under ₹5,000", min: 0, max: 5000 },
  { id: "5k-20k", label: "₹5,000 – ₹20,000", min: 5000, max: 20000 },
  { id: "20k-60k", label: "₹20,000 – ₹60,000", min: 20000, max: 60000 },
  { id: "60k-plus", label: "Above ₹60,000", min: 60000, max: 1000000 },
] as const;

const METALS = [
  { id: "gold", label: "18K BIS Gold", desc: "Yellow, Rose & White Gold" },
  { id: "silver", label: "925 Sterling Silver", desc: "Classic & accessible brilliance" },
  { id: "any", label: "Open to Both", desc: "Show best overall matches" },
] as const;

const STYLES = [
  { id: "solitaire", label: "Classic Solitaire", desc: "Centerpiece single stone" },
  { id: "halo", label: "Halo & Pavé", desc: "Framed shimmer & accents" },
  { id: "minimal", label: "Modern Minimal", desc: "Clean sculptural everyday wear" },
  { id: "band", label: "Bands & Eternity", desc: "Continuous diamond rows" },
] as const;

export default function JewelleryFinderQuiz({
  isOpen,
  onClose,
  allProducts,
}: JewelleryFinderQuizProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [step, setStep] = useState(0);
  const [occasion, setOccasion] = useState<string>("engagement");
  const [budgetId, setBudgetId] = useState<string>("5k-20k");
  const [metal, setMetal] = useState<string>("any");
  const [style, setStyle] = useState<string>("solitaire");

  useEffect(() => {
    if (!isOpen) return;
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  const recommendations = useMemo(() => {
    const budget = BUDGETS.find((b) => b.id === budgetId) || BUDGETS[1];

    const scored = allProducts
      .map((p) => {
        const effPrice = getEffectivePrice(p);
        let score = 0;

        if (effPrice >= budget.min && effPrice <= budget.max) score += 50;
        else if (effPrice <= budget.max * 1.25) score += 15;
        else score -= 30;

        const metalStr = (p.metal || "").toLowerCase();
        if (metal === "gold" && metalStr.includes("gold")) score += 30;
        if (metal === "silver" && metalStr.includes("silver")) score += 30;
        if (metal === "any") score += 10;

        const hay = `${p.name} ${p.category} ${p.subcategory} ${p.occasion} ${p.style} ${(p.tags || []).join(" ")}`.toLowerCase();
        if (occasion === "engagement" && (hay.includes("ring") || hay.includes("solitaire"))) score += 25;
        if (occasion === "bridal" && (hay.includes("bridal") || hay.includes("wedding") || hay.includes("solitaire"))) score += 25;
        if (occasion === "gift" && (hay.includes("pendant") || hay.includes("stud") || hay.includes("bracelet") || hay.includes("ring"))) score += 20;
        if (occasion === "daily" && (hay.includes("daily") || hay.includes("minimal") || hay.includes("bracelet") || hay.includes("ring"))) score += 20;

        if (style === "solitaire" && hay.includes("solitaire")) score += 25;
        if (style === "halo" && (hay.includes("halo") || hay.includes("pav"))) score += 25;
        if (style === "minimal" && (hay.includes("minimal") || hay.includes("open") || hay.includes("classic"))) score += 20;
        if (style === "band" && (hay.includes("band") || hay.includes("eternity"))) score += 25;

        if (p.isBestseller) score += 10;
        return { product: p, score };
      })
      .filter((x) => x.score > 20)
      .sort((a, b) => b.score - a.score);

    if (scored.length >= 4) {
      return scored.slice(0, 4).map((s) => s.product);
    }

    const picked = scored.map((s) => s.product);
    const exclude = new Set(picked.map((p) => p.slug));
    const fb = selectFallbackPopularPicks(allProducts, exclude, 4 - picked.length).picks;
    return [...picked, ...fb];
  }, [allProducts, occasion, budgetId, metal, style]);

  if (!isOpen) return null;

  const selectedBudget = BUDGETS.find((b) => b.id === budgetId) || BUDGETS[1];
  const shopMatchUrl = `/shop?minPrice=${selectedBudget.min}&maxPrice=${selectedBudget.max}${
    metal === "gold" ? "&metal=18K+Gold" : metal === "silver" ? "&metal=925+Sterling+Silver" : ""
  }`;

  const whatsappQuizUrl = getWhatsAppUrl(
    `Hello Ayor, I used your Jewellery Finder (Occasion: ${occasion}, Budget: ${selectedBudget.label}, Metal: ${metal}, Style: ${style}). Please share tailored options.`
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="finder-quiz-title"
      className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6 bg-ink/65 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-ivory-pure border border-[#DDD8D0] rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#EAE5DE] bg-[#FAF7F2] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-[#8E5B42]" />
            <h2 id="finder-quiz-title" className="font-serif text-xl text-[#111111]">
              Ayor Style &amp; Ring Finder Quiz
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close finder quiz"
            className="p-1.5 rounded-full text-[#4A4A4A] hover:text-[#111111] hover:bg-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {/* Progress Pills */}
          <div className="grid grid-cols-5 gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-center">
            {["Occasion", "Budget", "Metal", "Style", "Results"].map((lbl, idx) => (
              <button
                key={lbl}
                type="button"
                onClick={() => setStep(idx)}
                className={`py-1.5 rounded-lg border transition-colors ${
                  step === idx
                    ? "bg-[#0E382B] text-white border-[#0E382B]"
                    : idx < step
                    ? "bg-[#F5F0EA] text-[#0E382B] border-[#DDD8D0]"
                    : "bg-white text-[#7B7B7B] border-[#EAE5DE]"
                }`}
              >
                {idx + 1}. {lbl}
              </button>
            ))}
          </div>

          {step === 0 && (
            <div className="space-y-3">
              <p className="font-serif text-xl text-[#111111]">What is the occasion?</p>
              <div className="grid sm:grid-cols-2 gap-3">
                {OCCASIONS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setOccasion(item.id);
                      setStep(1);
                    }}
                    className={`p-4 rounded-xl border text-left transition-all ${
                      occasion === item.id
                        ? "border-[#0E382B] bg-[#FAF7F2] ring-1 ring-[#0E382B]"
                        : "border-[#DDD8D0] bg-white hover:border-[#C09981]"
                    }`}
                  >
                    <span className="font-serif text-base font-medium text-[#111111] block">
                      {item.label}
                    </span>
                    <span className="text-xs text-[#666666]">{item.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-3">
              <p className="font-serif text-xl text-[#111111]">What is your comfortable budget?</p>
              <div className="grid sm:grid-cols-2 gap-3">
                {BUDGETS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setBudgetId(item.id);
                      setStep(2);
                    }}
                    className={`p-4 rounded-xl border text-left transition-all ${
                      budgetId === item.id
                        ? "border-[#0E382B] bg-[#FAF7F2] ring-1 ring-[#0E382B]"
                        : "border-[#DDD8D0] bg-white hover:border-[#C09981]"
                    }`}
                  >
                    <span className="font-serif text-base font-medium text-[#111111] block">
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <p className="font-serif text-xl text-[#111111]">Preferred precious metal?</p>
              <div className="grid sm:grid-cols-3 gap-3">
                {METALS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setMetal(item.id);
                      setStep(3);
                    }}
                    className={`p-4 rounded-xl border text-left transition-all ${
                      metal === item.id
                        ? "border-[#0E382B] bg-[#FAF7F2] ring-1 ring-[#0E382B]"
                        : "border-[#DDD8D0] bg-white hover:border-[#C09981]"
                    }`}
                  >
                    <span className="font-serif text-base font-medium text-[#111111] block">
                      {item.label}
                    </span>
                    <span className="text-xs text-[#666666]">{item.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              <p className="font-serif text-xl text-[#111111]">Which silhouette speaks to you?</p>
              <div className="grid sm:grid-cols-2 gap-3">
                {STYLES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setStyle(item.id);
                      setStep(4);
                    }}
                    className={`p-4 rounded-xl border text-left transition-all ${
                      style === item.id
                        ? "border-[#0E382B] bg-[#FAF7F2] ring-1 ring-[#0E382B]"
                        : "border-[#DDD8D0] bg-white hover:border-[#C09981]"
                    }`}
                  >
                    <span className="font-serif text-base font-medium text-[#111111] block">
                      {item.label}
                    </span>
                    <span className="text-xs text-[#666666]">{item.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <p className="font-serif text-xl text-[#111111]">Your Personalized Matches</p>
                  <p className="text-xs text-[#666666]">
                    Based on {selectedBudget.label} ·{" "}
                    {METALS.find((m) => m.id === metal)?.label} ·{" "}
                    {STYLES.find((s) => s.id === style)?.label}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(0)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#8E5B42] hover:underline"
                >
                  <RotateCcw size={12} /> Retake Quiz
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                {recommendations.map((product) => {
                  const price = getEffectivePrice(product);
                  const emi = calculateMonthlyEmi(price).monthlyEmi;
                  return (
                    <div
                      key={product.slug}
                      className="bg-white border border-[#DDD8D0] rounded-xl p-3 flex flex-col justify-between gap-2"
                    >
                      <Link
                        href={`/product/${product.slug}`}
                        onClick={onClose}
                        className="space-y-2 group"
                      >
                        <div className="relative aspect-square rounded-lg overflow-hidden bg-[#FAF7F2]">
                          <Image
                            src={product.images?.[0] || "/products/ring-01-a.jpg"}
                            alt={product.name}
                            fill
                            sizes="240px"
                            className="object-cover group-hover:scale-105 transition-transform"
                          />
                        </div>
                        <p className="font-serif text-sm text-[#111111] line-clamp-1 group-hover:text-[#8E5B42]">
                          {product.name}
                        </p>
                      </Link>
                      <div className="space-y-1.5">
                        <div>
                          <p className="text-xs font-semibold text-[#111111]">
                            From {formatPriceINR(price)}
                          </p>
                          {price >= EMI_CONFIG.minEligibleAmountINR && (
                            <p className="text-[10px] text-[#0E382B]">
                              EMI from {formatPriceINR(emi)}/mo
                            </p>
                          )}
                        </div>
                        {isCustomizableRing(product) && (
                          <Link
                            href={buildCustomizeUrl(product)}
                            onClick={onClose}
                            className="block text-center py-1.5 px-2 rounded-lg border border-[#C09981] text-[#8E5B42] hover:bg-[#0E382B] hover:border-[#0E382B] hover:text-white text-[10px] font-semibold transition-colors"
                          >
                            Customize in 3D
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-2.5 pt-2 border-t border-[#EAE5DE]">
                <Link
                  href={shopMatchUrl}
                  onClick={onClose}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#0E382B] hover:bg-[#144636] text-white text-xs font-semibold text-center inline-flex items-center justify-center gap-1.5"
                >
                  <span>Explore Matches in Shop</span>
                  <ArrowRight size={13} />
                </Link>
                <a
                  href={whatsappQuizUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-4 rounded-xl border border-[#25D366] text-[#0E382B] hover:bg-[#25D366] hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <MessageCircle size={13} />
                  <span>Ask Stylist on WhatsApp</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
