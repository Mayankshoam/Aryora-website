import { Product } from "./data";
import { calculateDynamicPrice, DEFAULT_METAL_RATES, isAntiTarnishProduct } from "./metalRates";

export const PAGE_SIZE = 24;
export const PRICE_BOUNDS = { min: 0, max: 700000, step: 500 } as const;
export const CARAT_BOUNDS = { min: 0, max: 8.5, step: 0.25 } as const;

export const CATEGORY_OPTIONS = [
  "All",
  "Rings",
  "Earrings",
  "Pendants",
  "Necklaces",
  "Bracelets",
  "Mangalsutras",
  "Anklets & Payal",
  "Solitaires",
  "Bridal",
  "Anti-Tarnish Jewellery",
] as const;

export const PRICE_RANGES = [
  { id: "all", label: "All Prices", min: 0, max: PRICE_BOUNDS.max },
  { id: "under-5k", label: "Under ₹5,000", min: 0, max: 5000 },
  { id: "5k-15k", label: "₹5,000 – ₹15,000", min: 5000, max: 15000 },
  { id: "15k-50k", label: "₹15,000 – ₹50,000", min: 15000, max: 50000 },
  { id: "50k-100k", label: "₹50,000 – ₹1,00,000", min: 50000, max: 100000 },
  { id: "above-100k", label: "Above ₹1,00,000", min: 100000, max: PRICE_BOUNDS.max },
] as const;

export const STONE_OPTIONS = [
  "All",
  "Cubic Zirconia (CZ)",
  "Lab-Grown Diamond",
  "Solitaire Diamond",
  "Emerald & Diamond",
] as const;

export const METAL_OPTIONS = [
  "All",
  "18K Gold",
  "925 Sterling Silver",
  "Yellow Gold",
  "Rose Gold",
  "White Gold",
  "316L Stainless Steel",
] as const;

export const SHAPE_OPTIONS = [
  "All",
  "Round",
  "Oval",
  "Emerald",
  "Pear",
  "Marquise",
  "Baguette",
  "Princess",
  "Cushion",
] as const;

export const CERTIFICATION_OPTIONS = [
  "All",
  "IGI Certified",
  "925 BIS Hallmark",
  "Anti-Tarnish Certified",
] as const;

export const AVAILABILITY_OPTIONS = [
  "All",
  "Ready to Ship",
  "Made to Order",
  "Sold Out",
] as const;

export const OCCASION_OPTIONS = [
  "All",
  "Daily Wear",
  "Engagement",
  "Wedding",
  "Festive",
  "Gifting",
] as const;

export interface ShopFilterParams {
  category: string;
  subcategory: string;
  price: string;
  minPrice: number;
  maxPrice: number;
  metal: string;
  stone: string;
  purity: string;
  minCarat: number;
  maxCarat: number;
  shape: string;
  certification: string;
  availability: string;
  occasion: string;
  gender: string;
  style: string;
  search: string;
  sort: string;
  page: number;
}

export function getEffectivePrice(product: Product): number {
  if (isAntiTarnishProduct(product)) {
    return product.price >= 499 && product.price <= 2999
      ? product.price
      : Math.max(499, Math.min(2999, product.price || 599));
  }
  return calculateDynamicPrice(product, DEFAULT_METAL_RATES).finalPrice;
}

export type AvailabilityStatus = "ready" | "made-to-order" | "sold-out";

export function getProductAvailability(product: Product): {
  status: AvailabilityStatus;
  label: string;
  deliveryEstimate: string;
} {
  const isGoldSolitaireOrBridal =
    product.category === "Solitaires" ||
    product.category === "Bridal" ||
    (product.metal || "").toLowerCase().includes("gold");

  if (product.isComingSoon) {
    return {
      status: "made-to-order",
      label: "Made to order",
      deliveryEstimate: "Est. delivery 10–14 days",
    };
  }

  if (product.stock <= 0) {
    return {
      status: "sold-out",
      label: "Sold out",
      deliveryEstimate: "Restocking soon · Enquire via WhatsApp",
    };
  }

  if (isGoldSolitaireOrBridal) {
    return {
      status: "made-to-order",
      label: "Made to order",
      deliveryEstimate: "Est. delivery 10–14 days",
    };
  }

  return {
    status: "ready",
    label: "Ready to ship",
    deliveryEstimate: "Est. delivery 3–5 days",
  };
}

export function getProductBadge(product: Product): {
  label: "Sold out" | "Made to order" | "Bestseller" | "New";
  tone: "sold-out" | "made-to-order" | "bestseller" | "new";
} | null {
  const avail = getProductAvailability(product);
  if (avail.status === "sold-out") {
    return { label: "Sold out", tone: "sold-out" };
  }
  if (avail.status === "made-to-order") {
    return { label: "Made to order", tone: "made-to-order" };
  }
  if (product.isBestseller) {
    return { label: "Bestseller", tone: "bestseller" };
  }
  if (product.isNew) {
    return { label: "New", tone: "new" };
  }
  return null;
}

