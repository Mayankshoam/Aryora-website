import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Breadcrumbs from "@/components/Breadcrumbs";
import { getJournalArticle, JOURNAL_ARTICLES } from "@/data/journal";
import { getAbsoluteUrl } from "@/lib/config/site";

export function generateStaticParams() {
  return JOURNAL_ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const article = getJournalArticle(params.slug);
  if (!article) return { title: "Article Not Found" };
  return {
    title: article.title,
    description: article.excerpt,
    alternates: { canonical: `/journal/${article.slug}` },
    openGraph: {
      title: `${article.title} | The Ayor Journal`,
      description: article.excerpt,
      images: [{ url: getAbsoluteUrl(article.coverImage), width: 1200, height: 630 }],
    },
  };
}

export default function JournalArticlePage({ params }: { params: { slug: string } }) {
  const article = getJournalArticle(params.slug);
  if (!article) {
    notFound();
  }

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 md:px-8 py-8 md:py-16 space-y-8">
      <Breadcrumbs
        items={[
          { label: "The Ayor Journal", href: "/journal" },
          { label: article.title },
        ]}
      />

      <header className="space-y-3">
        <p className="text-[10px] uppercase tracking-[0.24em] font-semibold text-[#8E5B42]">
          {article.category} · {article.readTime}
        </p>
        <h1 className="font-serif text-3xl sm:text-5xl text-[#1A1A1A] font-light leading-tight">
          {article.title}
        </h1>
        <p className="text-xs text-[#666666]">
          By {article.author} · {article.publishedAt}
        </p>
      </header>

      <div className="relative aspect-[16/9] rounded-2xl overflow-hidden border border-[#EAE5DE] bg-[#FAF7F2]">
        <Image
          src={article.coverImage}
          alt={article.title}
          fill
          priority
          sizes="(max-width: 768px) 100vw, 768px"
          className="object-cover"
        />
      </div>

      <p className="text-sm sm:text-base text-[#333333] leading-relaxed font-light">
        {article.excerpt}
      </p>

      <div className="space-y-6 pt-2">
        {article.sections.map((section) => (
          <section key={section.heading} className="space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl text-[#111111]">{section.heading}</h2>
            <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">{section.body}</p>
          </section>
        ))}
      </div>

      <div className="border-t border-[#EAE5DE] pt-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/journal"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#666666] hover:text-[#111111]"
        >
          <ArrowLeft size={13} />
          <span>Back to Journal</span>
        </Link>
        <Link
          href={article.relatedHref}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0E382B] hover:bg-[#144636] text-white text-xs font-semibold transition-colors"
        >
          <span>{article.relatedLabel}</span>
          <ArrowRight size={13} />
        </Link>
      </div>
    </article>
  );
}
