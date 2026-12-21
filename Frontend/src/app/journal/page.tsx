import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import Breadcrumbs from "@/components/Breadcrumbs";
import { JOURNAL_ARTICLES } from "@/data/journal";
import { getCategoryOgImage } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "The Ayor Journal — Diamond Guides, Sizing & Care",
  description:
    "Editorial guides on IGI-certified lab-grown diamonds, 18K BIS gold hallmarking, Indian ring sizing, and 925 sterling silver care.",
  alternates: { canonical: "/journal" },
  openGraph: {
    title: "The Ayor Journal | Ayor Fine Jewellery",
    description:
      "Thoughtful buying guides and gemological insights from our Lucknow studio.",
    images: [{ url: getCategoryOgImage("all"), width: 1200, height: 630, type: "image/jpeg" }],
  },
};

export default function JournalPage() {
  return (
    <div className="max-w-content mx-auto px-4 sm:px-6 md:px-8 py-8 md:py-16 space-y-10">
      <Breadcrumbs items={[{ label: "The Ayor Journal" }]} />

      <div className="max-w-2xl space-y-3">
        <p className="text-[10px] uppercase tracking-[0.24em] font-semibold text-[#8E5B42]">
          Editorial &amp; Buyer Education
        </p>
        <h1 className="font-serif text-3xl sm:text-5xl text-[#1A1A1A] font-light leading-tight">
          The Ayor Journal
        </h1>
        <p className="text-xs sm:text-sm text-[#666666] leading-relaxed">
          Clear, practical guides to IGI grading, 18K gold hallmarking, ring sizing, and jewellery care — crafted to help you choose with certainty.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {JOURNAL_ARTICLES.map((article) => (
          <Link
            key={article.slug}
            href={`/journal/${article.slug}`}
            className="group bg-white border border-[#EAE5DE] hover:border-[#C5A880] rounded-2xl overflow-hidden flex flex-col transition-all"
          >
            <div className="relative aspect-[16/9] bg-[#FAF7F2] overflow-hidden">
              <Image
                src={article.coverImage}
                alt={article.title}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-[#8E5B42] font-semibold">
                  <span>{article.category}</span>
                  <span className="text-[#666666]">{article.readTime}</span>
                </div>
                <h2 className="font-serif text-xl sm:text-2xl text-[#111111] group-hover:text-[#0E382B] leading-snug">
                  {article.title}
                </h2>
                <p className="text-xs text-[#666666] leading-relaxed">{article.excerpt}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E382B]">
                <span>Read Article</span>
                <ArrowRight size={13} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
