"use client";

import { useAryoraStore } from "@/lib/store";
import { X, MapPin, Phone, Clock, MessageCircle } from "lucide-react";
import { SITE_CONFIG, getWhatsAppUrl } from "@/lib/config/site";

export default function StoreLocatorModal() {
  const { isStoreLocatorOpen, closeStoreLocator } = useAryoraStore();

  if (!isStoreLocatorOpen) return null;

  const whatsappAppointmentUrl = getWhatsAppUrl(
    "Hello Ayor Boutique, I would like to book a private studio visit in Lucknow."
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="store-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/60 backdrop-blur-sm animate-fadeIn"
      onClick={closeStoreLocator}
    >
      <div
        className="relative w-full max-w-lg bg-ivory-pure border border-border-subtle p-6 md:p-8 shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={closeStoreLocator}
          aria-label="Close boutique modal"
          className="absolute top-4 right-4 p-2 text-ink-muted hover:text-ink transition-colors"
        >
          <X size={20} strokeWidth={1.5} />
        </button>

        <div className="space-y-6">
          <div className="space-y-1">
            <p className="text-[10px] uppercase tracking-[0.24em] font-semibold text-[#C09981]">
              Flagship Boutique &amp; Studio
            </p>
            <h2 id="store-modal-title" className="font-serif text-2xl md:text-3xl text-ink font-light">
              Visit Ayor in Lucknow
            </h2>
            <p className="text-xs text-ink-muted leading-relaxed">
              Experience the royal brilliance of IGI-certified lab-grown diamonds, bespoke bridal consults, and 18K solid gold in person.
            </p>
          </div>

          <div className="bg-[#F5F0EA] border border-[#DDD8D0] p-5 space-y-4">
            <div className="flex items-start gap-3">
              <MapPin size={18} className="text-[#C09981] mt-0.5 flex-shrink-0" />
              <div className="text-xs space-y-0.5">
                <p className="font-semibold text-ink">Ayor Fine Jewellery Studio</p>
                <p className="text-ink-muted">Hazratganj / Aliganj Fine Jewelry Enclave</p>
                <p className="text-ink-muted">Lucknow, Uttar Pradesh 226001, India</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Phone size={16} className="text-[#C09981] flex-shrink-0" />
              <a href={SITE_CONFIG.phoneHref} className="text-xs text-ink hover:underline font-medium">
                {SITE_CONFIG.phoneDisplay}
              </a>
            </div>

            <div className="flex items-center gap-3">
              <Clock size={16} className="text-[#C09981] flex-shrink-0" />
              <p className="text-xs text-ink-muted">
                Monday – Saturday: 11:00 AM – 8:00 PM IST (Sundays by Appointment)
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <a
              href={whatsappAppointmentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 bg-ink text-white hover:bg-[#353535] transition-colors py-3 px-4 text-xs uppercase tracking-wider font-semibold shadow-sm"
            >
              <MessageCircle size={16} />
              <span>Book Appointment via WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={closeStoreLocator}
              className="w-full py-2.5 text-xs text-ink-muted hover:text-ink font-medium"
            >
              Continue Exploring Online
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

