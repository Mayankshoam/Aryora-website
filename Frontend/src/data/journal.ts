export interface JournalArticle {
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  readTime: string;
  publishedAt: string;
  author: string;
  coverImage: string;
  sections: { heading: string; body: string }[];
  relatedHref: string;
  relatedLabel: string;
}

export const JOURNAL_ARTICLES: JournalArticle[] = [
  {
    slug: "lab-grown-vs-mined-diamonds-igi-guide",
    category: "Gemology & Craft",
    title: "Lab-Grown vs. Mined Diamonds: An IGI Grading Guide",
    excerpt:
      "How CVD and HPHT Type IIa diamonds match mined stones atom-for-atom — and what to check on your IGI report before buying.",
    readTime: "4 min read",
    publishedAt: "2026-11-15",
    author: "Ayor Editorial Desk",
    coverImage: "/site/cat-solitaires.jpg",
    sections: [
      {
        heading: "100% Pure Carbon, Identical Optical Physics",
        body: "Lab-grown diamonds crystallize in the same cubic crystal lattice as mined diamonds, achieving a 10/10 Mohs hardness and identical 2.42 refractive index.",
      },
      {
        heading: "Reading the IGI Report & Girdle Laser Inscription",
        body: "Every IGI-certified Ayor solitaire carries a laser-inscribed report number along the diamond girdle that can be verified independently on IGI.org.",
      },
    ],
    relatedHref: "/verify-certificate",
    relatedLabel: "Verify an IGI Certificate",
  },
  {
    slug: "choosing-18k-gold-engagement-ring-india",
    category: "Engagement & Sizing",
    title: "How to Choose an 18K Gold Engagement Ring in India",
    excerpt:
      "Balancing Yellow, Rose, and White 18K BIS-hallmarked gold with Indian ring sizing, prong silhouettes, and daily comfort.",
    readTime: "5 min read",
    publishedAt: "2026-11-28",
    author: "Ayor Editorial Desk",
    coverImage: "/site/cat-rings.jpg",
    sections: [
      {
        heading: "Why 18K Gold Is Preferred for Solitaire Settings",
        body: "75% pure gold alloyed for structural tensile strength holds delicate 4-prong and 6-prong solitaire baskets securely through decades of daily wear.",
      },
      {
        heading: "Measuring Standard Indian Ring Sizes at Home",
        body: "Measure inside millimeter diameter across a comfortable existing ring, or use our Indian Ring Size Chart before ordering custom bespoke pieces.",
      },
    ],
    relatedHref: "/customize",
    relatedLabel: "Open 3D Solitaire Builder",
  },
  {
    slug: "caring-for-925-silver-and-anti-tarnish-jewellery",
    category: "Care & Longevity",
    title: "Caring for 925 Sterling Silver & Waterproof Anti-Tarnish Pieces",
    excerpt:
      "Simple storage habits, humidity protection, and gentle cleaning rituals to preserve mirror lustre across seasons.",
    readTime: "3 min read",
    publishedAt: "2026-12-05",
    author: "Ayor Editorial Desk",
    coverImage: "/site/cat-bracelets.jpg",
    sections: [
      {
        heading: "Store Each Piece Individually in Airtight Pouches",
        body: "Keep 925 sterling silver away from direct perfume sprays and damp bathrooms; wipe gently with a dry microfibre cloth after wearing.",
      },
      {
        heading: "Everyday Waterproof 316L PVD Essentials",
        body: "Our anti-tarnish everyday line uses surgical-grade 316L stainless steel with vacuum PVD plating engineered to resist sweat and daily splashes.",
      },
    ],
    relatedHref: "/collections/anti-tarnish",
    relatedLabel: "Explore Anti-Tarnish Collection",
  },
  {
    slug: "bis-750-hallmark-and-huid-explained",
    category: "Buyer Assurance",
    title: "Understanding BIS 750 Hallmarking & HUID Traceability",
    excerpt:
      "What the 6-character alphanumeric HUID stamp means for gold purity, transparency, and long-term buyback confidence in India.",
    readTime: "4 min read",
    publishedAt: "2026-12-12",
    author: "Ayor Editorial Desk",
    coverImage: "/site/cat-bridal.jpg",
    sections: [
      {
        heading: "Verifying the 6-Digit HUID Code",
        body: "Each hallmarked 18K piece carries a unique 6-character alphanumeric HUID code alongside the BIS triangle mark and 750 fineness stamp.",
      },
      {
        heading: "Transparent Price Breakups Without Hidden Markups",
        body: "Knowing your exact net gold weight, stone carat, and making charges ensures clarity at purchase and during future exchange or buyback.",
      },
    ],
    relatedHref: "/shop?category=Solitaires",
    relatedLabel: "Explore Certified Solitaires",
  },
];

export function getJournalArticle(slug: string): JournalArticle | undefined {
  return JOURNAL_ARTICLES.find((a) => a.slug === slug);
}
