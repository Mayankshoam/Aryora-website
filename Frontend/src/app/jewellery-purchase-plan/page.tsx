import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import { CalendarCheck, ShieldCheck, Sparkles, MessageCircle, ArrowRight } from "lucide-react";
import { getCategoryOgImage, getWhatsAppUrl, SITE_CONFIG } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Jewellery Purchase Plan — Monthly Savings & Enrolment",
  description:
    "Plan ahead for IGI-certified lab-grown diamonds and 18K BIS-hallmarked gold with Ayor's flexible Jewellery Purchase Plan.",
  alternates: { canonical: "/jewellery-purchase-plan" },
  openGraph: {
    title: "Ayor Jewellery Purchase Plan",
    description:
      "Flexible monthly savings plan towards certified lab-grown diamond and 18K gold jewellery.",
    images: [{ url: getCategoryOgImage("solitaires"), width: 1200, height: 630, type: "image/jpeg" }],
  },
};

export default function JewelleryPurchasePlanPage() {
  return (
    <div className="max-w-content mx-auto px-4 sm:px-6 md:px-8 py-8 md:py-16 space-y-12">
      <Breadcrumbs items={[{ label: "Jewellery Purchase Plan" }]} />

      <div className="bg-[#FAF7F2] border border-[#DDD8D0] rounded-2xl p-6 sm:p-10 md:p-12 space-y-5 max-w-4xl">
        <p className="text-[10px] uppercase tracking-[0.24em] font-semibold text-[#7A4B33]">
          Smart Planning · {SITE_CONFIG.brandName} Studio
        </p>
        <h1 className="font-serif text-3xl sm:text-5xl text-[#111111] font-medium leading-tight">
          Ayor Jewellery Purchase Plan
        </h1>
        <p className="text-sm sm:text-base text-[#2E2E2E] leading-relaxed">
          Reserve and build comfortably toward your milestone solitaire, bridal suite, or 18K gold heirloom through flexible monthly contributions — with transparent pricing and zero hidden markups at redemption.
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          <a
            href={getWhatsAppUrl(
              `Hello ${SITE_CONFIG.brandName} team, I would like details and enrolment terms for the Jewellery Purchase Plan.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0E382B] hover:bg-[#144636] text-white text-xs uppercase tracking-wider font-semibold transition-colors"
          >
            <MessageCircle size={14} />
            <span>Enquire &amp; Enrol via WhatsApp</span>
          </a>
          <Link
            href="/shop?category=Solitaires"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#DDD8D0] bg-white hover:border-[#0E382B] text-[#111111] text-xs uppercase tracking-wider font-semibold transition-colors"
          >
            <span>Explore Eligible Pieces</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-white border border-[#EAE5DE] rounded-2xl p-6 space-y-2.5">
          <CalendarCheck size={22} className="text-[#0E382B]" />
          <h2 className="font-serif text-xl text-[#111111]">Flexible Monthly Instalments</h2>
          <p className="text-xs sm:text-sm text-[#2E2E2E] leading-relaxed">
            Choose a monthly plan budget tailored to your upcoming wedding, anniversary, or milestone purchase, confirmed in writing by our Lucknow studio.
          </p>
        </div>

        <div className="bg-white border border-[#EAE5DE] rounded-2xl p-6 space-y-2.5">
          <ShieldCheck size={22} className="text-[#0E382B]" />
          <h2 className="font-serif text-xl text-[#111111]">100% IGI &amp; BIS 750 Assurance</h2>
          <p className="text-xs sm:text-sm text-[#2E2E2E] leading-relaxed">
            Redeem your accumulated balance across IGI-certified lab-grown diamonds, 18K BIS-hallmarked gold settings, and bespoke 3D ring orders.
          </p>
        </div>

        <div className="bg-white border border-[#EAE5DE] rounded-2xl p-6 space-y-2.5">
          <Sparkles size={22} className="text-[#7A4B33]" />
          <h2 className="font-serif text-xl text-[#111111]">Transparent Price Breakup</h2>
          <p className="text-xs sm:text-sm text-[#2E2E2E] leading-relaxed">
            At redemption, you receive our standard itemized metal, stone, making charge, and GST breakdown with full clarity and zero surprise fees.
          </p>
        </div>
      </div>
    </div>
  );
}
