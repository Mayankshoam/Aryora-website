"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Sparkles, X, Heart, ShieldCheck, ArrowRight, Volume2, VolumeX, CheckCircle2, Phone, Tag } from "lucide-react";
import {
  loginWithMobile,
  isValidIndianMobile,
  toggleCustomerWishlist,
  issueWelcomeCoupon,
  markCouponTorn,
  CustomerCoupon,
} from "@/lib/customerStore";
import { useAryoraStore } from "@/lib/store";
import TearTicket from "@/components/TearTicket";

export default function NamasteWelcome() {
  const [isOpen, setIsOpen] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [mobileNumber, setMobileNumber] = useState("");
  const [ageGroup, setAgeGroup] = useState("");
  const [inputError, setInputError] = useState("");
  const [discountUnlocked, setDiscountUnlocked] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [issuedCoupon, setIssuedCoupon] = useState<CustomerCoupon | null>(null);
  const [ticketTorn, setTicketTorn] = useState(false);
  const [hasPendingWishlist, setHasPendingWishlist] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    // Check if user has already seen welcome during this browsing session
    const seen = sessionStorage.getItem("ayor_welcome_greeted");
    if (!seen) {
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, []);

  // Listen for custom trigger event to replay welcome video anytime
  useEffect(() => {
    const handleReplay = () => {
      setHasEntered(false);
      if (typeof window !== "undefined" && localStorage.getItem("ayor_pending_wishlist_slug")) {
        setHasPendingWishlist(true);
      }
      setIsOpen(true);
    };
    window.addEventListener("ayor_replay_welcome", handleReplay);
    return () => window.removeEventListener("ayor_replay_welcome", handleReplay);
  }, []);

  const handleDismiss = () => {
    setIsOpen(false);
    sessionStorage.setItem("ayor_welcome_greeted", "true");
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("ayor_welcome_closed"));
    }
  };

  const handleEnterStore = () => {
    setHasEntered(true);
    setTimeout(() => {
      handleDismiss();
    }, 450);
  };

  const toggleSound = () => {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted;
      setIsMuted(videoRef.current.muted);
    }
  };

  // Instant Mobile Login without OTP + 10% Discount Activation
  const handleClaimDiscount = (e: React.FormEvent) => {
    e.preventDefault();
    setInputError("");

    const clean = mobileNumber.replace(/\D/g, "");
    if (!isValidIndianMobile(clean)) {
      setInputError("Please enter a valid 10-digit mobile number.");
      return;
    }

    try {
      const res = loginWithMobile(clean);
      const coupon = issueWelcomeCoupon(clean);
      setCustomerId(res.customer.customerId);
      setIssuedCoupon(coupon);
      setTicketTorn(coupon.torn);
      setDiscountUnlocked(true);

      // If triggered by a guest wishlist click, automatically add the pending item
      if (typeof window !== "undefined") {
        const pending = localStorage.getItem("ayor_pending_wishlist_slug");
        if (pending) {
          toggleCustomerWishlist(res.customer.customerId, pending);
          useAryoraStore.getState().toggleWishlist(pending);
          localStorage.removeItem("ayor_pending_wishlist_slug");
          setHasPendingWishlist(false);
        }
      }
    } catch (err: any) {
      setInputError(err.message || "Failed to register mobile.");
    }
  };

  // Escape closes welcome modal
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleDismiss();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const handleSelectAgeGroup = (group: string) => {
    const next = ageGroup === group ? "" : group;
    setAgeGroup(next);
    if (typeof window !== "undefined") {
      if (next) {
        localStorage.setItem("ayor_visitor_age_group", next);
        fetch("/api/analytics/insights", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ eventType: "age_group_set", ageGroup: next }),
        }).catch(() => null);
      } else {
        localStorage.removeItem("ayor_visitor_age_group");
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="namaste-welcome-title"
      className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 transition-all duration-700 ${
        hasEntered ? "opacity-0 pointer-events-none scale-105" : "opacity-100"
      }`}
      style={{
        backgroundColor: "rgba(14, 56, 43, 0.82)",
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
      }}
    >
      {/* 3D Perspective Modal Card */}
      <div
        className="relative w-full max-w-4xl bg-gradient-to-b from-[#FFFDF9] via-[#FAF7F2] to-[#F5EFEB] border-2 border-[#C5A880]/70 rounded-3xl p-5 sm:p-8 md:p-10 shadow-2xl overflow-hidden animate-fadeIn"
        style={{
          perspective: "1200px",
          boxShadow: "0 25px 65px -15px rgba(14, 56, 43, 0.5), 0 0 50px rgba(197, 168, 128, 0.35)",
        }}
      >
        {/* Subtle Decorative Gold Corner Filigrees */}
        <div className="absolute top-0 left-0 w-24 h-24 border-t-2 border-l-2 border-[#C5A880]/50 rounded-tl-3xl pointer-events-none" />
        <div className="absolute top-0 right-0 w-24 h-24 border-t-2 border-r-2 border-[#C5A880]/50 rounded-tr-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-24 h-24 border-b-2 border-l-2 border-[#C5A880]/50 rounded-bl-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-24 h-24 border-b-2 border-r-2 border-[#C5A880]/50 rounded-br-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={handleDismiss}
          className="absolute top-4 right-4 sm:top-6 sm:right-6 w-9 h-9 rounded-full bg-white/90 hover:bg-white border border-[#DDD8D0] flex items-center justify-center text-[#666666] hover:text-[#111111] transition-colors z-30 shadow-xs"
          aria-label="Close welcome"
        >
          <X size={18} />
        </button>

        {/* MAIN STAGE */}
        <div className="relative flex flex-col md:flex-row items-center gap-6 md:gap-8 pt-1">
          {/* LEFT: LIVE NAMASTE VIDEO */}
          <div className="w-full md:w-1/2 flex-shrink-0">
            <div className="relative group rounded-2xl overflow-hidden border-2 border-[#C5A880] shadow-2xl bg-black aspect-[16/10] sm:aspect-[16/10]">
              <div className="absolute -inset-1 bg-gradient-to-r from-[#C5A880]/40 to-[#E8D8C0]/40 rounded-2xl blur-md opacity-75 pointer-events-none" />

              <video
                ref={videoRef}
                src="/videos/welcome-namaste.mp4"
                autoPlay
                loop
                muted={isMuted}
                playsInline
                className="relative z-10 w-full h-full object-cover rounded-2xl"
              />

              <div className="absolute bottom-3 left-3 z-20 flex items-center gap-2">
                <span className="bg-[#0E382B]/90 backdrop-blur-xs text-white text-[10px] uppercase font-semibold tracking-widest px-3 py-1 rounded-full shadow-md border border-[#C5A880]/60">
                  Welcome to AYOR
                </span>
              </div>

              <button
                type="button"
                onClick={toggleSound}
                className="absolute top-3 right-3 z-20 bg-black/50 hover:bg-black/75 text-white p-2 rounded-full backdrop-blur-xs transition-colors"
                title={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              </button>
            </div>
            <p className="text-[10px] text-center text-[#888888] mt-2 font-serif italic">
              Fine Jewellery &amp; Solitaires
            </p>
          </div>

          {/* RIGHT: ROYAL WELCOME & AESTHETIC 10% DISCOUNT CARD */}
          <div className="w-full md:w-1/2 text-center md:text-left space-y-3.5 z-10">
            <div className="inline-flex items-center gap-1.5 bg-[#0E382B]/5 border border-[#0E382B]/15 px-3 py-1 rounded-full">
              <Sparkles size={12} className="text-[#C5A880]" />
              <span className="text-[10px] uppercase tracking-widest font-semibold text-[#0E382B]">
                Welcome
              </span>
              <Sparkles size={12} className="text-[#C5A880]" />
            </div>

            <div className="space-y-0.5">
              <h2
                id="namaste-welcome-title"
                className="font-serif text-2xl sm:text-3xl text-[#111111] font-normal leading-tight"
              >
                Welcome to <span className="text-[#0E382B] font-semibold">AYOR</span>
              </h2>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#C5A880] font-medium">
                Fine Jewellery &amp; Solitaire Studio
              </p>
            </div>

            {/* Minimalist Member Access & Privilege Card */}
            <div className="bg-[#FAF7F2] border border-[#E5E0D8] p-4 rounded-2xl shadow-sm space-y-3 text-left relative">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-serif font-medium text-[#0E382B] flex items-center gap-1.5">
                  <Sparkles size={12} className="text-[#C09981]" />
                  <span>Welcome Privilege</span>
                </span>
                <span className="text-[10px] text-[#666666] tracking-wide uppercase">
                  10% First Order Benefit
                </span>
              </div>

              {!discountUnlocked ? (
                <>
                  {hasPendingWishlist && (
                    <div className="bg-white border border-[#E5E0D8] p-2.5 rounded-xl flex items-center gap-2 text-[11px] text-[#0E382B]">
                      <Heart size={13} className="text-[#C09981] fill-[#C09981]" />
                      <span>Sign in to save this item to your wishlist</span>
                    </div>
                  )}

                  <form onSubmit={handleClaimDiscount} className="space-y-2.5">
                    <div className="flex items-center gap-2">
                      <div className="bg-white border border-[#E5E0D8] px-3 py-2 rounded-xl text-xs font-medium text-[#111111]">
                        🇮🇳 +91
                      </div>
                      <label htmlFor="namaste-mobile-input" className="sr-only">
                        10-digit Indian mobile number
                      </label>
                      <input
                        id="namaste-mobile-input"
                        name="mobileNumber"
                        type="tel"
                        maxLength={10}
                        placeholder="Enter 10-digit mobile number"
                        value={mobileNumber}
                        onChange={(e) => {
                          setMobileNumber(e.target.value);
                          if (inputError) setInputError("");
                        }}
                        className="flex-1 bg-white border border-[#E5E0D8] px-3.5 py-2 rounded-xl text-xs text-[#111111] focus:outline-none focus:border-[#0E382B] transition-colors"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] text-[#666666] block">
                        Your age group (optional — helps tailor recommendations)
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {["18-24", "25-34", "35-44", "45-54", "55+"].map((grp) => (
                          <button
                            key={grp}
                            type="button"
                            onClick={() => handleSelectAgeGroup(grp)}
                            className={`px-2 py-0.5 rounded-full text-[10px] border transition-colors ${
                              ageGroup === grp
                                ? "bg-[#0E382B] text-white border-[#0E382B]"
                                : "bg-white text-[#555555] border-[#E5E0D8] hover:border-[#0E382B]"
                            }`}
                          >
                            {grp}
                          </button>
                        ))}
                      </div>
                    </div>

                    {inputError && <p className="text-[11px] text-red-600">{inputError}</p>}

                    <button
                      type="submit"
                      className="w-full bg-[#0E382B] hover:bg-[#144636] text-white py-2.5 px-4 rounded-xl text-xs uppercase tracking-wider font-medium shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Enter Store</span>
                      <ArrowRight size={13} />
                    </button>
                  </form>
                </>
              ) : (
                <div className="space-y-3 animate-fadeIn">
                  {issuedCoupon && (
                    <div className="flex flex-col items-center">
                      <TearTicket
                        image={issuedCoupon.productImage}
                        imageAlt={issuedCoupon.productTitle}
                        width={370}
                        height={176}
                        stubSize={114}
                        radius={14}
                        holes={9}
                        holeSize={5}
                        background="#0E382B"
                        stubBackground="#144636"
                        color="#FDFBF9"
                        borderColor="rgba(197, 168, 128, 0.55)"
                        torn={ticketTorn}
                        onTear={() => {
                          setTicketTorn(true);
                          markCouponTorn(issuedCoupon.code);
                        }}
                        ariaLabel="Tear to claim your 10% welcome coupon"
                        stub={
                          <div className="flex flex-col items-center justify-center h-full text-center px-2">
                            <span className="text-[9px] uppercase tracking-[0.2em] text-[#C5A880] font-semibold">
                              Tear Here
                            </span>
                            <span className="font-serif text-xl text-white font-semibold mt-0.5">
                              10% OFF
                            </span>
                            <span className="text-[9px] text-white/75 mt-1">
                              Welcome Wallet
                            </span>
                          </div>
                        }
                      >
                        <div className="flex flex-col justify-between h-full p-3.5 text-left">
                          <div>
                            <span className="text-[9px] uppercase tracking-[0.22em] text-[#C5A880] font-semibold">
                              Ayor Privilege
                            </span>
                            <p className="font-serif text-lg text-white leading-tight mt-0.5">
                              10% Off First Order
                            </p>
                          </div>
                          <div>
                            <p className="font-mono text-xs tracking-wider text-[#F5F0EA] bg-black/35 inline-block px-2 py-0.5 rounded border border-[#C5A880]/40">
                              {issuedCoupon.code}
                            </p>
                            <p className="text-[9px] text-white/75 mt-1">
                              Valid only on +91 {issuedCoupon.registeredMobile}
                            </p>
                          </div>
                        </div>
                      </TearTicket>
                      <p className="text-[11px] text-[#0E382B] font-medium mt-1.5 text-center">
                        {ticketTorn
                          ? `Coupon ${issuedCoupon.code} torn & saved in your Coupon Wallet!`
                          : "Drag the stub right to tear & claim · Saved to Coupon Wallet"}
                      </p>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-[11px] text-[#666666] bg-white border border-[#E5E0D8] px-3 py-2 rounded-xl">
                    <span>Customer ID: <span className="font-mono text-[#0E382B] font-semibold">{customerId}</span></span>
                    <Link href="/account?tab=coupons" onClick={handleDismiss} className="text-[#8E5B42] underline font-medium">
                      View Wallet
                    </Link>
                  </div>

                  <button
                    type="button"
                    onClick={handleEnterStore}
                    className="w-full bg-[#0E382B] hover:bg-[#144636] text-white py-2.5 px-4 rounded-xl text-xs uppercase tracking-wider font-medium shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Begin Exploring</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              )}
            </div>

            {/* Authenticity Guarantee & Guest Dismiss */}
            <div className="flex items-center justify-between text-[11px] text-[#666666] pt-1">
              <span className="flex items-center gap-1 font-medium text-[#0E382B]">
                <ShieldCheck size={13} className="text-[#C5A880]" /> 100% BIS Hallmarked
              </span>
              <button
                type="button"
                onClick={handleEnterStore}
                className="text-[11px] text-[#888888] hover:text-[#111111] underline transition-colors"
              >
                Skip &amp; Browse as Guest →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
