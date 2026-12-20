import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Award, ExternalLink, ShieldCheck, Search, MessageCircle } from "lucide-react";
import { IGI_VERIFICATION_CONFIG } from "@/config/commerce";
import { getCategoryOgImage, getWhatsAppUrl, SITE_CONFIG } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Verify Your IGI Certificate & BIS Hallmark",
  description:
    "Verify your Ayor lab-grown diamond IGI dossier directly on the official International Gemological Institute registry or check BIS 750 HUID gold hallmarks.",
  alternates: { canonical: "/verify-certificate" },
  openGraph: {
    title: "Verify Your IGI Certificate — Ayor Fine Jewellery",
    description:
      "Independent verification guide for IGI laser-inscribed diamond dossiers and BIS 750 HUID hallmarks.",
    images: [{ url: getCategoryOgImage("solitaires"), width: 1200, height: 630, type: "image/jpeg" }],
  },
};

interface VerifyCertificateProps {
  searchParams?: Record<string, string | string[] | undefined>;
}

export default function VerifyCertificatePage({ searchParams = {} }: VerifyCertificateProps) {
  const rawReport = searchParams.report;
  const reportNumber = Array.isArray(rawReport) ? rawReport[0] || "" : rawReport || "";

  const whatsappCertHelp = getWhatsAppUrl(
    reportNumber
      ? `Hello ${SITE_CONFIG.brandName}, please help verify certificate / order dossier ${reportNumber}.`
      : `Hello ${SITE_CONFIG.brandName}, I'd like help verifying my IGI diamond certificate or BIS HUID.`
  );

  return (
    <div className="max-w-content mx-auto px-4 sm:px-6 md:px-8 py-8 md:py-16 space-y-12">
      <Breadcrumbs items={[{ label: "Verify Your Certificate" }]} />

      <div className="grid lg:grid-cols-12 gap-8 items-center bg-[#FAF7F2] border border-[#DDD8D0] rounded-2xl p-6 sm:p-10">
        <div className="lg:col-span-8 space-y-4">
          <p className="text-[10px] uppercase tracking-[0.24em] font-semibold text-[#8E5B42]">
            Independent Laboratory Traceability
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl text-[#1A1A1A] font-light leading-tight">
            Verify Your Diamond Certificate
          </h1>
          <p className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed">
            Every IGI-certified Ayor diamond is laser-inscribed on the girdle with a unique report ID matching its physical laboratory dossier. Check any report number directly on the official IGI registry below.
          </p>

          {reportNumber ? (
            <div className="bg-white border border-[#0E382B]/40 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#666666] font-semibold">
                  Reference / Dossier Query
                </p>
                <p className="font-mono text-base font-bold text-[#0E382B]">{reportNumber}</p>
              </div>
              <a
                href={`${IGI_VERIFICATION_CONFIG.portalUrl}?r=${encodeURIComponent(reportNumber)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 rounded-xl bg-[#0E382B] hover:bg-[#144636] text-white text-xs uppercase tracking-wider font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>Check on IGI.org</span>
                <ExternalLink size={14} />
              </a>
            </div>
          ) : null}

          {/* Official Verification Form + External Redirect Link */}
          <form
            action={IGI_VERIFICATION_CONFIG.portalUrl}
            method="get"
            target="_blank"
            className="flex flex-col sm:flex-row gap-3 pt-1"
          >
            <label htmlFor="igi-report-input" className="sr-only">
              Enter IGI Report Number
            </label>
            <div className="relative flex-1">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8E5B42] pointer-events-none"
              />
              <input
                id="igi-report-input"
                name="r"
                type="text"
                defaultValue={reportNumber}
                placeholder="Enter IGI Report Number (e.g. LG512345678)"
                className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#DDD8D0] bg-white text-xs sm:text-sm text-[#111111] focus:outline-none focus:border-[#0E382B]"
                required
              />
            </div>
            <button
              type="submit"
              className="h-11 px-6 rounded-xl bg-[#0E382B] hover:bg-[#144636] text-white text-xs uppercase tracking-wider font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>{IGI_VERIFICATION_CONFIG.portalLabel}</span>
              <ExternalLink size={14} />
            </button>
          </form>

          <p className="text-[11px] text-[#666666]">{IGI_VERIFICATION_CONFIG.disclaimer}</p>
        </div>

        <div className="lg:col-span-4 flex flex-col items-center justify-center gap-4 bg-white border border-[#EAE5DE] rounded-2xl p-6 text-center shadow-xs">
          <div className="relative w-24 h-24 rounded-full border border-[#DDD8D0] p-3 flex items-center justify-center">
            <Image
              src="/images/certifications/igi-certified.png"
              alt="International Gemological Institute (IGI)"
              width={72}
              height={72}
              className="object-contain"
            />
          </div>
          <div className="space-y-1">
            <h2 className="font-serif text-lg text-[#111111]">Independent Grading</h2>
            <p className="text-xs text-[#666666]">
              Cut, Color, Clarity, Carat Weight, and Laser Inscription verified globally on{" "}
              <a
                href={IGI_VERIFICATION_CONFIG.portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0E382B] font-semibold underline"
              >
                igi.org/verify-your-report
              </a>
              .
            </p>
          </div>
        </div>
      </div>

      {/* How to Check Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-white border border-[#DDD8D0] rounded-2xl p-6 space-y-2.5">
          <Award size={20} className="text-[#0E382B]" />
          <h2 className="font-serif text-xl text-[#111111]">1. Locate Your Report Number</h2>
          <p className="text-xs text-[#4A4A4A] leading-relaxed">
            Find the alphanumeric IGI Report ID printed inside your Ayor presentation dossier and order confirmation email.
          </p>
        </div>
        <div className="bg-white border border-[#DDD8D0] rounded-2xl p-6 space-y-2.5">
          <ShieldCheck size={20} className="text-[#0E382B]" />
          <h2 className="font-serif text-xl text-[#111111]">2. Match Girdle Inscription</h2>
          <p className="text-xs text-[#4A4A4A] leading-relaxed">
            Under 10x jeweller loupe magnification, solitaires reveal the same IGI serial number micro-inscribed along the diamond girdle.
          </p>
        </div>
        <div className="bg-white border border-[#DDD8D0] rounded-2xl p-6 space-y-2.5">
          <MessageCircle size={20} className="text-[#25D366]" />
          <h2 className="font-serif text-xl text-[#111111]">3. Verify Gold BIS HUID</h2>
          <p className="text-xs text-[#4A4A4A] leading-relaxed">
            18K gold creations carry a 6-character alphanumeric BIS Hallmark HUID code verifiable in the official BIS Care app.
          </p>
        </div>
      </div>

      <div className="bg-white border border-[#DDD8D0] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="font-serif text-lg text-[#111111]">Need a copy of your certificate?</p>
          <p className="text-xs text-[#666666]">
            Message our Lucknow atelier with your Order ID and we will share your digital dossier.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a
            href={whatsappCertHelp}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2.5 rounded-xl bg-[#0E382B] text-white text-xs font-semibold inline-flex items-center gap-2"
          >
            <MessageCircle size={14} />
            <span>Concierge WhatsApp</span>
          </a>
          <Link
            href="/shop?category=Solitaires"
            className="px-5 py-2.5 rounded-xl border border-[#DDD8D0] text-[#111111] hover:border-[#0E382B] text-xs font-semibold"
          >
            Explore IGI Solitaires
          </Link>
        </div>
      </div>
    </div>
  );
}
