/**
 * AYOR Business Configuration & Regulatory Constants
 */
import { SITE_CONFIG } from "./site";

export const BUSINESS_CONFIG = {
  name: "AYOR Fine Jewellery Studio",
  legalEntity: "Ayor Luxury Jewellery Private Limited",
  tagline: SITE_CONFIG.tagline,
  address: SITE_CONFIG.address,
  phone: SITE_CONFIG.phoneDisplay,
  whatsapp: SITE_CONFIG.whatsappDisplay,
  email: SITE_CONFIG.contactEmail,
  website: SITE_CONFIG.siteUrl,
  // GSTIN is left blank for now as requested
  gstin: "",
  hsnCode: "7113", // Standard Indian HSN for Fine Gold, Diamond & Silver Jewellery
  panThresholdINR: 200000, // Government of India Rule 114B mandatory PAN threshold (Rs. 2,00,000)
  welcomeDiscount: {
    code: "AYOR10",
    percent: 10,
    label: "Flat 10% Welcome Privilege",
    minOrderValue: 0,
  },
};
