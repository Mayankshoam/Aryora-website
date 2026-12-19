"use client";

import { useState, useEffect, useRef } from "react";
import { RotateCcw, Award, ShieldCheck, CheckCircle, Info, type LucideIcon } from "lucide-react";
import { POLICY_CONFIG, TRUST_STRIP_ITEMS } from "@/lib/config/site";

const ICON_MAP: Record<string, LucideIcon> = {
  RotateCcw,
  Award,
  ShieldCheck,
  CheckCircle,
};

const FULL_DETAILS: Record<string, string> = {
  "100% IGI Certified":
    "Every lab-grown diamond centerpiece is independently graded by the International Gemological Institute (IGI) with laser girdle inscription and physical dossier.",
  [POLICY_CONFIG.returnShortTitle]:
    `${POLICY_CONFIG.returnSummary}. ${POLICY_CONFIG.returnEligibility}`,
  [POLICY_CONFIG.buybackTitle]:
    "Upgrade or exchange any Ayor fine gold or diamond creation anytime with transparent prevailing bullion valuation and 100% diamond value credit.",
  "Hallmarked 18K & 925":
    "Solid 18K gold pieces carry Govt. of India BIS 750 HUID hallmarks, and silver creations are assayed 925 sterling silver with tarnish-resistant finish.",
};

export default function TrustStrip({ compact = false }: { compact?: boolean }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const stripRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (stripRef.current && !stripRef.current.contains(e.target as Node)) {
        setOpenIndex(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenIndex(null);
    };
    document.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <section
      ref={stripRef}
      aria-label="Ayor Client Assurances"
      className="bg-[#F5F0EA] border-y border-[#DDD8D0]"
    >
      <div
        className={`max-w-content mx-auto px-4 md:px-8 ${
          compact ? "py-2.5 md:py-3" : "py-3.5 md:py-4"
        } grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4 md:divide-x divide-[#DDD8D0]`}
      >
        {TRUST_STRIP_ITEMS.map((item, index) => {
          const Icon = ICON_MAP[item.icon] || Award;
          const isOpen = openIndex === index;
          const detailText = FULL_DETAILS[item.title] || item.desc;

          return (
            <div
              key={item.title}
              className={`relative group ${index > 0 ? "md:pl-4" : ""}`}
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : index)}
                aria-expanded={isOpen}
                className="w-full flex items-center gap-2.5 py-1 text-left rounded-lg hover:bg-white/60 px-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C09981]"
              >
                <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-[#108474] border border-[#DDD8D0] flex-shrink-0 shadow-2xs">
                  <Icon size={15} strokeWidth={1.6} aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1">
                    <p className="font-serif text-xs sm:text-[13px] font-semibold text-[#1A1A1A] truncate">
                      {item.title}
                    </p>
                    <Info
                      size={11}
                      className="text-[#8E5B42] flex-shrink-0 opacity-70 group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-[10px] text-[#4A4A4A] truncate">{item.badge}</p>
                </div>
              </button>

              {/* Hover (desktop) / Tap (mobile & keyboard) detail popover */}
              <div
                role="region"
                aria-label={`${item.title} details`}
                className={`absolute left-0 right-0 md:w-72 top-full mt-1.5 z-30 bg-white border border-[#DDD8D0] rounded-xl shadow-xl p-3.5 text-left transition-all duration-150 ${
                  isOpen
                    ? "opacity-100 visible translate-y-0"
                    : "opacity-0 invisible -translate-y-1 md:group-hover:opacity-100 md:group-hover:visible md:group-hover:translate-y-0 pointer-events-none md:group-hover:pointer-events-auto"
                }`}
              >
                <p className="font-serif text-sm font-semibold text-[#111111]">
                  {item.title}
                </p>
                <p className="text-[11px] text-[#4A4A4A] mt-1 leading-relaxed">
                  {detailText}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
