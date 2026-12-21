// Changing these values changes customer promises. Confirm with the owner.

/**
 * AYOR Single Source of Truth for Store Policies & Metal Purity Labels.
 * Consume these constants across Trust Strip, Footer, Product Pages, Quick View,
 * Checkout, FAQ, Size Guide, Returns Policy, Emails, and Structured Data (JSON-LD).
 */

export const EXCHANGE_POLICY = {
  windowDays: 7,
  badge: "7 Days",
  shortTitle: "7-Day Easy Exchange",
  fullTitle: "7-Day Return & Exchange Policy",
  summary: "7-day return and exchange window for unworn, unused items with tags intact.",
  eligibility:
    "Unworn, unused items in original presentation box with authenticity tags, security seals & IGI dossier intact.",
  pageTitle: "Shipping, Return & Refund Policy",
  metadataTitle: "Silver Return, Refund & Exchange Policy",
  metadataDescription:
    "Official 7-day return, refund and exchange policy for AYOR 925 Sterling Silver Jewellery.",
} as const;

export const BUYBACK_POLICY = {
  // Exact existing wording preserved without adding new guarantees, calculators, or examples.
  title: "Lifetime Buyback",
  summary: "Guaranteed exchange policy",
  badge: "Lifetime",
  bridalFaqDetail:
    "All Ayor fine jewellery is protected by our transparent lifetime buyback and exchange policy based on prevailing market gold valuations and 100% diamond exchange credit.",
  bridalBenefitTitle: "Lifetime Buyback & Exchange:",
  bridalBenefitSummary:
    "Guaranteed upgrade policy on all Ayor diamond and gold components at prevailing market values.",
} as const;

export const SHIPPING_POLICY = {
  title: "Free Insured Transit",
  summary: "Pan-India doorstep delivery",
  dispatchWindow: "24–48h Dispatch",
  refundInitiationWindow: "48h Fast Refund",
  refundCreditTimeline: "5–7 business days",
} as const;

export const METAL_PURITY = {
  silver925Label: "925 Sterling Silver",
  silverFineness: "925",
  gold18kLabel: "18K BIS Hallmark 750 Gold",
  goldShortBadge: "18K Gold",
} as const;

export const SILVER_PURITY_LABEL = METAL_PURITY.silver925Label;

export const POLICY_CONFIG = {
  returnWindowDays: EXCHANGE_POLICY.windowDays,
  returnShortTitle: EXCHANGE_POLICY.shortTitle,
  returnFullTitle: EXCHANGE_POLICY.fullTitle,
  returnSummary: EXCHANGE_POLICY.summary,
  returnEligibility: EXCHANGE_POLICY.eligibility,
  buybackTitle: BUYBACK_POLICY.title,
  buybackSummary: BUYBACK_POLICY.summary,
  buybackBadge: BUYBACK_POLICY.badge,
  dispatchWindow: SHIPPING_POLICY.dispatchWindow,
  refundInitiationWindow: SHIPPING_POLICY.refundInitiationWindow,
  refundCreditTimeline: SHIPPING_POLICY.refundCreditTimeline,
  warrantyMonths: 6,
  insuredShippingTitle: SHIPPING_POLICY.title,
  insuredShippingSummary: SHIPPING_POLICY.summary,
} as const;

export const TRUST_STRIP_ITEMS = [
  {
    title: "100% IGI Certified",
    desc: "Laser-inscribed independent dossier with every diamond",
    badge: "100% IGI",
    icon: "Award",
  },
  {
    title: EXCHANGE_POLICY.shortTitle,
    desc: EXCHANGE_POLICY.summary,
    badge: EXCHANGE_POLICY.badge,
    icon: "RotateCcw",
  },
  {
    title: BUYBACK_POLICY.title,
    desc: BUYBACK_POLICY.summary,
    badge: BUYBACK_POLICY.badge,
    icon: "ShieldCheck",
  },
  {
    title: `Hallmarked 18K & ${SILVER_PURITY_LABEL}`,
    desc: `BIS 750 HUID gold & certified ${SILVER_PURITY_LABEL}`,
    badge: "BIS 750",
    icon: "CheckCircle",
  },
] as const;
