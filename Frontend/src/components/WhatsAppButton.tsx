"use client";

import { usePathname } from "next/navigation";
import { SITE_CONFIG, getWhatsAppUrl } from "@/lib/config/site";
import { trackEvent } from "@/lib/analytics/events";

export default function WhatsAppButton() {
  const pathname = usePathname();
  const whatsappUrl = getWhatsAppUrl(
    "Hello AYOR team, I would like to enquire about your jewellery collection."
  );

  // On /customize, keep floating button slightly lifted on mobile/desktop so it never covers the sticky ADD TO CART bar
  const positionClass = pathname?.startsWith("/customize")
    ? "bottom-20 right-4 sm:bottom-24 sm:right-6"
    : "bottom-5 right-4 sm:bottom-6 sm:right-7";

  return (
    <aside aria-label="Customer Support">
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() =>
          trackEvent("whatsapp_click", {
            source: "floating_button",
            path: pathname || "/",
          })
        }
        aria-label={`Chat on WhatsApp (${SITE_CONFIG.whatsappDisplay})`}
        className={`fixed ${positionClass} z-30 flex items-center gap-2.5 bg-[#25D366] text-white px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-full shadow-[0_6px_25px_rgba(37,211,102,0.4)] hover:bg-[#20ba59] hover:shadow-[0_8px_30px_rgba(37,211,102,0.55)] hover:scale-105 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E382B] focus-visible:ring-offset-2`}
      >
        <svg
          className="w-5 h-5 fill-white flex-shrink-0"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.275.058.376-.058c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.1.824zm-3.423-14.416c-6.627 0-12 5.373-12 12 0 2.155.57 4.178 1.564 5.927l-1.564 5.901 6.079-1.595c1.704.938 3.659 1.467 5.721 1.467 6.627 0 12-5.373 12-12s-5.373-12-12-12z" />
        </svg>
        <span className="text-xs font-semibold tracking-wide hidden sm:inline-block">
          Chat on WhatsApp
        </span>
      </a>
    </aside>
  );
}
