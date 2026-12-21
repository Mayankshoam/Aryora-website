"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  ChevronDown,
  Lock,
  RotateCcw,
  ShieldCheck,
  Truck,
} from "lucide-react";
import Breadcrumbs from "@/components/Breadcrumbs";
import PlanCalculator from "@/components/PlanCalculator";
import { trackEvent } from "@/lib/analytics/events";
import {
  AYOR_PLANS,
  PLAN_FAQ_ITEMS,
  PLAN_TAGLINE,
  PlanId,
  calculatePlanSummary,
  formatPlanINR,
} from "@/config/plans";

const HOW_IT_WORKS_STEPS = [
  {
    num: "01",
    title: "Choose a plan and monthly amount",
    detail:
      "Select the 10-month Ayor Glow Plan or 6-month Ayor Heirloom Gift, starting from ₹2,000 per month.",
  },
  {
    num: "02",
    title: "Share ID and bank details to enrol securely",
    detail:
      "Provide a photo ID for verification and your bank details strictly for safe refunds if needed.",
  },
  {
    num: "03",
    title: "Pay monthly by UPI, card or net banking",
    detail:
      "Complete each monthly instalment comfortably online with clear reminders on your due date.",
  },
  {
    num: "04",
    title: "Choose jewellery and redeem credit including bonus",
    detail:
      "Redeem your paid amount plus Ayor's bonus across any ready-to-ship piece or bespoke 3D ring.",
  },
];

const CLEAR_TERMS = [
  {
    title: "No interest, no hidden fees",
    detail: "Your instalments stay 100% intact toward your future jewellery credit.",
  },
  {
    title: "Full refund of what you paid if you do not buy within 1 year (without bonus)",
    detail: "Sent safely back to your registered bank account with no deductions.",
  },
  {
    title: "Your ID and bank details are encrypted and used only for verification and refunds",
    detail: "Protected with AES-256-GCM encryption and private storage.",
  },
];