export function isCustomizableRing(product: Product): boolean {
  const cat = (product.category || "").toLowerCase();
  const sub = (product.subcategory || "").toLowerCase();
  const name = (product.name || "").toLowerCase();
  if (cat === "rings" || cat === "solitaires") return true;
  if (sub.includes("ring") && !sub.includes("earring") && !sub.includes("toe")) return true;
  if (name.includes("solitaire ring") || name.includes("engagement ring")) return true;
  return false;
}

export function buildCustomizeUrl(product: Product): string {
  const params = new URLSearchParams();
  params.set("product", product.slug);

  const shapeLower = (product.shape || "").toLowerCase();
  const supportedShapes = [
    "round",
    "princess",
    "oval",
    "emerald",
    "cushion",
    "pear",
    "radiant",
    "asscher",
    "marquise",
  ];
  const explicitCutNames = [
    "princess",
    "oval",
    "emerald",
    "cushion",
    "pear",
    "radiant",
    "asscher",
    "marquise",
  ];
  const haystack = `${product.name || ""} ${(product.tags || []).join(" ")}`.toLowerCase();
  const inferredCut = explicitCutNames.find((cut) =>
    new RegExp(`\\b${cut}\\b`, "i").test(haystack)
  );

  if (inferredCut && (!shapeLower || shapeLower === "round" || shapeLower === "contemporary")) {
    params.set("shape", inferredCut);
  } else if (supportedShapes.includes(shapeLower)) {
    params.set("shape", shapeLower);
  }

  if (product.carat && product.carat >= 0.5) {
    const steps = [0.5, 0.75, 1.0, 1.5, 2.0, 3.0];
    const clamped = Math.min(3.0, Math.max(0.5, product.carat));
    const nearest = steps.reduce((prev, curr) =>
      Math.abs(curr - clamped) < Math.abs(prev - clamped) ? curr : prev
    );
    params.set("carat", String(nearest));
  }

  const metalLower = (product.metal || "").toLowerCase();
  if (metalLower.includes("silver")) {
    params.set("metal", "silver");
  } else if (metalLower.includes("rose")) {
    params.set("metal", "rose");
  } else if (metalLower.includes("white")) {
    params.set("metal", "white");
  } else if (metalLower.includes("yellow") || metalLower.includes("gold")) {
    params.set("metal", "yellow");
  }

  const purityLower = (product.purity || "").toLowerCase();
  if (purityLower.includes("14")) {
    params.set("karat", "14");
  } else if (purityLower.includes("18")) {
    params.set("karat", "18");
  }

  return `/customize?${params.toString()}`;
}

export function normalizeShopParams(
  raw: Record<string, string | string[] | undefined>
): ShopFilterParams {
  const pick = (key: string, fallback: string) => {
    const val = raw[key];
    if (Array.isArray(val)) return val[0] || fallback;
    return typeof val === "string" && val.trim() ? val.trim() : fallback;
  };

  const pricePreset = pick("price", "all");
  const presetObj = PRICE_RANGES.find((r) => r.id === pricePreset);

  const rawMinPrice = Number(pick("minPrice", ""));
  const rawMaxPrice = Number(pick("maxPrice", ""));
  const minPrice = !Number.isNaN(rawMinPrice) && pick("minPrice", "") !== ""
    ? Math.max(PRICE_BOUNDS.min, Math.min(PRICE_BOUNDS.max, rawMinPrice))
    : presetObj
    ? presetObj.min
    : PRICE_BOUNDS.min;

  const maxPrice = !Number.isNaN(rawMaxPrice) && pick("maxPrice", "") !== ""
    ? Math.max(minPrice, Math.min(PRICE_BOUNDS.max, rawMaxPrice))
    : presetObj
    ? presetObj.max
    : PRICE_BOUNDS.max;

  const rawMinCarat = Number(pick("minCarat", ""));
  const rawMaxCarat = Number(pick("maxCarat", ""));
  const minCarat = !Number.isNaN(rawMinCarat) && pick("minCarat", "") !== ""
    ? Math.max(CARAT_BOUNDS.min, Math.min(CARAT_BOUNDS.max, rawMinCarat))
    : CARAT_BOUNDS.min;
  const maxCarat = !Number.isNaN(rawMaxCarat) && pick("maxCarat", "") !== ""
    ? Math.max(minCarat, Math.min(CARAT_BOUNDS.max, rawMaxCarat))
    : CARAT_BOUNDS.max;

  const rawPage = parseInt(pick("page", "1"), 10);
  const page = !Number.isNaN(rawPage) && rawPage > 0 ? rawPage : 1;

  return {
    category: pick("category", "All"),
    subcategory: pick("subcategory", "All"),
    price: pricePreset,
    minPrice,
    maxPrice,
    metal: pick("metal", "All"),
    stone: pick("stone", "All"),
    purity: pick("purity", "All"),
    minCarat,
    maxCarat,
    shape: pick("shape", "All"),
    certification: pick("certification", "All"),
    availability: pick("availability", "All"),
    occasion: pick("occasion", "All"),
    gender: pick("gender", "All"),
    style: pick("style", "All"),
    search: pick("search", ""),
    sort: pick("sort", "featured"),
    page,
  };
}

