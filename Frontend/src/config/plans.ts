export type PlanId = "glow" | "heirloom";

export interface PlanDefinition {
  id: PlanId;
  name: string;
  shortName: string;
  tagline: string;
  durationMonths: number;
  bonusMultiplier: number; // 1.0 = 1 full instalment, 0.5 = 50% of first instalment
  bonusDescription: string;
  exampleMonthlyINR: number;
  bestFor: string;
  ctaHref: string;
  isMainPlan?: boolean;
}

export const PLAN_TAGLINE = "Start small. Sparkle forever.";
export const PLAN_TERMS_VERSION = "2026-v1.0";
export const PLAN_TERMS_LAST_UPDATED = "December 21, 2026";

export const PLAN_CALCULATOR_BOUNDS = {
  min: 2000,
  max: 25000,
  step: 1000,
  defaultAmount: 5000,
} as const;

export const AYOR_PLANS: Record<PlanId, PlanDefinition> = {
  glow: {
    id: "glow",
    name: "Ayor Glow Plan",
    shortName: "Glow Plan",
    tagline: PLAN_TAGLINE,
    durationMonths: 10,
    bonusMultiplier: 1.0,
    bonusDescription: "10 monthly instalments; Ayor adds 1 full instalment as bonus.",
    exampleMonthlyINR: 5000,
    bestFor: "Planned purchases and engagement rings",
    ctaHref: "/plans/enroll?plan=glow",
    isMainPlan: true,
  },
  heirloom: {
    id: "heirloom",
    name: "Ayor Heirloom Gift",
    shortName: "Heirloom Gift",
    tagline: PLAN_TAGLINE,
    durationMonths: 6,
    bonusMultiplier: 0.5,
    bonusDescription: "6 monthly instalments; Ayor adds a bonus equal to 50% of the first instalment.",
    exampleMonthlyINR: 5000,
    bestFor: "Birthdays, anniversaries and gifts",
    ctaHref: "/plans/enroll?plan=heirloom",
    isMainPlan: false,
  },
};

export interface PlanCalculationResult {
  planId: PlanId;
  planName: string;
  months: number;
  monthlyAmount: number;
  youPay: number;
  ayorAdds: number;
  totalCredit: number;
}

export function clampPlanMonthlyAmount(amount: number): number {
  if (!Number.isFinite(amount)) return PLAN_CALCULATOR_BOUNDS.defaultAmount;
  const clamped = Math.min(
    PLAN_CALCULATOR_BOUNDS.max,
    Math.max(PLAN_CALCULATOR_BOUNDS.min, amount)
  );
  return Math.round(clamped / PLAN_CALCULATOR_BOUNDS.step) * PLAN_CALCULATOR_BOUNDS.step;
}

export function calculatePlanSummary(
  planId: PlanId,
  rawMonthlyAmount: number
): PlanCalculationResult {
  const plan = AYOR_PLANS[planId] || AYOR_PLANS.glow;
  const monthlyAmount = clampPlanMonthlyAmount(rawMonthlyAmount);
  const youPay = monthlyAmount * plan.durationMonths;
  const ayorAdds = Math.round(monthlyAmount * plan.bonusMultiplier);
  const totalCredit = youPay + ayorAdds;

  return {
    planId: plan.id,
    planName: plan.name,
    months: plan.durationMonths,
    monthlyAmount,
    youPay,
    ayorAdds,
    totalCredit,
  };
}

export function formatPlanINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export const PLAN_FAQ_ITEMS: { question: string; answer: string }[] = [
  {
    question: "What is the difference between the two plans?",
    answer:
      "The Glow Plan runs 10 months and adds one full instalment as a bonus. The Heirloom Gift runs 6 months and adds 50% of your first instalment.",
  },
  {
    question: "Can I buy anything from Ayor?",
    answer:
      "Yes. You can use your credit on any Ayor piece, including a ring you design in our customiser.",
  },
  {
    question: "Does the bonus apply to gold?",
    answer:
      "The bonus applies to making charges and diamond value. It does not apply to the gold value or GST.",
  },
  {
    question: "What if I do not buy within a year?",
    answer:
      "We refund what you paid, without the bonus, to your bank account.",
  },
  {
    question: "Can I stop early?",
    answer:
      "Yes. Ask in writing and we refund what you paid, without the bonus.",
  },
  {
    question: "Why do you need my ID and bank details?",
    answer:
      "Ayor is not a bank. We verify your identity and need your bank details to send any refund safely.",
  },
  {
    question: "Does my price get locked?",
    answer:
      "No. Jewellery is priced at the gold rate and diamond cost on the day you buy.",
  },
  {
    question: "Can I gift a plan?",
    answer:
      "Yes. Choose the Heirloom Gift and add the recipient's name and mobile number.",
  },
];