export default function PlansShowcaseClient() {
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const glowExample = calculatePlanSummary("glow", 5000);
  const heirloomExample = calculatePlanSummary("heirloom", 5000);

  useEffect(() => {
    trackEvent("plan_page_view", { page: "/plans" });
  }, []);

  const scrollToPlans = () => {
    const el = document.getElementById("plan-cards");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="max-w-content mx-auto px-4 sm:px-6 md:px-8 py-8 md:py-14 space-y-16 md:space-y-24">
      <Breadcrumbs items={[{ label: "Ayor Plans" }]} />

      {/* 1. Hero */}
      <section className="grid lg:grid-cols-12 gap-8 items-center bg-[#FAF7F2] border border-[#DDD8D0] rounded-2xl p-6 sm:p-10 md:p-14">
        <div className="lg:col-span-9 space-y-5">
          <p className="text-[11px] uppercase tracking-[0.24em] font-semibold text-[#7A4B33]">
            Ayor Advance-Purchase Plans
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl text-[#111111] font-medium leading-tight">
            {PLAN_TAGLINE}
          </h1>
          <p className="text-sm sm:text-base text-[#2E2E2E] leading-relaxed max-w-[70ch]">
            Save a little every month. Ayor adds a bonus. Choose your piece when you are ready.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={scrollToPlans}
              className="inline-flex items-center justify-center min-h-[48px] px-7 py-3 rounded-xl bg-[#0E382B] hover:bg-[#144636] text-white text-xs uppercase tracking-[0.16em] font-semibold transition-colors duration-200 cursor-pointer"
            >
              Choose your plan
            </button>
          </div>
        </div>
      </section>

      {/* 2. Plan Cards */}
      <section id="plan-cards" aria-labelledby="plan-cards-heading" className="space-y-8 scroll-mt-24">
        <div className="max-w-[70ch] space-y-2">
          <p className="text-[11px] uppercase tracking-[0.22em] font-semibold text-[#7A4B33]">
            Two Restrained Ways to Plan
          </p>
          <h2 id="plan-cards-heading" className="font-serif text-3xl md:text-4xl text-[#111111]">
            Choose the rhythm that fits your occasion
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {(["glow", "heirloom"] as PlanId[]).map((id) => {
            const plan = AYOR_PLANS[id];
            const example = id === "glow" ? glowExample : heirloomExample;
            const isGlow = id === "glow";
            return (
              <article
                key={plan.id}
                className={`rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6 transition-shadow duration-200 ${
                  isGlow
                    ? "bg-white border-2 border-[#0E382B] shadow-sm"
                    : "bg-white border border-[#DDD8D0]"
                }`}
              >
                <div className="space-y-4">
                  <div className="space-y-1">
                    <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#7A4B33]">
                      {plan.durationMonths} Monthly Instalments
                    </p>
                    <h3 className="font-serif text-2xl sm:text-3xl text-[#111111] font-medium">
                      {plan.name}
                    </h3>
                  </div>

                  <p className="text-sm text-[#2E2E2E] leading-relaxed max-w-[70ch]">
                    {plan.bonusDescription}
                  </p>

                  <div className="bg-[#FAF7F2] border border-[#EAE5DE] rounded-xl p-4 space-y-1">
                    <p className="text-[11px] uppercase tracking-wider font-semibold text-[#404040]">
                      Example at {formatPlanINR(5000)}/month
                    </p>
                    <p className="text-sm font-medium text-[#111111]">
                      {formatPlanINR(example.youPay)} paid + {formatPlanINR(example.ayorAdds)} bonus ={" "}
                      <strong className="text-[#0E382B] font-semibold">
                        {formatPlanINR(example.totalCredit)} credit
                      </strong>
                    </p>
                  </div>

                  <p className="text-xs text-[#2E2E2E]">
                    <span className="font-semibold text-[#111111]">Best for:</span> {plan.bestFor}
                  </p>
                </div>

                <Link
                  href={plan.ctaHref}
                  onClick={() => trackEvent("plan_card_click", { plan_id: plan.id })}
                  className={`inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-xl text-xs uppercase tracking-[0.16em] font-semibold transition-colors duration-200 ${
                    isGlow
                      ? "bg-[#0E382B] hover:bg-[#144636] text-white"
                      : "border border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-white"
                  }`}
                >
                  Start my plan
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3. Interactive Calculator */}
      <section aria-labelledby="calculator-heading" className="space-y-6">
        <div className="max-w-[70ch] space-y-2">
          <p className="text-[11px] uppercase tracking-[0.22em] font-semibold text-[#7A4B33]">
            Plan Calculator
          </p>
          <h2 id="calculator-heading" className="font-serif text-3xl md:text-4xl text-[#111111]">
            Estimate your jewellery credit
          </h2>
        </div>

        <PlanCalculator
          onInteract={(planId, monthlyAmount) =>
            trackEvent("plan_calculator_use", {
              plan_id: planId,
              monthly_amount: monthlyAmount,
            })
          }
        />
      </section>

      {/* 4. How It Works */}
      <section aria-labelledby="how-it-works-heading" className="space-y-8">
        <div className="max-w-[70ch] space-y-2">
          <p className="text-[11px] uppercase tracking-[0.22em] font-semibold text-[#7A4B33]">
            Simple &amp; Transparent
          </p>
          <h2 id="how-it-works-heading" className="font-serif text-3xl md:text-4xl text-[#111111]">
            How it works
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {HOW_IT_WORKS_STEPS.map((step) => (
            <div
              key={step.num}
              className="bg-white border border-[#EAE5DE] rounded-2xl p-6 space-y-3"
            >
              <span className="font-serif text-2xl text-[#7A4B33] font-medium block">
                {step.num}
              </span>
              <h3 className="font-serif text-xl text-[#111111] leading-snug">{step.title}</h3>
              <p className="text-xs sm:text-sm text-[#2E2E2E] leading-relaxed">{step.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Trust Strip */}
      <section
        aria-label="Ayor quality and service assurances"
        className="bg-[#FAF7F2] border border-[#DDD8D0] rounded-2xl p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-start gap-3">
            <Award size={20} className="text-[#108474] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-xs sm:text-sm font-medium text-[#111111]">
              IGI-certified lab-grown diamonds
            </p>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck size={20} className="text-[#108474] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-xs sm:text-sm font-medium text-[#111111]">
              BIS-hallmarked 18K gold with HUID
            </p>
          </div>
          <div className="flex items-start gap-3">
            <RotateCcw size={20} className="text-[#108474] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-xs sm:text-sm font-medium text-[#111111]">
              Lifetime exchange and buyback with diamond value credited at 100%
            </p>
          </div>
          <div className="flex items-start gap-3">
            <Truck size={20} className="text-[#108474] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-xs sm:text-sm font-medium text-[#111111]">
              Free insured delivery across India
            </p>
          </div>
        </div>
      </section>

      {/* 6. Clear-Terms Strip */}
      <section aria-labelledby="clear-terms-heading" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-[11px] uppercase tracking-[0.22em] font-semibold text-[#7A4B33]">
              Plain-Language Clarity
            </p>
            <h2 id="clear-terms-heading" className="font-serif text-3xl text-[#111111]">
              Clear terms before you begin
            </h2>
          </div>
          <Link
            href="/plans/terms"
            className="inline-flex items-center min-h-[44px] text-xs uppercase tracking-wider font-semibold text-[#0E382B] underline"
          >
            Read full terms and conditions
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {CLEAR_TERMS.map((fact) => (
            <div
              key={fact.title}
              className="bg-white border border-[#DDD8D0] rounded-2xl p-6 space-y-2"
            >
              <div className="flex items-start gap-2.5">
                <Lock size={16} className="text-[#0E382B] shrink-0 mt-1" aria-hidden="true" />
                <h3 className="font-serif text-lg text-[#111111] leading-snug">{fact.title}</h3>
              </div>
              <p className="text-xs text-[#2E2E2E] leading-relaxed">{fact.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 7. FAQ Preview */}
      <section aria-labelledby="faq-preview-heading" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-[11px] uppercase tracking-[0.22em] font-semibold text-[#7A4B33]">
              Common Questions
            </p>
            <h2 id="faq-preview-heading" className="font-serif text-3xl text-[#111111]">
              Frequently asked questions
            </h2>
          </div>
          <Link
            href="/plans/faq"
            className="inline-flex items-center min-h-[44px] text-xs uppercase tracking-wider font-semibold text-[#0E382B] underline"
          >
            View all plan FAQs
          </Link>
        </div>

        <div className="divide-y divide-[#DDD8D0] border-y border-[#DDD8D0]">
          {PLAN_FAQ_ITEMS.slice(0, 4).map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={item.question}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="w-full min-h-[48px] py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="font-serif text-lg sm:text-xl text-[#111111]">
                    {item.question}
                  </span>
                  <ChevronDown
                    size={18}
                    className={`shrink-0 text-[#404040] transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="pb-5 text-xs sm:text-sm text-[#2E2E2E] leading-relaxed max-w-[70ch]">
                    {item.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 8. Closing Call to Action */}
      <section className="bg-[#FAF7F2] border border-[#DDD8D0] rounded-2xl p-8 sm:p-12 text-center space-y-5">
        <h2 className="font-serif text-3xl sm:text-4xl text-[#111111] font-medium">
          {PLAN_TAGLINE}
        </h2>
        <p className="text-xs sm:text-sm text-[#2E2E2E] max-w-[58ch] mx-auto leading-relaxed">
          Begin your Ayor Glow Plan or Heirloom Gift online in minutes and redeem across our fine jewellery and custom 3D studio.
        </p>
        <div>
          <Link
            href="/plans/enroll"
            className="inline-flex items-center justify-center min-h-[48px] px-8 py-3 rounded-xl bg-[#0E382B] hover:bg-[#144636] text-white text-xs uppercase tracking-[0.16em] font-semibold transition-colors duration-200"
          >
            Start my plan
          </Link>
        </div>
      </section>
    </div>
  );
}