export function findCanonicalLabel(options: readonly string[], rawValue: string): string {
  const match = options.find((o) => o.toLowerCase() === rawValue.toLowerCase());
  return match || rawValue.replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function filterAndSortProducts(
  allProducts: Product[],
  params: ShopFilterParams
): Product[] {
  const hasPriceFilter =
    params.minPrice > PRICE_BOUNDS.min || params.maxPrice < PRICE_BOUNDS.max;
  const hasCaratFilter =
    params.minCarat > CARAT_BOUNDS.min || params.maxCarat < CARAT_BOUNDS.max;

  const filtered = allProducts.filter((product) => {
    if (
      params.category !== "All" &&
      product.category.toLowerCase() !== params.category.toLowerCase()
    ) {
      return false;
    }

    if (
      params.subcategory !== "All" &&
      !product.subcategory.toLowerCase().includes(params.subcategory.toLowerCase())
    ) {
      return false;
    }

    if (hasPriceFilter) {
      const effectivePrice = getEffectivePrice(product);
      if (effectivePrice < params.minPrice || effectivePrice > params.maxPrice) {
        return false;
      }
    }

    if (hasCaratFilter) {
      const caratVal = product.carat || 0;
      if (caratVal < params.minCarat || caratVal > params.maxCarat) {
        return false;
      }
    }

    if (params.stone !== "All") {
      const stoneLower = product.stone.toLowerCase();
      if (
        params.stone === "Cubic Zirconia (CZ)" &&
        !stoneLower.includes("cubic zirconia") &&
        !stoneLower.includes("cz")
      ) {
        return false;
      }
      if (params.stone === "Lab-Grown Diamond" && !stoneLower.includes("lab-grown diamond")) {
        return false;
      }
      if (params.stone === "Solitaire Diamond" && !stoneLower.includes("solitaire")) {
        return false;
      }
      if (params.stone === "Emerald & Diamond" && !stoneLower.includes("emerald")) {
        return false;
      }
    }

    if (params.metal !== "All") {
      const prodMetal = product.metal.toLowerCase();
      const selMetal = params.metal.toLowerCase();
      if (selMetal.includes("silver")) {
        if (!prodMetal.includes("silver")) return false;
      } else if (selMetal.includes("stainless") || selMetal.includes("steel")) {
        if (!prodMetal.includes("stainless") && !prodMetal.includes("steel")) return false;
      } else if (selMetal === "18k gold") {
        if (!prodMetal.includes("gold")) return false;
      } else if (!prodMetal.includes(selMetal.replace(" gold", ""))) {
        return false;
      }
    }

    if (
      params.purity !== "All" &&
      product.purity.toLowerCase() !== params.purity.toLowerCase()
    ) {
      return false;
    }

    if (
      params.shape !== "All" &&
      product.shape.toLowerCase() !== params.shape.toLowerCase()
    ) {
      return false;
    }

    if (params.certification !== "All") {
      const certLower = (product.certificate || "").toLowerCase();
      const selCert = params.certification.toLowerCase();
      if (selCert.includes("igi") && !certLower.includes("igi")) return false;
      if (selCert.includes("925") && !certLower.includes("925")) return false;
      if (selCert.includes("anti-tarnish") && !certLower.includes("anti-tarnish")) return false;
    }

    if (params.availability !== "All") {
      const avail = getProductAvailability(product);
      const selAvail = params.availability.toLowerCase();
      if (selAvail === "ready to ship" && avail.status !== "ready") return false;
      if (selAvail === "made to order" && avail.status !== "made-to-order") return false;
      if (selAvail === "sold out" && avail.status !== "sold-out") return false;
    }

    if (
      params.occasion !== "All" &&
      !product.occasion.toLowerCase().includes(params.occasion.toLowerCase())
    ) {
      return false;
    }

    if (
      params.gender !== "All" &&
      product.gender.toLowerCase() !== params.gender.toLowerCase()
    ) {
      return false;
    }

    if (
      params.style !== "All" &&
      !product.style.toLowerCase().includes(params.style.toLowerCase())
    ) {
      return false;
    }

    if (params.search) {
      const q = params.search.toLowerCase();
      const match =
        product.name.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.metal.toLowerCase().includes(q) ||
        product.shape.toLowerCase().includes(q) ||
        (product.sku && product.sku.toLowerCase().includes(q)) ||
        product.description.toLowerCase().includes(q) ||
        product.tags?.some((t) => t.toLowerCase().includes(q));
      if (!match) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  if (params.sort === "price-low" || params.sort === "price-asc") {
    return sorted.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
  }
  if (params.sort === "price-high" || params.sort === "price-desc") {
    return sorted.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
  }
  if (params.sort === "newest") {
    return sorted.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
  }
  if (params.sort === "bestseller" || params.sort === "bestsellers") {
    return sorted.sort((a, b) => (b.isBestseller ? 1 : 0) - (a.isBestseller ? 1 : 0));
  }
  return sorted;
}

export function getCategoryHeroMeta(category: string, totalCount: number) {
  const canonical =
    category && category !== "All"
      ? findCanonicalLabel(CATEGORY_OPTIONS, category)
      : "All";

  if (canonical === "All") {
    return {
      eyebrow: "Fine Lab-Grown Jewellery · Lucknow Studio",
      title: "All Fine Jewellery Creations",
      description: `Explore ${totalCount} certified solitaires, fine rings, graduated necklaces, bridal suites, and everyday anti-tarnish shine handcrafted for modern India.`,
      nounPlural: "creations",
    };
  }

  return {
    eyebrow: `Ayor ${canonical} · Lucknow Studio`,
    title: `${canonical} Collection`,
    description: `Explore our curated ${canonical.toLowerCase()} in IGI-certified lab-grown diamonds, BIS-hallmarked 18K gold, 925 sterling silver, and waterproof everyday luxury.`,
    nounPlural: canonical.toLowerCase(),
  };
}

export function getCategorySeoCopy(category: string): {
  heading: string;
  body: string;
} {
  const canonical =
    category && category !== "All"
      ? findCanonicalLabel(CATEGORY_OPTIONS, category)
      : "All";

  const map: Record<string, { heading: string; body: string }> = {
    Rings: {
      heading: "Lab-Grown Diamond & Fine Rings in Lucknow, India",
      body: "Crafted in Lucknow, India, Ayor's ring collection pairs IGI-certified lab-grown solitaire diamonds with 18K BIS hallmarked gold and 925 sterling silver. Every ring includes transparent metal, stone, and making charge breakdowns, insured pan-India delivery, and 7-day easy exchange.",
    },
    Solitaires: {
      heading: "IGI-Certified Lab-Grown Solitaires — Ethically Grown in India",
      body: "Each Ayor solitaire features Type IIa lab-grown diamonds independently graded by the International Gemological Institute (IGI) with laser girdle inscription. Configure your ring online in our 3D studio or verify your diamond dossier directly on IGI.org.",
    },
    Earrings: {
      heading: "Lab-Grown Diamond Studs, Drops & Everyday Earrings",
      body: "Explore lightweight 18K gold diamond studs, 925 sterling silver hoops, and anti-tarnish everyday earrings designed in Lucknow for comfortable all-day radiance across India.",
    },
    Necklaces: {
      heading: "Tennis Necklaces, Pendants & Layered Bridal Silhouettes",
      body: "From graduated lab-grown diamond tennis necklaces to delicate pendant solitaires, Ayor pieces combine modern Indian minimalism with transparent pricing and certified quality.",
    },
    Bracelets: {
      heading: "Diamond Tennis Bracelets & Everyday Bangles",
      body: "Securely clasped tennis bracelets and daily-wear bangles in 18K gold, 925 sterling silver, and waterproof 316L PVD finishes — delivered pan-India with insured transit.",
    },
    Bridal: {
      heading: "Awadhi Heritage Bridal Jewellery & Trousseau Suites",
      body: "Inspired by the architectural grace of Lucknow, Ayor Bridal brings conflict-free IGI-certified diamonds to modern Indian weddings, backed by private video consultations and lifetime buyback assurance.",
    },
  };

  return (
    map[canonical] || {
      heading: "Fine Lab-Grown Diamond, 18K Gold & 925 Silver Jewellery — India",
      body: "Headquartered in Lucknow, India, Ayor crafts IGI-certified lab-grown diamond jewellery, BIS-hallmarked 18K gold settings, 925 sterling silver classics, and waterproof anti-tarnish pieces with transparent price breakups and insured nationwide delivery.",
    }
  );
}
