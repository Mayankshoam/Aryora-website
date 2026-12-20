import { notFound, permanentRedirect } from "next/navigation";
import { getProductBySlug } from "@/lib/data";

export default function ShopProductSlugRedirect({
  params,
}: {
  params: { slug: string };
}) {
  const product = getProductBySlug(params.slug);
  if (!product) {
    notFound();
  }
  permanentRedirect(`/product/${product.slug}`);
}
