/**
 * AYOR Site, Contact, and Media Configuration.
 * Policy definitions live in `@/config/policies` and are re-exported here.
 * Environment variables override defaults without requiring code changes.
 */
import {
  EXCHANGE_POLICY,
  BUYBACK_POLICY,
  SHIPPING_POLICY,
  METAL_PURITY,
  SILVER_PURITY_LABEL,
  POLICY_CONFIG,
  TRUST_STRIP_ITEMS,
} from "@/config/policies";

export {
  EXCHANGE_POLICY,
  BUYBACK_POLICY,
  SHIPPING_POLICY,
  METAL_PURITY,
  SILVER_PURITY_LABEL,
  POLICY_CONFIG,
  TRUST_STRIP_ITEMS,
};

const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.SITE_URL ||
  "https://aryora-website-d3sv.vercel.app";

export const SITE_URL = rawSiteUrl.replace(/\/+$/, "");

export const CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL ||
  process.env.CONTACT_EMAIL ||
  "aryora.legacy@hotmail.com";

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

export const CONTACT_PHONE =
  process.env.NEXT_PUBLIC_CONTACT_PHONE ||
  process.env.CONTACT_PHONE ||
  WHATSAPP_DISPLAY;

const CONTACT_PHONE_DIGITS = CONTACT_PHONE.replace(/\D/g, "") || WHATSAPP_NUMBER_RAW;

export const SITE_CONFIG = {
  brandName: "Ayor",
  brandLegalName: "Ayor Fine Jewellery",
  tagline: "Light. Legacy. You.",
  city: "Lucknow, Uttar Pradesh, India",
  address: "Ayor Fine Jewellery Studio, Hazratganj / Aliganj, Lucknow, UP 226001",
  siteUrl: SITE_URL,
  contactEmail: CONTACT_EMAIL,
  phoneDisplay: CONTACT_PHONE,
  phoneHref: `tel:+${CONTACT_PHONE_DIGITS}`,
  whatsappRaw: WHATSAPP_NUMBER_RAW,
  whatsappDisplay: WHATSAPP_DISPLAY,
  instagramUrl: "https://instagram.com/ayorjewellery",
  instagramHandle: "@ayorjewellery",
  defaultOgImage: "/og/ayor-default.jpg",
  policy: POLICY_CONFIG,
  silverPurityLabel: SILVER_PURITY_LABEL,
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

