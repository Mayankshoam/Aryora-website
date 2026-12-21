import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import {
  PLAN_TAGLINE,
  PLAN_TERMS_LAST_UPDATED,
  PLAN_TERMS_VERSION,
} from "@/config/plans";
import { getCategoryOgImage, SITE_CONFIG } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Ayor Plans — Terms and Conditions",
  description:
    "Read the full Terms and Conditions for the Ayor Glow Plan and Ayor Heirloom Gift, including bonus scope, one-year refund rules, and DPDP data protection.",
  alternates: { canonical: "/plans/terms" },
  openGraph: {
    title: `Ayor Plans Terms and Conditions | ${SITE_CONFIG.brandName}`,
    description:
      "Clear terms for Ayor Glow Plan and Ayor Heirloom Gift advance-purchase plans.",
    url: "/plans/terms",
    images: [{ url: getCategoryOgImage("solitaires"), width: 1200, height: 630, type: "image/jpeg" }],
  },
};

const TERMS_CLAUSES = [
  {
    num: "1.",
    title: "Who we are.",
    body: 'The Ayor Glow Plan and Ayor Heirloom Gift (the "Plans") are advance-purchase plans offered by Ayor Fine Jewellery [legal entity name, address, GSTIN]. Ayor is not a bank or a non-banking financial company. The Plans are not deposits, investments or savings accounts, and they earn no interest.',
  },
  {
    num: "2.",
    title: "Eligibility.",
    body: "The customer must be an Indian resident aged 18 or above, and must give a valid photo ID and bank account details to enrol.",
  },
  {
    num: "3.",
    title: "Ayor Glow Plan.",
    body: "The customer pays 10 monthly instalments of a fixed amount, from Rs [minimum] to Rs [maximum]. After the 10th instalment, Ayor adds a bonus equal to one instalment.",
  },
  {
    num: "4.",
    title: "Ayor Heirloom Gift.",
    body: "The customer pays 6 monthly instalments of a fixed amount, from Rs [minimum] to Rs [maximum]. After the 6th instalment, Ayor adds a bonus equal to 50% of the first instalment.",
  },
  {
    num: "5.",
    title: "Bonus.",
    body: "The bonus is a credit that applies only to the making charges and diamond value of a purchase. It does not apply to the gold value or to GST, and it has no cash value. [Confirm this scope.]",
  },
  {
    num: "6.",
    title: "Payments.",
    body: "Instalments are due on the same date each month and can be paid by UPI, card or net banking. Cash payments are not accepted. A grace period of [15] days applies to each instalment.",
  },
  {
    num: "7.",
    title: "Redeeming.",
    body: "After the final instalment, the customer may redeem the paid amount plus bonus on any Ayor product, including custom designs, at the price and gold rate on the day of purchase. If the purchase costs more than the credit, the customer pays the difference.",
  },
  {
    num: "8.",
    title: "One-year rule and refund.",
    body: "If the customer has not made a purchase within 1 year of the first instalment, Ayor refunds the amount paid, without any bonus, to the customer's bank account within [7 to 10] working days.",
  },
  {
    num: "9.",
    title: "Early exit.",
    body: "A customer may cancel at any time and receive a refund of the amount paid, without any bonus, within [7 to 10] working days of a written request.",
  },
  {
    num: "10.",
    title: "Missed instalments.",
    body: "If instalments stop after the grace period, the Plan is treated as incomplete. The customer may redeem the amount paid without the bonus, or take a refund as in clause 9. [Confirm this rule.]",
  },
  {
    num: "11.",
    title: "Gift plans.",
    body: "A Heirloom Gift may be bought for another person. The recipient is named at enrolment and may redeem the credit. Refunds go only to the person who paid, unless Ayor agrees otherwise in writing. [Confirm this rule.]",
  },
  {
    num: "12.",
    title: "KYC and data use.",
    body: "Ayor collects ID and bank details only to verify identity, process refunds and meet legal duties. Ayor stores them securely, uses them for no other purpose, and deletes them when no longer required by law, in line with the Digital Personal Data Protection Act, 2023.",
  },
  {
    num: "13.",
    title: "Price changes.",
    body: "Jewellery prices depend on gold rates and diamond costs on the day of purchase. The Plans do not lock any price.",
  },
  {
    num: "14.",
    title: "Changes to the Plans.",
    body: "Ayor may change or withdraw the Plans for new customers. Customers already enrolled keep the terms they enrolled on.",
  },
  {
    num: "15.",
    title: "Disputes.",
    body: "These terms follow Indian law. Courts at [Lucknow] have jurisdiction.",
  },
];

export default function PlanTermsPage() {
  return (
    <div className="max-w-content mx-auto px-4 sm:px-6 md:px-8 py-8 md:py-16 space-y-10">
      <Breadcrumbs
        items={[
          { label: "Ayor Plans", href: "/plans" },
          { label: "Terms and Conditions" },
        ]}
      />

      <header className="max-w-[70ch] space-y-3 border-b border-[#DDD8D0] pb-6">
        <p className="text-[11px] uppercase tracking-[0.22em] font-semibold text-[#7A4B33]">
          {PLAN_TAGLINE}
        </p>
        <h1 className="font-serif text-3xl sm:text-5xl text-[#111111] font-medium leading-tight">
          Terms and Conditions
        </h1>
        <div className="flex flex-wrap gap-4 text-xs text-[#404040] pt-1">
          <span>Last updated: {PLAN_TERMS_LAST_UPDATED}</span>
          <span aria-hidden="true">·</span>
          <span>Terms version: {PLAN_TERMS_VERSION}</span>
        </div>
      </header>

      <div className="max-w-[70ch] space-y-6">
        {TERMS_CLAUSES.map((clause) => (
          <section key={clause.num} className="space-y-1.5">
            <h2 className="font-serif text-xl sm:text-2xl text-[#111111] font-medium">
              {clause.num} {clause.title}
            </h2>
            <p className="text-xs sm:text-sm text-[#2E2E2E] leading-relaxed">{clause.body}</p>
          </section>
        ))}
      </div>

      <div className="max-w-[70ch] pt-6 border-t border-[#DDD8D0] flex flex-wrap gap-3">
        <Link
          href="/plans/enroll"
          className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-xl bg-[#0E382B] hover:bg-[#144636] text-white text-xs uppercase tracking-wider font-semibold transition-colors"
        >
          Start my plan
        </Link>
        <Link
          href="/plans/faq"
          className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-xl border border-[#DDD8D0] bg-white hover:border-[#0E382B] text-[#111111] text-xs uppercase tracking-wider font-semibold transition-colors"
        >
          Read Plan FAQ
        </Link>
      </div>
    </div>
  );
}
