"use client";

import { useState } from "react";
import { Calculator, Info } from "lucide-react";
import { EMI_CONFIG, calculateMonthlyEmi } from "@/config/commerce";
import { formatPriceINR } from "@/lib/data";

interface EmiCalculatorProps {
  price: number;
}

export default function EmiCalculator({ price }: EmiCalculatorProps) {
  const [selectedMonths, setSelectedMonths] = useState<number>(EMI_CONFIG.defaultTenureMonths);

  if (!price || price < EMI_CONFIG.minEligibleAmountINR) {
    return null;
  }

  const calc = calculateMonthlyEmi(price, selectedMonths, EMI_CONFIG.annualInterestRatePercent);

  return (
    <section
      aria-label="Monthly EMI Calculator"
      className="bg-[#FAF7F2] border border-[#DDD8D0] rounded-2xl p-4 sm:p-5 space-y-3"
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#111111]">
          <Calculator size={15} className="text-[#0E382B]" aria-hidden="true" />
          <span>Monthly EMI Planner</span>
        </div>
        <span className="text-[11px] font-semibold text-[#0E382B]">
          From {formatPriceINR(calc.monthlyEmi)}/month
        </span>
      </div>

      {/* Tenure Selector Buttons (3 / 6 / 9 / 12 months) */}
      <div className="grid grid-cols-4 gap-2" role="group" aria-label="Select EMI tenure in months">
        {EMI_CONFIG.tenuresMonths.map((months) => {
          const active = selectedMonths === months;
          const preview = calculateMonthlyEmi(price, months, EMI_CONFIG.annualInterestRatePercent);
          return (
            <button
              key={months}
              type="button"
              aria-pressed={active}
              onClick={() => setSelectedMonths(months)}
              className={`py-2 px-1.5 rounded-xl border text-center transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C09981] ${
                active
                  ? "bg-[#0E382B] text-white border-[#0E382B] shadow-xs"
                  : "bg-white text-[#111111] border-[#DDD8D0] hover:border-[#0E382B]"
              }`}
            >
              <span className="block text-[11px] font-bold">{months}M</span>
              <span className={`block text-[10px] ${active ? "text-[#E5D3BE]" : "text-[#666666]"}`}>
                {formatPriceINR(preview.monthlyEmi)}/mo
              </span>
            </button>
          );
        })}
      </div>

      {/* Computed Breakdown Summary */}
      <div className="bg-white border border-[#EAE5DE] rounded-xl p-3 grid grid-cols-3 gap-2 text-[11px]">
        <div>
          <span className="text-[#666666] block">Monthly EMI</span>
          <strong className="text-[#111111] text-xs font-serif">
            {formatPriceINR(calc.monthlyEmi)}
          </strong>
        </div>
        <div>
          <span className="text-[#666666] block">Est. Interest</span>
          <strong className="text-[#111111] text-xs">
            {calc.totalInterest === 0 ? "₹0" : formatPriceINR(calc.totalInterest)}
          </strong>
        </div>
        <div className="text-right">
          <span className="text-[#666666] block">Total Payable</span>
          <strong className="text-[#0E382B] text-xs">{formatPriceINR(calc.totalPayable)}</strong>
        </div>
      </div>

      {/* Transparent Rate Assumption Label */}
      <p className="text-[10px] text-[#555555] flex items-start gap-1.5 leading-relaxed">
        <Info size={12} className="text-[#8E5B42] mt-0.5 flex-shrink-0" aria-hidden="true" />
        <span>{EMI_CONFIG.getAssumptionText(EMI_CONFIG.annualInterestRatePercent)}</span>
      </p>
    </section>
  );
}
