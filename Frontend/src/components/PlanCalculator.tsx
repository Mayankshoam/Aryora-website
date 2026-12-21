"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AYOR_PLANS,
  PLAN_CALCULATOR_BOUNDS,
  PlanId,
  calculatePlanSummary,
  clampPlanMonthlyAmount,
  formatPlanINR,
} from "@/config/plans";

interface PlanCalculatorProps {
  initialPlan?: PlanId;
  onInteract?: (planId: PlanId, monthlyAmount: number) => void;
}

function useAnimatedNumber(target: number): number {
  const [display, setDisplay] = useState(target);
  const currentRef = useRef(target);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      currentRef.current = target;
      setDisplay(target);
      return;
    }

    const start = currentRef.current;
    const diff = target - start;
    if (diff === 0) return;

    const duration = 220;
    const startTime = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextValue = Math.round(start + diff * eased);
      currentRef.current = nextValue;
      setDisplay(nextValue);
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target]);

  return display;
}

export default function PlanCalculator({
  initialPlan = "glow",
  onInteract,
}: PlanCalculatorProps) {
  const [planId, setPlanId] = useState<PlanId>(initialPlan);
  const [monthlyInput, setMonthlyInput] = useState<string>(
    String(PLAN_CALCULATOR_BOUNDS.defaultAmount)
  );
  const [monthlyAmount, setMonthlyAmount] = useState<number>(
    PLAN_CALCULATOR_BOUNDS.defaultAmount
  );

  const summary = calculatePlanSummary(planId, monthlyAmount);
  const animPay = useAnimatedNumber(summary.youPay);
  const animBonus = useAnimatedNumber(summary.ayorAdds);
  const animCredit = useAnimatedNumber(summary.totalCredit);

  const handlePlanChange = (nextPlan: PlanId) => {
    setPlanId(nextPlan);
    onInteract?.(nextPlan, monthlyAmount);
  };

  const handleSliderChange = (value: number) => {
    const clamped = clampPlanMonthlyAmount(value);
    setMonthlyAmount(clamped);
    setMonthlyInput(String(clamped));
    onInteract?.(planId, clamped);
  };

  const handleNumericBlur = () => {
    const parsed = parseInt(monthlyInput, 10);
    const clamped = clampPlanMonthlyAmount(parsed);
    setMonthlyAmount(clamped);
    setMonthlyInput(String(clamped));
    onInteract?.(planId, clamped);
  };

  return (
    <div className="bg-white border border-[#DDD8D0] rounded-2xl p-6 sm:p-8 md:p-10 shadow-xs space-y-8">
      <div className="grid lg:grid-cols-12 gap-8 items-center">
        {/* Controls Column */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2">
            <span className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#7A4B33] block">
              Select Plan
            </span>
            <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Select purchase plan">
              {(["glow", "heirloom"] as PlanId[]).map((id) => {
                const plan = AYOR_PLANS[id];
                const active = planId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => handlePlanChange(id)}
                    className={`min-h-[48px] px-4 py-3 rounded-xl border text-left transition-all duration-200 cursor-pointer ${
                      active
                        ? "border-[#0E382B] bg-[#0E382B] text-white"
                        : "border-[#DDD8D0] bg-[#FAF7F2] text-[#111111] hover:border-[#0E382B]"
                    }`}
                  >
                    <span className="block font-serif text-base font-medium leading-tight">
                      {plan.shortName}
                    </span>
                    <span
                      className={`block text-[11px] mt-0.5 ${
                        active ? "text-[#EAF3DE]" : "text-[#404040]"
                      }`}
                    >
                      {plan.durationMonths} monthly instalments
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label
                htmlFor="plan-monthly-number"
                className="text-xs uppercase tracking-wider font-semibold text-[#111111]"
              >
                Monthly Instalment
              </label>
              <div className="flex items-center border border-[#DDD8D0] rounded-xl bg-white px-3 min-h-[44px] focus-within:border-[#0E382B]">
                <span className="text-sm font-medium text-[#2E2E2E] mr-1">₹</span>
                <input
                  id="plan-monthly-number"
                  name="monthlyAmount"
                  type="number"
                  min={PLAN_CALCULATOR_BOUNDS.min}
                  max={PLAN_CALCULATOR_BOUNDS.max}
                  step={PLAN_CALCULATOR_BOUNDS.step}
                  value={monthlyInput}
                  onChange={(e) => {
                    setMonthlyInput(e.target.value);
                    const n = parseInt(e.target.value, 10);
                    if (
                      Number.isFinite(n) &&
                      n >= PLAN_CALCULATOR_BOUNDS.min &&
                      n <= PLAN_CALCULATOR_BOUNDS.max
                    ) {
                      const snapped = clampPlanMonthlyAmount(n);
                      setMonthlyAmount(snapped);
                      onInteract?.(planId, snapped);
                    }
                  }}
                  onBlur={handleNumericBlur}
                  className="w-24 text-sm font-semibold text-[#111111] bg-transparent focus:outline-none"
                />
              </div>
            </div>

            <label htmlFor="plan-monthly-slider" className="sr-only">
              Monthly instalment slider from Rs 2,000 to Rs 25,000
            </label>
            <input
              id="plan-monthly-slider"
              name="monthlyAmountSlider"
              type="range"
              min={PLAN_CALCULATOR_BOUNDS.min}
              max={PLAN_CALCULATOR_BOUNDS.max}
              step={PLAN_CALCULATOR_BOUNDS.step}
              value={monthlyAmount}
              onChange={(e) => handleSliderChange(Number(e.target.value))}
              className="w-full h-2 rounded-full bg-[#EAE5DE] accent-[#0E382B] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-[#404040]">
              <span>{formatPlanINR(PLAN_CALCULATOR_BOUNDS.min)}/mo</span>
              <span>{formatPlanINR(PLAN_CALCULATOR_BOUNDS.max)}/mo</span>
            </div>
          </div>
        </div>

        {/* Summary Output Column */}
        <div className="lg:col-span-6 bg-[#FAF7F2] border border-[#EAE5DE] rounded-2xl p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-[#EAE5DE] rounded-xl p-4 space-y-1">
              <p className="text-[11px] uppercase tracking-wider text-[#404040] font-semibold">
                You pay
              </p>
              <p className="font-serif text-2xl text-[#111111] font-medium tabular-nums">
                {formatPlanINR(animPay)}
              </p>
              <p className="text-[11px] text-[#404040]">
                {summary.months} × {formatPlanINR(summary.monthlyAmount)}
              </p>
            </div>

            <div className="bg-white border border-[#EAE5DE] rounded-xl p-4 space-y-1">
              <p className="text-[11px] uppercase tracking-wider text-[#7A4B33] font-semibold">
                Ayor adds
              </p>
              <p className="font-serif text-2xl text-[#0E382B] font-medium tabular-nums">
                {formatPlanINR(animBonus)}
              </p>
              <p className="text-[11px] text-[#404040]">
                {planId === "glow" ? "100% of 1st instalment" : "50% of 1st instalment"}
              </p>
            </div>

            <div className="bg-[#0E382B] border border-[#0E382B] rounded-xl p-4 space-y-1 text-white">
              <p className="text-[11px] uppercase tracking-wider text-[#EAF3DE] font-semibold">
                Your jewellery credit
              </p>
              <p className="font-serif text-2xl text-white font-medium tabular-nums">
                {formatPlanINR(animCredit)}
              </p>
              <p className="text-[11px] text-[#EAF3DE]">Redeemable on any piece</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <p className="text-xs text-[#2E2E2E]">
              Bonus applies to making charges and diamond value.{" "}
              <Link href="/plans/terms" className="underline font-semibold text-[#0E382B]">
                See terms.
              </Link>
            </p>
            <Link
              href={`/plans/enroll?plan=${planId}&amount=${summary.monthlyAmount}`}
              className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0E382B] hover:bg-[#144636] text-white text-xs uppercase tracking-wider font-semibold transition-colors duration-200 whitespace-nowrap"
            >
              Start my plan
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
