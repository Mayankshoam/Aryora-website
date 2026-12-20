"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export default function SiteInsightsTracker() {
  const pathname = usePathname();
  const lastTrackedRef = useRef<string>("");

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    if (lastTrackedRef.current === pathname) return;
    lastTrackedRef.current = pathname;

    // Deduplicate page opens within the same tab session for 20 minutes
    const sessionKey = `ayor_insight_open_${pathname}`;
    const lastSent = sessionStorage.getItem(sessionKey);
    const now = Date.now();
    if (lastSent && now - parseInt(lastSent, 10) < 20 * 60 * 1000) {
      return;
    }
    sessionStorage.setItem(sessionKey, String(now));

    const timezone =
      typeof Intl !== "undefined"
        ? Intl.DateTimeFormat().resolvedOptions().timeZone
        : undefined;
    const savedAgeGroup = localStorage.getItem("ayor_visitor_age_group") || undefined;

    fetch("/api/analytics/insights", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventType: "page_open",
        path: pathname,
        timezone,
        ageGroup: savedAgeGroup,
      }),
    }).catch(() => null);

    // If visiting a product page directly, record product_view
    if (pathname.startsWith("/product/")) {
      const slug = pathname.replace("/product/", "").split("/")[0];
      if (slug) {
        fetch("/api/analytics/insights", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            eventType: "product_view",
            productSlug: slug,
          }),
        }).catch(() => null);
      }
    }
  }, [pathname]);

  return null;
}

