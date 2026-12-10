"use client";

import { useEffect, useRef } from "react";
import { ChevronDown } from "lucide-react";

export default function SapphireJourneyHero() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleWelcomeClosed = () => {
      iframeRef.current?.contentWindow?.postMessage(
        { type: "ayor_replay_intro" },
        "*"
      );
    };

    const handleMessage = (e: MessageEvent) => {
      if (e.data?.type === "ayor_journey_boundary_scroll") {
        const dir = Number(e.data.dir) || 0;
        if (dir > 0 && sectionRef.current) {
          const next = sectionRef.current.nextElementSibling as HTMLElement | null;
          if (next) {
            next.scrollIntoView({ behavior: "smooth" });
          } else {
            window.scrollBy({ top: window.innerHeight * 0.75, behavior: "smooth" });
          }
        } else if (dir < 0) {
          window.scrollBy({ top: -window.innerHeight * 0.75, behavior: "smooth" });
        }
      }
    };

    window.addEventListener("ayor_welcome_closed", handleWelcomeClosed);
    window.addEventListener("message", handleMessage);
    return () => {
      window.removeEventListener("ayor_welcome_closed", handleWelcomeClosed);
      window.removeEventListener("message", handleMessage);
    };
  }, []);

  const handleSkipToStore = () => {
    const next = sectionRef.current?.nextElementSibling as HTMLElement | null;
    if (next) {
      next.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Ayor Sapphire Ring Journey"
      className="relative w-full h-[calc(100vh-112px)] min-h-[580px] md:min-h-[680px] bg-[#020610] overflow-hidden"
    >
      <iframe
        ref={iframeRef}
        src="/sapphire-journey.html?embed=1"
        title="Ayor Sapphire Ring Journey"
        className="w-full h-full border-0 block"
        allow="autoplay"
      />

      <button
        type="button"
        onClick={handleSkipToStore}
        className="absolute bottom-5 right-5 z-20 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1A1A1A]/75 hover:bg-[#1A1A1A] text-[#FDFBF9] border border-white/25 text-[11px] uppercase tracking-[0.18em] backdrop-blur-sm transition-colors"
      >
        <span>Explore Collection</span>
        <ChevronDown size={14} />
      </button>
    </section>
  );
}
