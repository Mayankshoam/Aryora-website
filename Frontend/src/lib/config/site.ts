/**
 * AYOR Single Source of Truth: Site URL, Contact, WhatsApp, and Store Policies.
 * Environment variables override defaults without requiring code changes.
 */

const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.SITE_URL ||
  "https://aryora-website-d3sv.vercel.app";

export const SITE_URL = rawSiteUrl.replace(/\/+$/, "");

export const CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL ||
  process.env.CONTACT_EMAIL ||
  "ayor.legacy@hotmail.com";

export const WHATSAPP_NUMBER_RAW = (
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ||
  process.env.WHATSAPP_NUMBER ||
  "918808828646"
).replace(/\D/g, "");

export const WHATSAPP_DISPLAY =
  process.env.NEXT_PUBLIC_WHATSAPP_DISPLAY ||
  (WHATSAPP_NUMBER_RAW.startsWith("91") && WHATSAPP_NUMBER_RAW.length === 12
    ? `+91 ${WHATSAPP_NUMBER_RAW.slice(2)}`
    : `+${WHATSAPP_NUMBER_RAW}`);

export const POLICY_CONFIG = {
  returnWindowDays: 7,
  returnShortTitle: "7-Day Exchange & Moneyback",
  returnFullTitle: "7-Day Exchange & Full-Value Moneyback Policy",
  returnSummary: "100% full-value moneyback or exchange within 7 days of delivery",
  returnEligibility:
    "Unworn, unused pieces in original tamper-evident presentation box with authenticity tags & IGI dossier intact.",
  buybackTitle: "Lifetime Exchange & Buyback",
  buybackSummary: "Guaranteed full-value exchange & buyback policy",
  dispatchWindow: "24–48h Dispatch",
  refundInitiationWindow: "48h Fast Refund",
  refundCreditTimeline: "5–7 business days",
  warrantyMonths: 6,
  insuredShippingTitle: "Free Insured Transit",
  insuredShippingSummary: "Pan-India doorstep delivery via BlueDart / BVC",
} as const;

export const TRUST_STRIP_ITEMS = [
  {
    title: "100% IGI Certified",
    desc: "Laser-inscribed independent dossier with every diamond",
    badge: "100% IGI",
    icon: "Award",
  },
  {
    title: POLICY_CONFIG.returnShortTitle,
    desc: POLICY_CONFIG.returnSummary,
    badge: `${POLICY_CONFIG.returnWindowDays} Days`,
    icon: "RotateCcw",
  },
  {
    title: POLICY_CONFIG.buybackTitle,
    desc: POLICY_CONFIG.buybackSummary,
    badge: "Full Value",
    icon: "ShieldCheck",
  },
  {
    title: "Hallmarked 18K & 925",
    desc: "BIS 750 HUID gold & certified 925 sterling silver",
    badge: "BIS 750",
    icon: "CheckCircle",
  },
] as const;

export const SITE_CONFIG = {
  brandName: "Ayor",
  brandLegalName: "Ayor Fine Jewellery",
  tagline: "Light. Legacy. You.",
  city: "Lucknow, Uttar Pradesh, India",
  address: "Ayor Fine Jewellery Studio, Hazratganj / Aliganj, Lucknow, UP 226001",
  siteUrl: SITE_URL,
  contactEmail: CONTACT_EMAIL,
  phoneDisplay: WHATSAPP_DISPLAY,
  phoneHref: `tel:+${WHATSAPP_NUMBER_RAW}`,
  whatsappRaw: WHATSAPP_NUMBER_RAW,
  whatsappDisplay: WHATSAPP_DISPLAY,
  instagramUrl: "https://instagram.com/ayorjewellery",
  instagramHandle: "@ayorjewellery",
  defaultOgImage: "/og/ayor-default.png",
  policy: POLICY_CONFIG,
} as const;

export function getAbsoluteUrl(path = "/"): string {
  if (!path) return SITE_URL;
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

export function getWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER_RAW}?text=${encodeURIComponent(message)}`;
}

const CATEGORY_OG_IMAGES: Record<string, string> = {
  all: "/og/shop-all.jpg",
  rings: "/og/cat-rings.jpg",
  earrings: "/og/cat-earrings.jpg",
  pendants: "/og/cat-pendants.jpg",
  necklaces: "/og/cat-necklaces.jpg",
  bracelets: "/og/cat-bracelets.jpg",
  mangalsutras: "/og/cat-mangalsutras.jpg",
  "anklets & payal": "/og/cat-anklets.jpg",
  anklets: "/og/cat-anklets.jpg",
  solitaires: "/og/cat-solitaires.jpg",
  solitaire: "/og/cat-solitaires.jpg",
  bridal: "/og/cat-bridal.jpg",
  everyday: "/og/cat-bracelets.jpg",
  "anti-tarnish": "/og/cat-anti-tarnish.jpg",
  "anti-tarnish jewellery": "/og/cat-anti-tarnish.jpg",
};

export function getCategoryOgImage(category?: string): string {
  if (!category) return "/og/shop-all.jpg";
  const key = category.trim().toLowerCase();
  return CATEGORY_OG_IMAGES[key] || "/og/shop-all.jpg";
}

