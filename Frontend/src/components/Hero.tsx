"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { Play, Pause, ArrowRight, Sparkles } from "lucide-react";

interface HeroProps {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
}

export default function Hero({
  eyebrow = "Awadhi Fine Jewellery Studio · Lab-Grown Diamonds",
  title = "Light. Legacy. You.",
  subtitle = "IGI-certified lab-grown diamonds handcrafted in BIS-hallmarked 18K gold and 925 Sterling Silver — designed in Lucknow for modern India.",
}: HeroProps) {
  const [enableVideo, setEnableVideo] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Lazy-attach background video only on desktop/non-saveData after first paint for optimal mobile LCP
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isDesktop = window.matchMedia("(min-width: 768px)").matches;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (reduced || !isDesktop || conn?.saveData) return;

    const timer = window.setTimeout(() => {
      setEnableVideo(true);
    }, 1200);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!enableVideo) return;
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video.defaultMuted = true;
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }
  }, [enableVideo]);

  const togglePlay = () => {
    if (!enableVideo) {
      setEnableVideo(true);
      return;
    }
    const video = videoRef.current;
    if (!video) return;
    if (isPlaying) {
      video.pause();
      setIsPlaying(false);
    } else {
      video.muted = true;
      video.play().then(() => setIsPlaying(true)).catch(() => null);
    }
  };

  return (
    <section
      aria-label="Ayor Featured Campaign"
      className="relative w-full h-[540px] sm:h-[580px] lg:h-[640px] flex items-center bg-[#092119] overflow-hidden"
    >
      {/* LCP-Priority Hero Poster Image (always renders SSR with zero layout shift) */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/site/hero-banner.jpg"
          alt="Ayor 18K yellow gold IGI-certified solitaire diamond ring beside a 925 Sterling Silver diamond tennis bracelet"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />

        {/* Lazy looping campaign video layered above poster only when active */}
        {enableVideo && (
          <video
            ref={videoRef}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            poster="/site/hero-banner.jpg"
            aria-hidden="true"
            className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700 ${
              isPlaying ? "opacity-90" : "opacity-0"
            }`}
          >
            <source src="/videos/hero-desktop.mp4" type="video/mp4" />
          </video>
        )}

        {/* Editorial gradient scrim for crisp contrast on left typography column */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#071A13]/95 via-[#071A13]/75 to-[#071A13]/20 md:to-transparent" />
      </div>

      {/* Editorial Copy & Two Clear CTAs */}
      <div className="relative z-10 max-w-content mx-auto px-5 sm:px-8 w-full">
        <div className="max-w-xl space-y-5">
          <p className="text-[10px] sm:text-xs uppercase tracking-[0.26em] font-semibold text-[#E2C6B0]">
            {eyebrow}
          </p>

          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#FDFBF9] font-light leading-[1.08] tracking-[-0.01em]">
            {title}
          </h1>

          <p className="text-sm sm:text-base text-[#F2ECE4] leading-relaxed max-w-lg font-light">
            {subtitle}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3.5">
            <Link
              href="/shop?category=rings"
              className="px-7 py-3.5 rounded-xl bg-[#C09981] hover:bg-[#A97B63] text-white text-xs uppercase tracking-wider font-semibold inline-flex items-center gap-2 shadow-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span>Shop Rings</span>
              <ArrowRight size={14} />
            </Link>

            <Link
              href="/customize"
              className="px-6 py-3.5 rounded-xl border border-white/80 bg-[#071A13]/40 hover:bg-white hover:text-[#111111] text-white text-xs uppercase tracking-wider font-semibold inline-flex items-center gap-2 backdrop-blur-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Sparkles size={14} />
              <span>Design Your Ring</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Subtle Ambient Film Toggle */}
      <button
        type="button"
        onClick={togglePlay}
        aria-label={isPlaying ? "Pause background showcase video" : "Play background showcase video"}
        className="hidden sm:flex absolute bottom-5 right-5 z-20 w-10 h-10 rounded-full bg-[#071A13]/75 hover:bg-[#071A13] text-[#FDFBF9] items-center justify-center backdrop-blur-sm transition-colors border border-white/25"
      >
        {isPlaying ? <Pause size={14} /> : <Play size={14} className="ml-0.5" />}
      </button>
    </section>
  );
}
