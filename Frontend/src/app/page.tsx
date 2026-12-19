import { getAllProducts, getSiteConfig, type Product } from "@/lib/data";
import { getEffectivePrice } from "@/lib/shopFilter";
import { getVisibleTestimonials } from "@/data/testimonials";
import HomePageClient, { type SignatureSuiteCard } from "@/components/HomePageClient";

export const revalidate = 300;

function computeMinPrice(items: { price: number }[], fallback: number): number {
  if (items.length === 0) return fallback;
  return Math.min(...items.map((p) => p.price).filter((n) => n > 0)) || fallback;
}

/**
 * Picks up to `limit` diverse items across categories so carousels / tabs
 * never repeat 8 items from a single sub-category or mirror another tab.
 */
function pickDiverseCurated(pool: Product[], excludeSlugs: Set<string>, limit = 8): Product[] {
  const candidates = pool.filter((p) => !excludeSlugs.has(p.slug));
  const picked: Product[] = [];
  const usedCategories = new Set<string>();

  // Pass 1: one representative per distinct category
  for (const p of candidates) {
    if (picked.length >= limit) break;
    const catKey = (p.category || "").toLowerCase();
    if (!usedCategories.has(catKey)) {
      picked.push(p);
      usedCategories.add(catKey);
    }
  }
  // Pass 2: fill remaining slots without duplicates
  for (const p of candidates) {
    if (picked.length >= limit) break;
    if (!picked.some((x) => x.slug === p.slug)) {
      picked.push(p);
    }
  }
  return picked;
}

export default function HomePage() {
  const siteConfig = getSiteConfig();
  const allProducts = getAllProducts();
  const bestsellers = pickDiverseCurated(
    allProducts.filter((p) => p.isBestseller),
    new Set(),
    8
  );
  const bestsellerSlugs = new Set(bestsellers.map((p) => p.slug));
  const newArrivals = pickDiverseCurated(
    allProducts.filter((p) => p.isNew),
    bestsellerSlugs,
    8
  );

  const solitairesPool = allProducts
    .filter((p) => p.category.toLowerCase() === "solitaires" || p.style?.toLowerCase() === "solitaire")
    .map((p) => ({ price: getEffectivePrice(p) }));
  const bridalPool = allProducts
    .filter((p) => p.category.toLowerCase() === "bridal" || p.occasion?.toLowerCase().includes("wedding"))
    .map((p) => ({ price: getEffectivePrice(p) }));
  const everydayPool = allProducts
    .filter((p) => p.occasion?.toLowerCase().includes("daily") || p.category.toLowerCase() === "bracelets")
    .map((p) => ({ price: getEffectivePrice(p) }));

  const signatureSuites: SignatureSuiteCard[] = [
    {
      title: "The Solitaire Suite",
      subtitle: "Type IIa Lab Diamonds · 1ct to 3ct",
      desc: "Laser-inscribed IGI-certified diamonds set in architectural 18K gold prongs.",
      href: "/shop?category=Solitaires",
      image: "/site/cat-solitaires.jpg",
      badge: "Certified Solitaires",
      startingPrice: computeMinPrice(solitairesPool, 45000),
    },
    {
      title: "Heritage Bridal Studio",
      subtitle: "Awadhi Royal Grandeur",
      desc: "Handcrafted wedding suites uniting certified emeralds and brilliant diamonds.",
      href: "/bridal",
      image: "/site/cat-bridal.jpg",
      badge: "Bridal Jewellery",
      startingPrice: computeMinPrice(bridalPool, 35000),
    },
    {
      title: "Modern Everyday Radiance",
      subtitle: "Bands, Huggies & Tennis Cuffs",
      desc: "Engineered to be worn effortlessly from morning coffee to evening celebrations.",
      href: "/shop?occasion=Daily+Wear",
      image: "/site/cat-bracelets.jpg",
      badge: "Everyday Luxury",
      startingPrice: computeMinPrice(everydayPool, 499),
    },
  ];

  const isDevMode = process.env.NODE_ENV === "development";
  const testimonials = getVisibleTestimonials(isDevMode);

  return (
    <HomePageClient
      allProducts={allProducts}
      bestsellers={bestsellers}
      newArrivals={newArrivals}
      signatureSuites={signatureSuites}
      whyAyor={siteConfig.whyAyor}
      testimonials={testimonials}
      isDevMode={isDevMode}
    />
  );
}
