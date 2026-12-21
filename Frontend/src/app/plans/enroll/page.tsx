import type { Metadata } from "next";
import PlanEnrollClient from "@/components/PlanEnrollClient";
import { PLAN_CALCULATOR_BOUNDS, PlanId, clampPlanMonthlyAmount } from "@/config/plans";
import { getCategoryOgImage, SITE_CONFIG } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Enrol in Ayor Glow Plan or Heirloom Gift",
  description:
    "Book your Ayor Glow Plan or Heirloom Gift in 3 simple steps with encrypted identity verification and transparent terms.",
  alternates: { canonical: "/plans/enroll" },
  openGraph: {
    title: `Enrol in Ayor Plans | ${SITE_CONFIG.brandName}`,
    description:
      "Start small. Sparkle forever. Complete your secure plan enrolment online.",
    url: "/plans/enroll",
    images: [{ url: getCategoryOgImage("solitaires"), width: 1200, height: 630, type: "image/jpeg" }],
  },
};

export default function PlanEnrollPage({
  searchParams = {},
}: {
  searchParams?: Record<string, string | string[] | undefined>;
}) {
  const rawPlan = Array.isArray(searchParams.plan) ? searchParams.plan[0] : searchParams.plan;
  const initialPlan: PlanId = rawPlan === "heirloom" ? "heirloom" : "glow";

  const rawAmount = Array.isArray(searchParams.amount)
    ? searchParams.amount[0]
    : searchParams.amount;
  const parsedAmount = parseInt(rawAmount || "", 10);
  const initialAmount = Number.isFinite(parsedAmount)
    ? clampPlanMonthlyAmount(parsedAmount)
    : PLAN_CALCULATOR_BOUNDS.defaultAmount;

  return <PlanEnrollClient initialPlan={initialPlan} initialAmount={initialAmount} />;
}
