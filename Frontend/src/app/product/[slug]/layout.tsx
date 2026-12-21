import type { Metadata } from "next";
import { getProductBySlug, formatPriceINR } from "@/lib/data";
import { getAbsoluteUrl, getCategoryOgImage, SITE_CONFIG } from "@/lib/config/site";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const product = getProductBySlug(params.slug);
  if (!product) {
    return {
      title: "Fine Jewellery Piece",
      description: `Explore IGI-certified lab-grown diamond and hallmarked fine jewellery from ${SITE_CONFIG.brandName}.`,
    };
  }

  const displayName = product.name.replace(/\bPRAO\b/gi, "AYOR");
  const title = `${displayName} (${formatPriceINR(product.price)})`;
  const description =
    product.description?.slice(0, 155) ||
    `${displayName} crafted in ${product.purity} ${product.metal} by ${SITE_CONFIG.brandName}, Lucknow.`;
  const ogImage = product.images?.[0]
    ? getAbsoluteUrl(product.images[0])
    : getCategoryOgImage(product.category);

  return {
    title,
    description,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      title: `${displayName} | ${SITE_CONFIG.brandName}`,
      description,
      url: `/product/${product.slug}`,
      images: [{ url: ogImage, width: 1200, height: 630, alt: displayName }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${displayName} | ${SITE_CONFIG.brandName}`,
      description,
      images: [ogImage],
    },
  };
}

export default function ProductSlugLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
