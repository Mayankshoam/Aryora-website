import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "@/styles/globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import SearchModal from "@/components/SearchModal";
import SizeGuideModal from "@/components/SizeGuideModal";
import StoreLocatorModal from "@/components/StoreLocatorModal";
import WhatsAppButton from "@/components/WhatsAppButton";
import AntiScrapeFirewall from "@/components/AntiScrapeFirewall";
import NamasteWelcome from "@/components/NamasteWelcome";
import AntiTarnishPromoPopup from "@/components/AntiTarnishPromoPopup";
import SiteInsightsTracker from "@/components/SiteInsightsTracker";
import AbandonmentTracker from "@/components/AbandonmentTracker";
import { SITE_CONFIG, SITE_URL, getAbsoluteUrl } from "@/lib/config/site";

export const viewport: Viewport = {
  themeColor: "#FDFBF9",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: {
    default: "Ayor — Light. Legacy. You. | Fine Lab-Grown Jewellery",
    template: "%s | Ayor",
  },
  description:
    "Ayor is a Lucknow-based fine jewellery brand crafting IGI-certified lab-grown diamond, 18K gold and 92.5 silver pieces for modern India. Light. Legacy. You.",
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: "/",
  },
  keywords: [
    "Ayor fine jewellery",
    "IGI lab-grown diamonds",
    "18K BIS gold",
    "925 Sterling Silver",
  ],
  authors: [{ name: SITE_CONFIG.brandLegalName }],
  creator: SITE_CONFIG.brandName,
  publisher: SITE_CONFIG.brandName,
  openGraph: {
    title: "Ayor — Light. Legacy. You.",
    description:
      "IGI-certified lab-grown diamonds, 18K gold and 92.5 silver jewellery crafted for modern India.",
    url: SITE_URL,
    siteName: SITE_CONFIG.brandName,
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: SITE_CONFIG.defaultOgImage,
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "Ayor Fine Jewellery Collection",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ayor — Light. Legacy. You.",
    description:
      "IGI-certified lab-grown diamond & fine gold jewellery for modern India.",
    images: [SITE_CONFIG.defaultOgImage],
  },
  icons: {
    icon: "/site/brand-emblem.svg",
    shortcut: "/site/brand-emblem.svg",
    apple: "/site/brand-emblem.svg",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_CONFIG.brandLegalName,
    alternateName: SITE_CONFIG.brandName,
    url: SITE_URL,
    logo: getAbsoluteUrl("/site/ayor-logo.png"),
    description:
      "Lucknow-based fine jewellery house crafting IGI-certified lab-grown diamond, 18K gold and 925 Sterling Silver pieces.",
    email: SITE_CONFIG.contactEmail,
    telephone: SITE_CONFIG.phoneDisplay,
    contactPoint: {
      "@type": "ContactPoint",
      telephone: SITE_CONFIG.phoneDisplay,
      contactType: "customer service",
      areaServed: "IN",
      availableLanguage: ["English", "Hindi"],
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Lucknow",
      addressRegion: "Uttar Pradesh",
      addressCountry: "IN",
    },
    sameAs: [SITE_CONFIG.instagramUrl],
  };

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_CONFIG.brandName,
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteJsonLd),
          }}
        />
      </head>
      <body className="bg-ivory text-ink font-body antialiased flex flex-col min-h-screen">
        {/* WCAG 2.2 AA Skip Link */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2.5 focus:bg-ink focus:text-ivory focus:font-medium focus:text-sm focus:shadow-md focus:outline-none"
        >
          Skip to main content
        </a>

        <Header />
        <main id="main-content" className="flex-1 focus:outline-none">
          {children}
        </main>
        <Footer />

        {/* Global Interactive Elements */}
        <CartDrawer />
        <SearchModal />
        <SizeGuideModal />
        <StoreLocatorModal />
        <WhatsAppButton />
        <AntiScrapeFirewall />
        <SiteInsightsTracker />
        <AbandonmentTracker />
        <NamasteWelcome />
        <AntiTarnishPromoPopup />
      </body>
    </html>
  );
}
