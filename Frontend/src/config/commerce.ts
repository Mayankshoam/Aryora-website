// Changing these values changes EMI assumptions shown to customers. Confirm with the owner.

/**
 * AYOR Conversion & Financing Configuration.
 * Centralizes EMI interest assumptions, tenures, and official certificate verification portals.
 */

const parsedEnvRate = Number(process.env.NEXT_PUBLIC_EMI_INTEREST_RATE);
const DEFAULT_EMI_RATE_PERCENT =
  Number.isFinite(parsedEnvRate) && parsedEnvRate >= 0 ? parsedEnvRate : 14;

export const EMI_CONFIG = {
  /**
   * Indicative reducing-balance annual interest rate (% p.a.).
   * Default assumed at 14% p.a. unless overridden via NEXT_PUBLIC_EMI_INTEREST_RATE.
   */
  annualInterestRatePercent: DEFAULT_EMI_RATE_PERCENT,
  tenuresMonths: [3, 6, 9, 12] as const,
  defaultTenureMonths: 12,
  minEligibleAmountINR: 3000,
  getAssumptionText(ratePercent: number = DEFAULT_EMI_RATE_PERCENT): string {
    return ratePercent === 0
      ? "Assumed 0% no-cost illustrative split; subject to issuing bank minimum order & approval."
      : `Indicative EMI calculated at ${ratePercent}% p.a. (reducing balance); exact bank/card issuer interest and fees apply at checkout.`;
  },
} as const;

export function calculateMonthlyEmi(
  principalINR: number,
  months: number = EMI_CONFIG.defaultTenureMonths,
  annualRatePercent: number = EMI_CONFIG.annualInterestRatePercent
): {
  monthlyEmi: number;
  totalPayable: number;
  totalInterest: number;
  months: number;
  annualRatePercent: number;
} {
  const safePrincipal = Math.max(0, Math.round(principalINR));
  const safeMonths = Math.max(1, Math.round(months));
  if (safePrincipal === 0) {
    return {
      monthlyEmi: 0,
      totalPayable: 0,
      totalInterest: 0,
      months: safeMonths,
      annualRatePercent,
    };
  }

  if (annualRatePercent <= 0) {
    const monthly = Math.round(safePrincipal / safeMonths);
    return {
      monthlyEmi: monthly,
      totalPayable: safePrincipal,
      totalInterest: 0,
      months: safeMonths,
      annualRatePercent: 0,
    };
  }

  const monthlyRate = annualRatePercent / 12 / 100;
  const factor = Math.pow(1 + monthlyRate, safeMonths);
  const emi = Math.round((safePrincipal * monthlyRate * factor) / (factor - 1));
  const totalPayable = emi * safeMonths;
  const totalInterest = Math.max(0, totalPayable - safePrincipal);

  return {
    monthlyEmi: emi,
    totalPayable,
    totalInterest,
    months: safeMonths,
    annualRatePercent,
  };
}

export const IGI_VERIFICATION_CONFIG = {
  portalUrl: "https://www.igi.org/verify-your-report/",
  portalLabel: "Verify Report on Official IGI.org",
  disclaimer:
    "Always verify physical or laser-inscribed diamond dossiers directly against the International Gemological Institute (IGI) registry.",
} as const;

export const REFERRAL_CONFIG = {
  enabled: process.env.NEXT_PUBLIC_ENABLE_REFERRAL_PROGRAM === "true",
  headline: "Invite a Friend to Ayor",
  description:
    "Share your private invitation link with friends & family exploring IGI-certified lab-grown diamond jewellery.",
} as const;
