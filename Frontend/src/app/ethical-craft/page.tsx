import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import { ShieldCheck, Sparkles, Sun, Earth, ArrowRight, FileWarning } from "lucide-react";
import { SITE_CONFIG, getCategoryOgImage, getWhatsAppUrl } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Ethical Craft & Sourcing Disclosures",
  description:
    "How Ayor approaches zero earth mining diamonds, renewable solar energy practices, recycled precious metals, and verification traceability.",
  alternates: { canonical: "/ethical-craft" },
  openGraph: {
    title: "Ethical Craft & Sourcing — Ayor Fine Jewellery",
    description:
      "Transparent craft, zero earth mining commitments, and owner-verified provenance disclosures.",
    images: [{ url: getCategoryOgImage("all"), width: 1200, height: 630, type: "image/jpeg" }],
  },
};

export default function EthicalCraftPage() {
  const whatsappUrl = getWhatsAppUrl(
    "Hello Ayor, I would like to learn more about diamond provenance and IGI certificates."
  );

  return (
    <div className="max-w-content mx-auto px-4 sm:px-6 md:px-8 py-8 md:py-16 space-y-12">
      <Breadcrumbs items={[{ label: "Ethical Craft & Sourcing" }]} />

      <div className="max-w-3xl space-y-4">
        <p className="text-[10px] uppercase tracking-[0.24em] font-semibold text-[#8E5B42]">
          Conscious Atelier Philosophy
        </p>
        <h1 className="font-serif text-3xl sm:text-5xl text-[#1A1A1A] font-light leading-tight">
          Ethical Craft &amp; Sourcing Standards
        </h1>
        <p className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed">
          Every Ayor piece unites traditional Lucknowi craftsmanship with laboratory-grown diamonds certified by the International Gemological Institute (IGI). Below is an open outline of our sourcing standards alongside documentation placeholders pending final owner certification records.
        </p>
      </div>

      {/* Pillars */}
      <div className="grid md:grid-cols-2 gap-6">
        <article className="bg-white border border-[#DDD8D0] rounded-2xl p-6 sm:p-8 space-y-3 shadow-xs">
          <div className="w-10 h-10 rounded-full bg-[#F5F0EA] border border-[#DDD8D0] text-[#0E382B] flex items-center justify-center">
            <Earth size={18} strokeWidth={1.5} />
          </div>
          <h2 className="font-serif text-2xl text-[#1A1A1A]">Zero Earth Mining</h2>
          <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
            Ayor selects Type IIa lab-grown diamonds created above ground via CVD/HPHT crystal growth rather than open-pit diamond extraction, eliminating earth displacement while matching mined diamonds optically, physically, and chemically.
          </p>
          <p className="text-[11px] bg-[#FAF7F2] border border-dashed border-[#C09981] rounded-lg px-3 py-2 text-[#666666]">
            <strong>TODO (Owner):</strong> Add verified grower facility location, annual third-party audit summary, or SCS/RJC registry link when available.
          </p>
        </article>

        <article className="bg-white border border-[#DDD8D0] rounded-2xl p-6 sm:p-8 space-y-3 shadow-xs">
          <div className="w-10 h-10 rounded-full bg-[#F5F0EA] border border-[#DDD8D0] text-[#0E382B] flex items-center justify-center">
            <Sun size={18} strokeWidth={1.5} />
          </div>
          <h2 className="font-serif text-2xl text-[#1A1A1A]">Renewable Solar Energy</h2>
          <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
            Where possible, we partner with diamond growers powered by renewable solar energy arrays to lower the carbon intensity of above-ground crystal cultivation.
          </p>
          <p className="text-[11px] bg-[#FAF7F2] border border-dashed border-[#C09981] rounded-lg px-3 py-2 text-[#666666]">
            <strong>TODO (Owner):</strong> Attach verified renewable energy percentage / REC documentation or specify lot-level supplier breakdown.
          </p>
        </article>

        <article className="bg-white border border-[#DDD8D0] rounded-2xl p-6 sm:p-8 space-y-3 shadow-xs">
          <div className="w-10 h-10 rounded-full bg-[#F5F0EA] border border-[#DDD8D0] text-[#0E382B] flex items-center justify-center">
            <Sparkles size={18} strokeWidth={1.5} />
          </div>
          <h2 className="font-serif text-2xl text-[#1A1A1A]">Precious Metals &amp; Hallmarking</h2>
          <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
            Fine gold creations are stamped with Govt. of India BIS Hallmark 750 (18K), and sterling pieces are crafted in assayed 925 Sterling Silver.
          </p>
          <p className="text-[11px] bg-[#FAF7F2] border border-dashed border-[#C09981] rounded-lg px-3 py-2 text-[#666666]">
            <strong>TODO (Owner):</strong> Document recycled gold refiner share vs. bullion source and studio assay partner details.
          </p>
        </article>

        <article className="bg-white border border-[#DDD8D0] rounded-2xl p-6 sm:p-8 space-y-3 shadow-xs">
          <div className="w-10 h-10 rounded-full bg-[#F5F0EA] border border-[#DDD8D0] text-[#0E382B] flex items-center justify-center">
            <ShieldCheck size={18} strokeWidth={1.5} />
          </div>
          <h2 className="font-serif text-2xl text-[#1A1A1A]">Independent IGI Dossiers</h2>
          <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
            Every solitaire centerpiece carries microscopic laser girdle inscription paired with an International Gemological Institute (IGI) grading report detailing 4Cs quality.
          </p>
          <p className="text-[11px] bg-[#FAF7F2] border border-dashed border-[#C09981] rounded-lg px-3 py-2 text-[#666666]">
            <strong>TODO (Owner):</strong> Confirm standard certificate cut-off threshold (e.g., carat weight minimum for standalone IGI dossier vs. parcel certification).
          </p>
        </article>
      </div>

      {/* Transparency Notice + CTAs */}
      <div className="bg-[#FAF7F2] border border-[#DDD8D0] rounded-2xl p-6 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0E382B]">
            <FileWarning size={15} />
            <span>Questions on Sourcing or Certificates?</span>
          </div>
          <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
            Reach our Lucknow studio directly at{" "}
            <a href={`mailto:${SITE_CONFIG.contactEmail}`} className="underline text-[#1A1A1A]">
              {SITE_CONFIG.contactEmail}
            </a>{" "}
            or message our specialists for piece-by-piece dossier inquiries.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 flex-shrink-0">
          <Link
            href="/shop?category=Solitaires"
            className="px-5 py-3 rounded-xl bg-[#0E382B] hover:bg-[#144636] text-white text-xs uppercase tracking-wider font-semibold inline-flex items-center gap-2 transition-colors"
          >
            <span>Explore Solitaires</span>
            <ArrowRight size={14} />
          </Link>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-3 rounded-xl border border-[#0E382B] text-[#0E382B] hover:bg-[#0E382B] hover:text-white text-xs uppercase tracking-wider font-semibold transition-colors"
          >
            Ask on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
