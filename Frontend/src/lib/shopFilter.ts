import { Product } from "./data";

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
  { id: "all", label: "All Prices", min: 0, max: Infinity },
  { id: "under-5k", label: "Under ₹5,000 (Silver & Everyday)", min: 0, max: 5000 },
  { id: "5k-15k", label: "₹5,000 – ₹15,000 (Silver & CZ)", min: 5000, max: 15000 },
  { id: "15k-50k", label: "₹15,000 – ₹50,000 (Fine Silver & Diamond)", min: 15000, max: 50000 },
  { id: "50k-100k", label: "₹50,000 – ₹1,00,000 (18K Lab Diamond)", min: 50000, max: 100000 },
  { id: "above-100k", label: "Above ₹1,00,000 (Solitaire & Suites)", min: 100000, max: Infinity },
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
  "925 Sterling Silver",
  "18K Gold",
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
  "Princess",
  "Pear",
  "Cushion",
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
  metal: string;
  stone: string;
  purity: string;
  shape: string;
  occasion: string;
  gender: string;
  style: string;
  search: string;
  sort: string;
}

export function normalizeShopParams(
  raw: Record<string, string | string[] | undefined>
): ShopFilterParams {
  const pick = (key: string, fallback: string) => {
    const val = raw[key];
    if (Array.isArray(val)) return val[0] || fallback;
    return typeof val === "string" && val.trim() ? val.trim() : fallback;
  };

  return {
    category: pick("category", "All"),
    subcategory: pick("subcategory", "All"),
    price: pick("price", "all"),
    metal: pick("metal", "All"),
    stone: pick("stone", "All"),
    purity: pick("purity", "All"),
    shape: pick("shape", "All"),
    occasion: pick("occasion", "All"),
    gender: pick("gender", "All"),
    style: pick("style", "All"),
    search: pick("search", ""),
    sort: pick("sort", "featured"),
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

    if (params.price !== "all") {
      const range = PRICE_RANGES.find((r) => r.id === params.price);
      if (range && (product.price < range.min || product.price > range.max)) {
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
        product.description.toLowerCase().includes(q) ||
        product.tags?.some((t) => t.toLowerCase().includes(q));
      if (!match) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  if (params.sort === "price-low") {
    return sorted.sort((a, b) => a.price - b.price);
  }
  if (params.sort === "price-high") {
    return sorted.sort((a, b) => b.price - a.price);
  }
  if (params.sort === "newest") {
    return sorted.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
  }
  if (params.sort === "bestseller") {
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
    };
  }

  return {
    eyebrow: `Ayor ${canonical} · Lucknow Studio`,
    title: `${canonical} Collection`,
    description: `Explore our curated ${canonical.toLowerCase()} in IGI-certified lab-grown diamonds, BIS-hallmarked 18K gold, 925 sterling silver, and waterproof everyday luxury.`,
  };
}
