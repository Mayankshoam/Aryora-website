"use client";

export type AnalyticsEventName =
  | "view_item_list"
  | "select_item"
  | "add_to_wishlist"
  | "whatsapp_click"
  | "filter_used";

export interface AnalyticsEventPayload {
  [key: string]: string | number | boolean | undefined;
}

export type AnalyticsProvider = (
  event: AnalyticsEventName,
  payload: AnalyticsEventPayload
) => void;

const CONSENT_STORAGE_KEY = "ayor_analytics_consent";
const providers = new Set<AnalyticsProvider>();

export function registerAnalyticsProvider(provider: AnalyticsProvider): () => void {
  providers.add(provider);
  return () => {
    providers.delete(provider);
  };
}

export function getAnalyticsConsent(): "granted" | "denied" | "unset" {
  if (typeof window === "undefined") return "unset";
  try {
    const val = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (val === "granted" || val === "denied") return val;
    return "unset";
  } catch {
    return "unset";
  }
}

export function setAnalyticsConsent(state: "granted" | "denied"): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, state);
  } catch {
    // ignore storage errors
  }
}

export function hasAnalyticsConsent(): boolean {
  return getAnalyticsConsent() === "granted";
}

/**
 * Thin consent-gated pluggable analytics dispatcher.
 * Dispatches to registered providers & dataLayer/gtag ONLY when user consent is `"granted"`.
 */
export function trackEvent(
  event: AnalyticsEventName,
  payload: AnalyticsEventPayload = {}
): boolean {
  if (typeof window === "undefined" || !hasAnalyticsConsent()) {
    return false;
  }

  providers.forEach((provider) => {
    try {
      provider(event, payload);
    } catch {
      // keep storefront resilient if third-party provider throws
    }
  });

  const w = window as unknown as {
    gtag?: (cmd: string, ev: string, params?: AnalyticsEventPayload) => void;
    dataLayer?: Array<Record<string, unknown>>;
  };

  if (typeof w.gtag === "function") {
    w.gtag("event", event, payload);
  } else if (Array.isArray(w.dataLayer)) {
    w.dataLayer.push({ event, ...payload });
  }

  return true;
}
