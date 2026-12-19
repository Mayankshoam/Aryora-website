import type { Metadata } from "next";
import { getCategoryOgImage } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Anti-Tarnish Waterproof Jewellery | Everyday Fine Shine",
  description:
    "Explore Ayor's Anti-Tarnish Jewellery collection: 100% waterproof, sweat-proof, and perfume-safe with long-lasting mirror shine. Handcrafted necklaces, earrings, bracelets, rings & anklets from Rs. 499 to Rs. 2,999.",
  alternates: { canonical: "/collections/anti-tarnish" },
  openGraph: {
    title: "Anti-Tarnish Waterproof Jewellery | Ayor",
    description:
      "100% waterproof, sweat-proof, and long-lasting shine. Shower, swim, and conquer your day without ever taking your shine off. From Rs. 499.",
    images: [
      {
        url: getCategoryOgImage("anti-tarnish"),
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "Ayor Anti-Tarnish Waterproof Jewellery",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [getCategoryOgImage("anti-tarnish")],
  },
};

export default function AntiTarnishLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
