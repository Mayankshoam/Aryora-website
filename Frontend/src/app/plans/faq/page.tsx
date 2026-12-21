import type { Metadata } from "next";
import PlanFaqClient from "@/components/PlanFaqClient";
import { PLAN_FAQ_ITEMS } from "@/config/plans";
import { getCategoryOgImage, SITE_CONFIG } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Ayor Plans — Frequently Asked Questions",
  description:
    "Answers to common questions about the Ayor Glow Plan, Ayor Heirloom Gift, bonus applicability, one-year refund rule, and KYC security.",
  alternates: { canonical: "/plans/faq" },
  openGraph: {
    title: `Ayor Plans FAQ | ${SITE_CONFIG.brandName}`,
    description:
      "Clear answers on the Ayor Glow Plan and Ayor Heirloom Gift.",
    url: "/plans/faq",
    images: [{ url: getCategoryOgImage("solitaires"), width: 1200, height: 630, type: "image/jpeg" }],
  },
};

export default function PlanFaqPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: PLAN_FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <PlanFaqClient />
    </>
  );
}
