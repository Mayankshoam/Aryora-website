import Link from "next/link";
import { Compass, MessageCircle, Search, Sparkles } from "lucide-react";
import { getWhatsAppUrl } from "@/lib/config/site";

export default function NotFound() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 md:px-8 py-16 md:py-24 text-center space-y-6">
      <p className="text-[10px] uppercase tracking-[0.26em] font-semibold text-[#8E5B42]">
        404 · Page Not Found
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl text-[#1A1A1A] font-light leading-tight">
        This Creation Could Not Be Found
      </h1>
      <p className="text-xs sm:text-sm text-[#666666] max-w-md mx-auto leading-relaxed">
        The piece or page you are looking for may have been retired or moved to a private collection. Allow us to guide you back to our atelier.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0E382B] hover:bg-[#144636] text-white text-xs uppercase tracking-wider font-semibold transition-colors duration-200"
        >
          <Compass size={14} />
          <span>Explore Jewellery</span>
        </Link>
        <Link
          href="/customize"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#DDD8D0] bg-white hover:border-[#0E382B] text-[#111111] text-xs uppercase tracking-wider font-semibold transition-colors duration-200"
        >
          <Sparkles size={14} className="text-[#8E5B42]" />
          <span>3D Ring Studio</span>
        </Link>
        <Link
          href="/search"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#DDD8D0] bg-white hover:border-[#0E382B] text-[#111111] text-xs uppercase tracking-wider font-semibold transition-colors duration-200"
        >
          <Search size={14} />
          <span>Search Catalogue</span>
        </Link>
        <a
          href={getWhatsAppUrl("Hello AYOR team, I was looking for a piece on your website and need assistance.")}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#25D366]/60 bg-[#FAF7F2] hover:border-[#0E382B] text-[#0E382B] text-xs uppercase tracking-wider font-semibold transition-colors duration-200"
        >
          <MessageCircle size={14} />
          <span>Concierge Help</span>
        </a>
      </div>
    </div>
  );
}
