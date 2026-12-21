import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowRight, MessageCircle, Sparkles } from "lucide-react";
import Breadcrumbs from "@/components/Breadcrumbs";
import ProductCard from "@/components/ProductCard";
import { CAMPAIGNS, getCampaignBySlug } from "@/data/campaigns";
import { getAllProducts } from "@/lib/data";
import { getCategoryOgImage, getWhatsAppUrl } from "@/lib/config/site";

export const revalidate = 300;

export function generateStaticParams() {
  return CAMPAIGNS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const campaign = getCampaignBySlug(params.slug);
  if (!campaign) {
    return { title: "Campaign Not Found" };
  }
  const ogImage = getCategoryOgImage(campaign.categoryFilter || "all");
  return {
    title: `${campaign.title} — ${campaign.subtitle}`,
    description: campaign.description,
    alternates: { canonical: `/campaigns/${campaign.slug}` },
    openGraph: {
      title: `${campaign.title} | Ayor Fine Jewellery`,
      description: campaign.description,
      images: [{ url: ogImage, width: 1200, height: 630, type: "image/jpeg" }],
    },
  };
}

export default function CampaignPage({ params }: { params: { slug: string } }) {
  const campaign = getCampaignBySlug(params.slug);
  if (!campaign) {
    notFound();
  }

  const allProducts = getAllProducts();
  const curated = allProducts
    .filter((p) => {
      if (
        campaign.categoryFilter &&
        p.category.toLowerCase() === campaign.categoryFilter.toLowerCase()
      ) {
        return true;
      }
      const hay = `${p.name} ${p.subcategory} ${(p.tags || []).join(" ")}`.toLowerCase();
      return campaign.tagKeywords.some((kw) => hay.includes(kw));
    })
    .slice(0, 8);

  return (
    <div className="max-w-content mx-auto px-4 sm:px-6 md:px-8 py-8 md:py-14 space-y-12">
      <Breadcrumbs
        items={[
          { label: "Collections", href: "/collections" },
          { label: campaign.title },
        ]}
      />

      {/* Editorial Campaign Hero */}
      <div className="grid lg:grid-cols-12 gap-8 items-center bg-[#FAF7F2] border border-[#DDD8D0] rounded-2xl overflow-hidden">
        <div className="lg:col-span-7 p-6 sm:p-10 md:p-12 space-y-4">
          <p className="text-[10px] uppercase tracking-[0.24em] font-semibold text-[#8E5B42]">
            {campaign.eyebrow}
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl text-[#1A1A1A] font-light leading-tight">
            {campaign.title}
          </h1>
          <p className="font-serif italic text-base sm:text-lg text-[#555555]">
            {campaign.subtitle}
          </p>
          <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed max-w-xl">
            {campaign.description}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href={campaign.ctaHref}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0E382B] hover:bg-[#144636] text-white text-xs uppercase tracking-wider font-semibold transition-colors"
            >
              <Sparkles size={14} />
              <span>{campaign.ctaLabel}</span>
            </Link>
            <a
              href={getWhatsAppUrl(`Hello AYOR team, I'd like a private styling preview for ${campaign.title}.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#DDD8D0] bg-white hover:border-[#0E382B] text-[#111111] text-xs uppercase tracking-wider font-semibold transition-colors"
            >
              <MessageCircle size={14} className="text-[#1D7F42]" />
              <span>WhatsApp Concierge</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-5 relative aspect-[4/3] lg:aspect-auto lg:h-full min-h-[260px]">
          <Image
            src={campaign.heroImage}
            alt={campaign.title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 42vw"
            className="object-cover"
          />
        </div>
      </div>

      {/* Key Campaign Highlights */}
      <div className="grid sm:grid-cols-3 gap-4">
        {campaign.highlights.map((item) => (
          <div
            key={item.title}
            className="bg-white border border-[#EAE5DE] rounded-2xl p-5 space-y-1.5"
          >
            <h2 className="font-serif text-lg text-[#111111]">{item.title}</h2>
            <p className="text-xs text-[#666666] leading-relaxed">{item.detail}</p>
          </div>
        ))}
      </div>

      {/* Curated Campaign Pieces */}
      <div className="space-y-6">
        <div className="flex items-end justify-between gap-4 border-b border-[#EAE5DE] pb-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#8E5B42]">
              Curated Pieces
            </p>
            <h2 className="font-serif text-2xl md:text-3xl text-[#111111]">
              Featured in {campaign.title}
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E382B] hover:underline"
          >
            <span>Browse All</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {curated.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
}
