import type { Metadata } from "next";
import PlansShowcaseClient from "@/components/PlansShowcaseClient";
import { PLAN_TAGLINE } from "@/config/plans";
import { getCategoryOgImage, SITE_CONFIG } from "@/lib/config/site";

export const metadata: Metadata = {
  title: `Ayor Plans — ${PLAN_TAGLINE}`,
  description:
    "Save a little every month with the Ayor Glow Plan (10 months + 1 bonus instalment) or Ayor Heirloom Gift (6 months + 50% bonus). Redeemable on any Ayor piece.",
  alternates: { canonical: "/plans" },
  openGraph: {
    title: `Ayor Glow Plan & Heirloom Gift | ${SITE_CONFIG.brandName}`,
    description:
      "Start small. Sparkle forever. Advance-purchase plans with transparent bonus credit on making charges and diamond value.",
    url: "/plans",
    images: [
      {
        url: getCategoryOgImage("solitaires"),
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "Ayor Glow Plan and Heirloom Gift",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `Ayor Plans — ${PLAN_TAGLINE}`,
    description:
      "Save a little every month. Ayor adds a bonus. Choose your piece when you are ready.",
    images: [getCategoryOgImage("solitaires")],
  },
};

export default function PlansPage() {
  return <PlansShowcaseClient />;
}
