"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Check, Mail, Phone, MapPin, Award, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import InstagramIcon from "@/components/InstagramIcon";
import { POLICY_CONFIG, SITE_CONFIG, TRUST_STRIP_ITEMS } from "@/lib/config/site";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const POPULAR_SEARCHES = [
  { label: "Solitaire Engagement Rings", href: "/shop?category=Solitaires" },
  { label: "Diamond Tennis Bracelets", href: "/shop?category=Bracelets&style=Tennis" },
  { label: "Solitaire Stud Earrings", href: "/shop?category=Earrings" },
  { label: "Modern Diamond Mangalsutra", href: "/shop?category=Bridal" },
  { label: "Graduated Tennis Necklaces", href: "/shop?category=Necklaces&style=Tennis" },
  { label: "Men's 18K Diamond Bands", href: "/shop?category=Rings&gender=Men" },
  { label: "18kt Yellow Gold Jewellery", href: "/shop?metal=Yellow+Gold" },
  { label: "Lucknow Heritage Bridal Sets", href: "/bridal" },
];

export default function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [feedbackMsg, setFeedbackMsg] = useState("");

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim().toLowerCase();
    if (!cleaned || !EMAIL_REGEX.test(cleaned)) {
      setFeedbackMsg("Please enter a valid email address.");
      setStatus("error");
      return;
    }

    setStatus("sending");
    setFeedbackMsg("");

    try {
      const res = await fetch("/api/leads/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emailId: cleaned }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setFeedbackMsg(
          data.error || "Unable to complete subscription right now. Please try again."
        );
        setStatus("error");
        return;
      }

      setFeedbackMsg(
        data.message || "Welcome to The Ayor Circle. We look forward to sharing our journey."
      );
      setStatus("done");
      setEmail("");
    } catch {
      setFeedbackMsg("Network error while subscribing. Please check your connection and try again.");
      setStatus("error");
    }
  };

  return (
    <footer className="bg-[#F5F0EA] border-t border-[#DDD8D0] mt-20 text-ink" role="contentinfo">
      {/* 1. Trust Badges Strip (Miss Jo Assurance Concept) */}
      <div className="border-b border-[#DDD8D0] bg-[#EFEBE4]/60">
        <div className="max-w-content mx-auto px-4 md:px-8 py-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="space-y-1.5 flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#108474] border border-[#DDD8D0] shadow-sm">
              <Award size={18} strokeWidth={1.5} />
            </div>
            <p className="font-serif text-sm font-medium text-ink">{TRUST_STRIP_ITEMS[0].title}</p>
            <p className="text-[11px] text-ink-muted">{TRUST_STRIP_ITEMS[0].desc}</p>
          </div>

          <div className="space-y-1.5 flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#108474] border border-[#DDD8D0] shadow-sm">
              <RotateCcw size={18} strokeWidth={1.5} />
            </div>
            <p className="font-serif text-sm font-medium text-ink">{TRUST_STRIP_ITEMS[1].title}</p>
            <p className="text-[11px] text-ink-muted">{TRUST_STRIP_ITEMS[1].desc}</p>
          </div>

          <div className="space-y-1.5 flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#108474] border border-[#DDD8D0] shadow-sm">
              <ShieldCheck size={18} strokeWidth={1.5} />
            </div>
            <p className="font-serif text-sm font-medium text-ink">{TRUST_STRIP_ITEMS[2].title}</p>
            <p className="text-[11px] text-ink-muted">{TRUST_STRIP_ITEMS[2].desc}</p>
          </div>

          <div className="space-y-1.5 flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#108474] border border-[#DDD8D0] shadow-sm">
              <Truck size={18} strokeWidth={1.5} />
            </div>
            <p className="font-serif text-sm font-medium text-ink">{POLICY_CONFIG.insuredShippingTitle}</p>
            <p className="text-[11px] text-ink-muted">{POLICY_CONFIG.insuredShippingSummary}</p>
          </div>
        </div>

        {/* Accreditation Seal Bar */}
        <div className="border-t border-[#DDD8D0] py-3 bg-[#F5F0EA]">
          <div className="max-w-content mx-auto px-4 md:px-8 flex flex-wrap items-center justify-center gap-6 md:gap-10 text-[11px] text-ink-muted">
            <div className="flex items-center gap-2">
              <Image
                src="/images/certifications/igi-certified.png"
                alt="100% IGI Certified Lab Grown Diamonds"
                width={22}
                height={22}
                className="object-contain"
              />
              <span className="font-medium text-ink">100% IGI Certified</span>
              <span className="text-ink-light hidden sm:inline">· Laser-inscribed diamonds</span>
            </div>
            <span className="hidden sm:inline text-border-medium">•</span>
            <div className="flex items-center gap-2">
              <Image
                src="/images/certifications/bis-hallmark.png"
                alt="BIS Hallmark 750 (18K) Gold Hallmark"
                width={32}
                height={18}
                className="object-contain"
              />
              <span className="font-medium text-ink">BIS Hallmark 750 (18K)</span>
              <span className="text-ink-light hidden sm:inline">· Govt authenticated HUID</span>
            </div>
            <span className="hidden sm:inline text-border-medium">•</span>
            <span className="text-ink-light">Zero Earth Mining · Ethical & Conflict Free</span>
          </div>
        </div>
      </div>

      {/* 2. Newsletter Banner */}
      <div className="border-b border-[#DDD8D0]">
        <div className="max-w-content mx-auto px-6 md:px-8 py-12 md:py-16 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-2">
            <p className="text-[10px] uppercase tracking-[0.24em] font-semibold text-[#C09981]">
              The Ayor Circle
            </p>
            <h2 className="font-serif text-2xl md:text-3xl text-ink leading-tight font-light">
              Invitations to private previews and editorial stories.
            </h2>
            <p className="text-ink-muted text-xs max-w-md leading-relaxed">
              Join our private journal for thoughtful writing on conscious lab-grown brilliance and rare design launches.
            </p>
          </div>

          <div className="lg:col-span-6">
            <form onSubmit={handleSubscribe} className="max-w-md w-full space-y-2" noValidate>
              <div className="relative flex items-center">
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address for The Ayor Circle newsletter
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status === "error") {
                      setStatus("idle");
                      setFeedbackMsg("");
                    }
                  }}
                  placeholder="Enter your email address"
                  className="w-full h-11 bg-transparent border-b border-ink/30 px-1 py-2 text-xs text-ink placeholder:text-ink-subtle focus:outline-none focus:border-[#C09981] transition-colors pr-12"
                  disabled={status === "sending" || status === "done"}
                />
                <button
                  type="submit"
                  disabled={status === "sending" || status === "done"}
                  aria-label="Subscribe to newsletter"
                  className="absolute right-0 top-1/2 -translate-y-1/2 p-2 text-ink hover:text-[#C09981] transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C09981] rounded"
                >
                  <ArrowRight size={16} strokeWidth={1.5} />
                </button>
              </div>

              {status === "done" && (
                <p className="text-xs text-[#108474] flex items-center gap-1.5 pt-1" role="status">
                  <Check size={14} className="flex-shrink-0" />
                  <span>{feedbackMsg}</span>
                </p>
              )}
              {status === "error" && (
                <p className="text-xs text-[#A32D2D] pt-1" role="alert">
                  {feedbackMsg}
                </p>
              )}
            </form>
          </div>
        </div>
      </div>

      {/* 3. Main 4-Column Directory */}
      <div className="max-w-content mx-auto px-6 md:px-8 py-12 md:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-8">
          {/* Column 1: Shop */}
          <div>
            <h3 className="text-xs uppercase tracking-widest font-semibold text-ink mb-4">
              Shop Jewellery
            </h3>
            <ul className="space-y-2.5 text-xs text-ink-muted">
              <li>
                <Link href="/shop" className="hover:text-ink transition-colors">
                  All Fine Jewellery
                </Link>
              </li>
              <li>
                <Link href="/shop?category=Rings" className="hover:text-ink transition-colors">
                  Solitaire Rings
                </Link>
              </li>
              <li>
                <Link href="/shop?category=Earrings" className="hover:text-ink transition-colors">
                  Earrings & Studs
                </Link>
              </li>
              <li>
                <Link href="/shop?category=Pendants" className="hover:text-ink transition-colors">
                  Pendants
                </Link>
              </li>
              <li>
                <Link href="/shop?category=Necklaces" className="hover:text-ink transition-colors">
                  Tennis Necklaces
                </Link>
              </li>
              <li>
                <Link href="/shop?category=Bracelets" className="hover:text-ink transition-colors">
                  Bracelets & Bangles
                </Link>
              </li>
              <li>
                <Link href="/shop?category=Solitaires" className="hover:text-ink transition-colors">
                  Certified Solitaires
                </Link>
              </li>
              <li>
                <Link href="/bridal" className="hover:text-ink transition-colors">
                  Heritage Bridal Suite
                </Link>
              </li>
              <li>
                <Link href="/customize" className="hover:text-ink transition-colors">
                  Design Your Own Ring
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Discover & Help */}
          <div>
            <h3 className="text-xs uppercase tracking-widest font-semibold text-ink mb-4">
              Discover & Care
            </h3>
            <ul className="space-y-2.5 text-xs text-ink-muted">
              <li>
                <Link href="/about" className="hover:text-ink transition-colors">
                  About Ayor
                </Link>
              </li>
              <li>
                <Link href="/world-of-lgd" className="hover:text-ink transition-colors">
                  The World of LGD
                </Link>
              </li>
              <li>
                <Link href="/sustainability" className="hover:text-ink transition-colors">
                  Ethical & Sustainable Craft
                </Link>
              </li>
              <li>
                <Link href="/size-guide" className="hover:text-ink transition-colors">
                  Ring Size & Fitting Guide
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-ink transition-colors">
                  Client FAQ & Dossiers
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Policies & Assurance */}
          <div>
            <h3 className="text-xs uppercase tracking-widest font-semibold text-ink mb-4">
              Client Assurance
            </h3>
            <ul className="space-y-2.5 text-xs text-ink-muted">
              <li>
                <Link href="/shipping" className="hover:text-ink transition-colors">
                  Shipping & Courier Policy
                </Link>
              </li>
              <li>
                <Link href="/returns" className="hover:text-ink transition-colors">
                  {POLICY_CONFIG.returnFullTitle}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-ink transition-colors">
                  Terms & Warranty
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-ink transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li className="pt-2 text-[11px] text-ink-light leading-relaxed">
                Every diamond is independently graded by IGI and laser-inscribed for lifelong security.
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Studio */}
          <div>
            <h3 className="text-xs uppercase tracking-widest font-semibold text-ink mb-4">
              Customer Care & Store
            </h3>
            <div className="space-y-3 text-xs text-ink-muted">
              <p className="flex items-start gap-2">
                <MapPin size={14} className="mt-0.5 text-champagne-accessible flex-shrink-0" />
                <span>{SITE_CONFIG.city}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone size={14} className="text-champagne-accessible flex-shrink-0" />
                <a href={SITE_CONFIG.phoneHref} className="hover:text-ink transition-colors">
                  {SITE_CONFIG.phoneDisplay}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Mail size={14} className="text-champagne-accessible flex-shrink-0" />
                <a href={`mailto:${SITE_CONFIG.contactEmail}`} className="hover:text-ink transition-colors">
                  {SITE_CONFIG.contactEmail}
                </a>
              </p>
              <div className="pt-2">
                <a
                  href={SITE_CONFIG.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-[11px] uppercase tracking-wider text-ink hover:text-champagne-accessible transition-colors font-medium"
                >
                  <InstagramIcon size={14} />
                  <span>{SITE_CONFIG.instagramHandle}</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* 4. Popular Searches Strip (BlueStone Concept) */}
        <div className="mt-12 pt-6 border-t border-border-subtle">
          <p className="text-[10px] uppercase tracking-wider font-semibold text-ink-light mb-2">
            Popular Fine Jewellery Searches
          </p>
          <div className="flex flex-wrap gap-2 text-xs">
            {POPULAR_SEARCHES.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-ink-muted hover:text-ink hover:underline text-[11px] mr-3"
              >
                {link.label} ·
              </Link>
            ))}
          </div>
        </div>

        {/* 5. Payment Methods & Copyright (extra bottom padding clears floating WhatsApp button) */}
        <div className="mt-10 pt-6 pb-14 sm:pb-6 border-t border-border-subtle flex flex-col sm:flex-row items-center justify-between text-xs text-ink-light gap-4 sm:pr-40">
          <div className="flex items-center gap-3">
            <div className="relative h-5 w-20 flex items-center">
              <Image
                src="/site/ayor-logo.svg"
                alt="AYOR"
                fill
                sizes="80px"
                className="object-contain opacity-85"
              />
            </div>
            <p>© {new Date().getFullYear()} Ayor Fine Jewellery. All rights reserved.</p>
          </div>
          <p className="font-serif italic tracking-wider text-sm text-ink-muted">
            Light. Legacy. You.
          </p>
          <div className="flex items-center gap-3 text-[11px]">
            <span>UPI</span>
            <span>•</span>
            <span>Visa</span>
            <span>•</span>
            <span>MasterCard</span>
            <span>•</span>
            <span>NetBanking</span>
            <span>•</span>
            <span>EMI Available</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
