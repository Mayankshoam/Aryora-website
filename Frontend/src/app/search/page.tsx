import type { Metadata } from "next";
import { getAllProducts } from "@/lib/data";
import { runSmartSearch } from "@/lib/smartSearch";
import { SITE_URL, getCategoryOgImage } from "@/lib/config/site";
import SearchResultsClient from "@/components/SearchResultsClient";

export const dynamic = "force-dynamic";

interface SearchPageProps {
  searchParams?: Record<string, string | string[] | undefined>;
}

function getParam(
  params: Record<string, string | string[] | undefined>,
  key: string
): string {
  const val = params[key];
  return Array.isArray(val) ? val[0] || "" : val || "";
}

export async function generateMetadata({ searchParams = {} }: SearchPageProps): Promise<Metadata> {
  const q = getParam(searchParams, "q").trim();
  const products = getAllProducts();
  const output = runSmartSearch(products, q);

  const title = q
    ? `Search "${q}" — Ayor Fine Jewellery`
    : "Search Fine Jewellery Collection — Ayor";

  const description = q
    ? `${output.honestHeading}. ${output.honestSubtext}`
    : "Search Ayor IGI-certified lab-grown diamond rings, earrings, pendants, bracelets, and 925 Sterling Silver jewellery.";

  const canonical = q ? `${SITE_URL}/search?q=${encodeURIComponent(q)}` : `${SITE_URL}/search`;

  return {
    title,
    description,
    alternates: { canonical },
    robots: output.shouldNoIndex
      ? { index: false, follow: true }
      : { index: true, follow: true },
    openGraph: {
      title,
      description,
      url: canonical,
      images: [
        {
          url: getCategoryOgImage("all"),
          width: 1200,
          height: 630,
          type: "image/jpeg",
          alt: title,
        },
      ],
    },
  };
}

export default function SearchPage({ searchParams = {} }: SearchPageProps) {
  const rawQuery = getParam(searchParams, "q").trim();
  const category = getParam(searchParams, "category") || "All";
  const metal = getParam(searchParams, "metal") || "All";
  const sort = getParam(searchParams, "sort") || "relevance";
  const maxPriceParam = Number(getParam(searchParams, "maxPrice"));
  const maxPrice = Number.isFinite(maxPriceParam) && maxPriceParam > 0 ? maxPriceParam : 700000;

  const products = getAllProducts();
  const output = runSmartSearch(products, rawQuery);

  return (
    <SearchResultsClient
      allProducts={products}
      rawQuery={output.rawQuery}
      cleanedQuery={output.cleanedQuery}
      budgetIntent={output.budgetIntent}
      matchKind={output.matchKind}
      matchedSynonyms={output.matchedSynonyms}
      initialMatches={output.results}
      fallbackPicks={output.fallbackPicks}
      honestHeading={output.honestHeading}
      honestSubtext={output.honestSubtext}
      initialCategory={category}
      initialMetal={metal}
      initialMaxPrice={maxPrice}
      initialSort={sort}
      isNoMatchEvent={output.isNoMatchEvent}
    />
  );
}
