"use client";

import Image from "next/image";
import Link from "next/link";
import { Star, Camera, MessageCircle, Mail, CheckCircle2 } from "lucide-react";
import type { ProductReview, CustomerPhotoItem } from "@/data/reviews";
import { SITE_CONFIG, getWhatsAppUrl } from "@/lib/config/site";

interface ProductReviewsSectionProps {
  productName: string;
  reviews: ProductReview[];
  customerPhotos: CustomerPhotoItem[];
  isDevMode: boolean;
}

export default function ProductReviewsSection({
  productName,
  reviews,
  customerPhotos,
  isDevMode,
}: ProductReviewsSectionProps) {
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null;

  const shareReviewUrl = getWhatsAppUrl(
    `Hello ${SITE_CONFIG.brandName}, I'd like to share a review or photo for ${productName}.`
  );

  return (
    <section
      aria-labelledby="product-reviews-heading"
      className="mt-14 pt-10 border-t border-[#DDD8D0] space-y-8"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[10px] uppercase tracking-[0.22em] font-semibold text-[#8E5B42]">
            Verified Patron Feedback
          </p>
          <div className="flex items-center gap-3 flex-wrap">
            <h2
              id="product-reviews-heading"
              className="font-serif text-2xl md:text-3xl text-[#1A1A1A] font-light"
            >
              Client Reviews &amp; Gallery
            </h2>
            {isDevMode && (reviews.some((r) => r.isSample) || customerPhotos.some((p) => p.isSample)) && (
              <span className="text-[10px] uppercase tracking-wider font-semibold px-2.5 py-0.5 rounded-full bg-[#FAF7F2] border border-[#C09981]/60 text-[#8E5B42]">
                Sample Data · Dev Mode Only
              </span>
            )}
          </div>
        </div>

        {avgRating ? (
          <div className="flex items-center gap-2 bg-[#FAF7F2] border border-[#DDD8D0] px-4 py-2 rounded-xl text-xs">
            <div className="flex items-center gap-0.5 text-[#C09981]" aria-label={`${avgRating} out of 5 stars`}>
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={13} fill="currentColor" />
              ))}
            </div>
            <strong className="text-[#111111]">{avgRating} / 5</strong>
            <span className="text-[#666666]">({reviews.length} reviews)</span>
          </div>
        ) : null}
      </div>

      {/* Reviews Grid or Honest Production Empty State */}
      {reviews.length > 0 ? (
        <div className="grid md:grid-cols-3 gap-5">
          {reviews.map((rev) => (
            <article
              key={rev.id}
              className="bg-white border border-[#DDD8D0] rounded-2xl p-5 space-y-3 flex flex-col justify-between shadow-2xs"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5 text-[#C09981]">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} size={13} fill="currentColor" />
                    ))}
                  </div>
                  <span className="text-[10px] font-medium text-[#0E382B] inline-flex items-center gap-1">
                    <CheckCircle2 size={11} />
                    {rev.verified ? "Verified Buyer" : "Dev Sample"}
                  </span>
                </div>

                <p className="text-xs text-[#4A4A4A] leading-relaxed">&ldquo;{rev.text}&rdquo;</p>

                {rev.photoUrl && (
                  <div className="relative h-24 w-24 rounded-xl overflow-hidden border border-[#DDD8D0] bg-[#FAF7F2]">
                    <Image
                      src={rev.photoUrl}
                      alt={`Photo uploaded with review by ${rev.author}`}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#F0EBE1] flex items-center justify-between text-[11px]">
                <strong className="text-[#111111]">{rev.author}</strong>
                <span className="text-[#666666]">
                  {rev.city} · {rev.date}
                </span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="bg-[#FAF7F2] border border-[#DDD8D0] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-xl">
            <h3 className="font-serif text-xl text-[#111111]">
              Verified Reviews Published Strictly After Order Confirmation
            </h3>
            <p className="text-xs text-[#4A4A4A] leading-relaxed">
              We never publish unverified or placeholder testimonials on live products. Recently received your piece? Share a photo or feedback directly with our studio.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 flex-shrink-0">
            <a
              href={shareReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-xl bg-[#0E382B] hover:bg-[#144636] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <MessageCircle size={13} />
              <span>Share via WhatsApp</span>
            </a>
            <a
              href={`mailto:${SITE_CONFIG.contactEmail}?subject=${encodeURIComponent(`Review for ${productName}`)}`}
              className="px-4 py-2.5 rounded-xl border border-[#0E382B] text-[#0E382B] hover:bg-[#0E382B] hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <Mail size={13} />
              <span>Email Review</span>
            </a>
          </div>
        </div>
      )}

      {/* Customer Photo Strip */}
      {customerPhotos.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
              <Camera size={14} className="text-[#8E5B42]" />
              <span>Customer Moments (#AyorLegacy)</span>
            </p>
            <a
              href={SITE_CONFIG.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-[#8E5B42] hover:underline"
            >
              {SITE_CONFIG.instagramHandle} →
            </a>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            {customerPhotos.map((photo) => (
              <div
                key={photo.id}
                className="group relative aspect-square rounded-xl overflow-hidden border border-[#DDD8D0] bg-[#FAF7F2]"
              >
                <Image
                  src={photo.imageUrl}
                  alt={photo.caption}
                  fill
                  sizes="(max-width: 640px) 50vw, 25vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-2.5">
                  <p className="text-[11px] font-medium text-white truncate">{photo.caption}</p>
                  <p className="text-[10px] text-white/80">{photo.city}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
