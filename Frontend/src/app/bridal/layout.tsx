import type { Metadata } from "next";
import { getCategoryOgImage } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Heritage Bridal Fine Jewellery — Bespoke Wedding Suites",
  description:
    "Explore bespoke bridal jewellery suites, IGI-certified lab-grown diamond chokers, engagement solitaires, and 18K BIS-hallmarked gold jewellery handcrafted in Lucknow. Book your private bridal consultation.",
  alternates: { canonical: "/bridal" },
  openGraph: {
    title: "Ayor Heritage Bridal Fine Jewellery",
    description:
      "Royal Awadhi craftsmanship meets modern conscious brilliance. Bespoke IGI-certified lab-grown diamond wedding suites.",
    images: [
      {
        url: getCategoryOgImage("bridal"),
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "Ayor Heritage Bridal Fine Jewellery",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [getCategoryOgImage("bridal")],
  },
};

export default function BridalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
