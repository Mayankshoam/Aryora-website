export interface CampaignConfig {
  slug: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  description: string;
  heroImage: string;
  categoryFilter?: string;
  tagKeywords: string[];
  highlights: { title: string; detail: string }[];
  ctaLabel: string;
  ctaHref: string;
}

export const CAMPAIGNS: CampaignConfig[] = [
  {
    slug: "solitaire-edit",
    eyebrow: "Atelier Signature Campaign",
    title: "The Solitaire Edit",
    subtitle: "IGI-Certified Type IIa Lab-Grown Diamonds",
    description:
      "Hand-selected single-stone brilliance graded for optical fire, symmetric light return, and ethical provenance. Crafted in 18K BIS hallmarked gold in Lucknow.",
    heroImage: "/site/cat-solitaires.jpg",
    categoryFilter: "Solitaires",
    tagKeywords: ["solitaire", "ring", "engagement"],
    highlights: [
      { title: "Laser-Inscribed IGI Dossier", detail: "Independent grading verified on IGI.org" },
      { title: "18K BIS Hallmarked Gold", detail: "Yellow, White & Rose gold alloys" },
      { title: "Custom 3D Ring Studio", detail: "Tailor shank, halo, carat & engraving live" },
    ],
    ctaLabel: "Customize Your Solitaire",
    ctaHref: "/customize",
  },
  {
    slug: "awadhi-bridal-season",
    eyebrow: "Bridal & Trousseau 2026",
    title: "Awadhi Bridal Season",
    subtitle: "Heirloom Craft for Modern Ceremonies",
    description:
      "Regal chokers, cocktail solitaires, and layered diamond suites inspired by Lucknow's Nawabi architectural silhouettes — designed for effortless heirloom wear.",
    heroImage: "/site/cat-bridal.jpg",
    categoryFilter: "Bridal",
    tagKeywords: ["bridal", "necklace", "choker", "solitaire"],
    highlights: [
      { title: "Private Video Appointments", detail: "Inspect suites live with studio stylists" },
      { title: "Transparent Price Breakup", detail: "Exact metal, diamond, and making charges" },
      { title: "Lifetime Buyback Assurance", detail: "Clear long-term upgrade confidence" },
    ],
    ctaLabel: "Shop Bridal Collection",
    ctaHref: "/shop?category=Bridal",
  },
  {
    slug: "everyday-gifts",
    eyebrow: "Thoughtful Gifting",
    title: "Everyday Brilliance & Gifts",
    subtitle: "Milestones, Anniversaries & Daily Rituals",
    description:
      "Whisper-light tennis bracelets, diamond studs, 925 sterling silver keepsakes, and waterproof anti-tarnish essentials delivered in complimentary luxury gift packaging.",
    heroImage: "/site/cat-bracelets.jpg",
    tagKeywords: ["gift", "bracelet", "pendant", "stud", "earring"],
    highlights: [
      { title: "Complimentary Gift Box", detail: "Luxury seal with handwritten note option" },
      { title: "7-Day Easy Exchange", detail: "Peace-of-mind sizing & gift exchange" },
      { title: "Insured Pan-India Transit", detail: "Complimentary tracked studio delivery" },
    ],
    ctaLabel: "Explore Giftable Jewellery",
    ctaHref: "/shop?occasion=Gifting",
  },
];

export function getCampaignBySlug(slug: string): CampaignConfig | undefined {
  return CAMPAIGNS.find((c) => c.slug.toLowerCase() === slug.toLowerCase());
}
