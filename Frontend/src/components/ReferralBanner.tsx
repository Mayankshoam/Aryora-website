"use client";

import { useState } from "react";
import { Gift, Check, Copy } from "lucide-react";
import { REFERRAL_CONFIG } from "@/config/commerce";
import { getAbsoluteUrl, getWhatsAppUrl } from "@/lib/config/site";

export default function ReferralBanner({
  referralCode = "AYOR-FRIEND",
}: {
  referralCode?: string;
}) {
  const [copied, setCopied] = useState(false);

  if (!REFERRAL_CONFIG.enabled) {
    return null;
  }

  const inviteUrl = getAbsoluteUrl(`/shop?ref=${encodeURIComponent(referralCode)}`);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="border border-[#C5A880]/60 bg-[#FAF7F2] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] font-semibold text-[#8E5B42]">
          <Gift size={13} />
          <span>The Ayor Referral Circle</span>
        </div>
        <h3 className="font-serif text-lg text-[#111111]">
          {REFERRAL_CONFIG.headline}
        </h3>
        <p className="text-xs text-[#666666]">
          {REFERRAL_CONFIG.description}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#DDD8D0] bg-white hover:border-[#0E382B] text-xs font-semibold text-[#111111] transition-colors cursor-pointer"
        >
          {copied ? <Check size={13} className="text-[#0E382B]" /> : <Copy size={13} />}
          <span>{copied ? "Invite Link Copied" : "Copy Invite Link"}</span>
        </button>
        <a
          href={getWhatsAppUrl(`Discover Ayor IGI-certified fine jewellery with my invite link: ${inviteUrl}`)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0E382B] hover:bg-[#144636] text-white text-xs font-semibold transition-colors"
        >
          <span>Invite via WhatsApp</span>
        </a>
      </div>
    </div>
  );
}
