import type { Metadata } from "next";
import ShopCatalogueClient from "@/components/ShopCatalogueClient";
import { getAllProducts } from "@/lib/data";
import {
  CATEGORY_OPTIONS,
  filterAndSortProducts,
  findCanonicalLabel,
  getCategoryHeroMeta,
  normalizeShopParams,
} from "@/lib/shopFilter";
import { getCategoryOgImage } from "@/lib/config/site";

export const revalidate = 300;

interface ShopPageProps {
  searchParams?: Record<string, string | string[] | undefined>;
}

export async function generateMetadata({
  searchParams = {},
}: ShopPageProps): Promise<Metadata> {
  const params = normalizeShopParams(searchParams);
  const allProducts = getAllProducts();
  const hasCategory = params.category !== "All";
  const categoryLabel = hasCategory
    ? findCanonicalLabel(CATEGORY_OPTIONS, params.category)
    : "";
  const hero = getCategoryHeroMeta(params.category, allProducts.length);
  const ogImage = getCategoryOgImage(hasCategory ? categoryLabel : "all");
  const canonicalPath = hasCategory
    ? `/shop?category=${encodeURIComponent(categoryLabel)}`
    : "/shop";

  return {
    title: hasCategory
      ? `${categoryLabel} — Fine Jewellery Collection`
      : "Shop Fine Jewellery Collection",
    description: hero.description,
    alternates: { canonical: canonicalPath },
    openGraph: {
      title: `${hero.title} | Ayor`,
      description: hero.description,
      url: canonicalPath,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          type: "image/jpeg",
          alt: `${hero.title} — Ayor Fine Jewellery`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${hero.title} | Ayor`,
      description: hero.description,
      images: [ogImage],
    },
  };
}

export default function ShopPage({ searchParams = {} }: ShopPageProps) {
  const params = normalizeShopParams(searchParams);

  let allProducts: ReturnType<typeof getAllProducts> = [];
  let filteredProducts: ReturnType<typeof getAllProducts> = [];
  let initialError: string | null = null;

  try {
    allProducts = getAllProducts();
    if (!Array.isArray(allProducts)) {
      throw new Error("Catalogue data format is invalid.");
    }
    filteredProducts = filterAndSortProducts(allProducts, params);
  } catch (err: any) {
    initialError =
      err?.message || "We could not load the jewellery catalogue right now. Please try again.";
  }

  return (
    <ShopCatalogueClient
      allProducts={allProducts}
      initialProducts={filteredProducts}
      totalCatalogCount={allProducts.length}
      initialParams={params}
      initialError={initialError}
    />
  );
}
