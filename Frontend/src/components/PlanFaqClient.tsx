"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import Breadcrumbs from "@/components/Breadcrumbs";
import {
  PLAN_FAQ_ITEMS,
  PLAN_TAGLINE,
  PLAN_TERMS_LAST_UPDATED,
  PLAN_TERMS_VERSION,
} from "@/config/plans";

export default function PlanFaqClient() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="max-w-content mx-auto px-4 sm:px-6 md:px-8 py-8 md:py-16 space-y-10">
      <Breadcrumbs
        items={[
          { label: "Ayor Plans", href: "/plans" },
          { label: "FAQ" },
        ]}
      />

      <header className="max-w-[70ch] space-y-3 border-b border-[#DDD8D0] pb-6">
        <p className="text-[11px] uppercase tracking-[0.22em] font-semibold text-[#7A4B33]">
          {PLAN_TAGLINE}
        </p>
        <h1 className="font-serif text-3xl sm:text-5xl text-[#111111] font-medium leading-tight">
          Ayor Plans — Frequently Asked Questions
        </h1>
        <div className="flex flex-wrap gap-4 text-xs text-[#404040] pt-1">
          <span>Last updated: {PLAN_TERMS_LAST_UPDATED}</span>
          <span aria-hidden="true">·</span>
          <span>Terms version: {PLAN_TERMS_VERSION}</span>
        </div>
      </header>

      <div className="max-w-[70ch] divide-y divide-[#DDD8D0] border-y border-[#DDD8D0]">
        {PLAN_FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIdx === idx;
          const panelId = `plan-faq-panel-${idx}`;
          const btnId = `plan-faq-btn-${idx}`;
          return (
            <div key={item.question}>
              <h2 className="m-0">
                <button
                  id={btnId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full min-h-[48px] py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="font-serif text-lg sm:text-xl text-[#111111] font-medium">
                    {item.question}
                  </span>
                  <ChevronDown
                    size={18}
                    aria-hidden="true"
                    className={`shrink-0 text-[#404040] transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </h2>
              <div
                id={panelId}
                role="region"
                aria-labelledby={btnId}
                hidden={!isOpen}
                className="pb-5"
              >
                <p className="text-xs sm:text-sm text-[#2E2E2E] leading-relaxed">{item.answer}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="max-w-[70ch] flex flex-wrap gap-3 pt-2">
        <Link
          href="/plans/enroll"
          className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-xl bg-[#0E382B] hover:bg-[#144636] text-white text-xs uppercase tracking-wider font-semibold transition-colors"
        >
          Start my plan
        </Link>
        <Link
          href="/plans/terms"
          className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-xl border border-[#DDD8D0] bg-white hover:border-[#0E382B] text-[#111111] text-xs uppercase tracking-wider font-semibold transition-colors"
        >
          Read Terms and Conditions
        </Link>
      </div>
    </div>
  );
}
