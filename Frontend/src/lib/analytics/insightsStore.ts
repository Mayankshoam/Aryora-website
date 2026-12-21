import fs from "fs";
import path from "path";
import { getAllProducts } from "@/lib/data";

export type AgeGroupBucket =
  | "18-24"
  | "25-34"
  | "35-44"
  | "45-54"
  | "55+"
  | "Not shared";

export type TimeSlotBucket =
  | "Morning (6 AM–12 PM)"
  | "Afternoon (12 PM–5 PM)"
  | "Evening (5 PM–10 PM)"
  | "Night (10 PM–6 AM)";

export interface ProductLikeStat {
  slug: string;
  name: string;
  category: string;
  likes: number;
  views: number;
  lastLikedAt?: string;
}

export interface SearchNoMatchStat {
  query: string;
  count: number;
  lastSearchedAt: string;
}

export interface SiteInsightsData {
  totalSiteOpens: number;
  locationCounts: Record<string, number>;
  hourlyCountsIST: number[]; // length 24 (0..23 IST)
  timeSlotCounts: Record<TimeSlotBucket, number>;
  ageGroupCounts: Record<AgeGroupBucket, number>;
  productStats: Record<string, ProductLikeStat>;
  unmatchedSearchCounts?: Record<string, SearchNoMatchStat>;
  recentOpens: Array<{
    timestamp: string;
    istHour: number;
    location: string;
    path: string;
    ageGroup: AgeGroupBucket;
  }>;
  updatedAt: string;
}

const INSIGHTS_FILE = path.join(process.cwd(), "data", "site-insights.json");

const EMPTY_AGE_COUNTS: Record<AgeGroupBucket, number> = {
  "18-24": 0,
  "25-34": 0,
  "35-44": 0,
  "45-54": 0,
  "55+": 0,
  "Not shared": 0,
};

const EMPTY_TIME_SLOTS: Record<TimeSlotBucket, number> = {
  "Morning (6 AM–12 PM)": 0,
  "Afternoon (12 PM–5 PM)": 0,
  "Evening (5 PM–10 PM)": 0,
  "Night (10 PM–6 AM)": 0,
};

function createEmptyStore(): SiteInsightsData {
  return {
    totalSiteOpens: 0,
    locationCounts: {},
    hourlyCountsIST: Array.from({ length: 24 }, () => 0),
    timeSlotCounts: { ...EMPTY_TIME_SLOTS },
    ageGroupCounts: { ...EMPTY_AGE_COUNTS },
    productStats: {},
    unmatchedSearchCounts: {},
    recentOpens: [],
    updatedAt: new Date().toISOString(),
  };
}

declare global {
  // eslint-disable-next-line no-var
  var __ayorInsightsCache: SiteInsightsData | undefined;
}

function readInsightsStore(): SiteInsightsData {
  if (globalThis.__ayorInsightsCache) {
    return globalThis.__ayorInsightsCache;
  }

  try {
    if (fs.existsSync(INSIGHTS_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(INSIGHTS_FILE, "utf8"));
      const hydrated: SiteInsightsData = {
        ...createEmptyStore(),
        ...parsed,
        hourlyCountsIST:
          Array.isArray(parsed.hourlyCountsIST) && parsed.hourlyCountsIST.length === 24
            ? parsed.hourlyCountsIST
            : Array.from({ length: 24 }, () => 0),
        timeSlotCounts: { ...EMPTY_TIME_SLOTS, ...(parsed.timeSlotCounts || {}) },
        ageGroupCounts: { ...EMPTY_AGE_COUNTS, ...(parsed.ageGroupCounts || {}) },
      };
      globalThis.__ayorInsightsCache = hydrated;
      return hydrated;
    }
  } catch {
    // fallback to fresh store
  }

  const fresh = createEmptyStore();
  globalThis.__ayorInsightsCache = fresh;
  return fresh;
}

function writeInsightsStore(data: SiteInsightsData) {
  data.updatedAt = new Date().toISOString();
  globalThis.__ayorInsightsCache = data;
  try {
    if (!fs.existsSync(path.dirname(INSIGHTS_FILE))) {
      fs.mkdirSync(path.dirname(INSIGHTS_FILE), { recursive: true });
    }
    fs.writeFileSync(INSIGHTS_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch {
    // Serverless read-only filesystems keep in-memory cache gracefully
  }
}

export function getCurrentISTHour(): number {
  const formatted = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    hour12: false,
  }).format(new Date());
  const num = parseInt(formatted, 10);
  if (Number.isNaN(num)) return new Date().getHours();
  return num === 24 ? 0 : num;
}

export function getTimeSlotForHour(hour: number): TimeSlotBucket {
  if (hour >= 6 && hour < 12) return "Morning (6 AM–12 PM)";
  if (hour >= 12 && hour < 17) return "Afternoon (12 PM–5 PM)";
  if (hour >= 17 && hour < 22) return "Evening (5 PM–10 PM)";
  return "Night (10 PM–6 AM)";
}

export function normalizeAgeGroup(raw?: string | null): AgeGroupBucket {
  if (!raw) return "Not shared";
  const val = raw.trim();
  if (
    val === "18-24" ||
    val === "25-34" ||
    val === "35-44" ||
    val === "45-54" ||
    val === "55+"
  ) {
    return val;
  }
  return "Not shared";
}

export function recordSiteOpen(params: {
  location: string;
  path: string;
  ageGroup?: string | null;
}) {
  const store = readInsightsStore();
  const istHour = getCurrentISTHour();
  const slot = getTimeSlotForHour(istHour);
  const ageBucket = normalizeAgeGroup(params.ageGroup);
  const location = params.location.trim() || "Unknown Location";

  store.totalSiteOpens += 1;
  store.locationCounts[location] = (store.locationCounts[location] || 0) + 1;
  store.hourlyCountsIST[istHour] = (store.hourlyCountsIST[istHour] || 0) + 1;
  store.timeSlotCounts[slot] = (store.timeSlotCounts[slot] || 0) + 1;
  store.ageGroupCounts[ageBucket] = (store.ageGroupCounts[ageBucket] || 0) + 1;

  store.recentOpens.unshift({
    timestamp: new Date().toISOString(),
    istHour,
    location,
    path: params.path || "/",
    ageGroup: ageBucket,
  });
  if (store.recentOpens.length > 200) {
    store.recentOpens = store.recentOpens.slice(0, 200);
  }

  writeInsightsStore(store);
}

export function recordAgeGroupSubmission(rawAgeGroup: string) {
  const ageBucket = normalizeAgeGroup(rawAgeGroup);
  if (ageBucket === "Not shared") return;
  const store = readInsightsStore();
  store.ageGroupCounts[ageBucket] = (store.ageGroupCounts[ageBucket] || 0) + 1;
  if (store.ageGroupCounts["Not shared"] > 0) {
    store.ageGroupCounts["Not shared"] -= 1;
  }
  writeInsightsStore(store);
}

export function recordProductInteraction(params: {
  type: "like" | "unlike" | "view";
  slug: string;
  name?: string;
  category?: string;
}) {
  if (!params.slug) return;
  const store = readInsightsStore();
  const existing = store.productStats[params.slug] || {
    slug: params.slug,
    name: params.name || params.slug,
    category: params.category || "Jewellery",
    likes: 0,
    views: 0,
  };

  if (params.name) existing.name = params.name;
  if (params.category) existing.category = params.category;

  if (params.type === "like") {
    existing.likes += 1;
    existing.lastLikedAt = new Date().toISOString();
  } else if (params.type === "unlike") {
    existing.likes = Math.max(0, existing.likes - 1);
  } else if (params.type === "view") {
    existing.views += 1;
  }

  store.productStats[params.slug] = existing;
  writeInsightsStore(store);
}

/**
 * Tracks unmatched visitor searches anonymously (no personal data)
 * so synonym rules in `src/config/searchSynonyms.ts` can be improved over time.
 */
export function recordSearchNoMatch(rawQuery: string) {
  const cleaned = (rawQuery || "").trim().slice(0, 120);
  if (!cleaned) return;
  const key = cleaned.toLowerCase();
  const store = readInsightsStore();
  if (!store.unmatchedSearchCounts) {
    store.unmatchedSearchCounts = {};
  }
  const existing = store.unmatchedSearchCounts[key] || {
    query: cleaned,
    count: 0,
    lastSearchedAt: new Date().toISOString(),
  };
  existing.count += 1;
  existing.lastSearchedAt = new Date().toISOString();
  store.unmatchedSearchCounts[key] = existing;
  writeInsightsStore(store);
}

export function formatHourLabel(hour: number): string {
  const h = ((hour % 24) + 24) % 24;
  const suffix = h >= 12 ? "PM" : "AM";
  const display = h % 12 === 0 ? 12 : h % 12;
  return `${display}:00 ${suffix} IST`;
}

export function getAggregatedInsights() {
  const store = readInsightsStore();
  const allProducts = getAllProducts();
  const productBySlug = new Map(allProducts.map((p) => [p.slug, p]));

  const topLocations = Object.entries(store.locationCounts)
    .map(([location, count]) => ({
      location,
      count,
      sharePercent:
        store.totalSiteOpens > 0
          ? Math.round((count / store.totalSiteOpens) * 100)
          : 0,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 12);

  let peakHour = 0;
  let peakHourCount = 0;
  store.hourlyCountsIST.forEach((count, hour) => {
    if (count > peakHourCount) {
      peakHourCount = count;
      peakHour = hour;
    }
  });

  const hourlyDistribution = store.hourlyCountsIST.map((count, hour) => ({
    hour,
    label: formatHourLabel(hour),
    shortLabel: `${String(hour).padStart(2, "0")}:00`,
    count,
  }));

  const timeSlots = Object.entries(store.timeSlotCounts)
    .map(([slot, count]) => ({
      slot,
      count,
      sharePercent:
        store.totalSiteOpens > 0
          ? Math.round((count / store.totalSiteOpens) * 100)
          : 0,
    }))
    .sort((a, b) => b.count - a.count);

  const totalAgeTracked = Object.values(store.ageGroupCounts).reduce((s, n) => s + n, 0);
  const ageGroups = Object.entries(store.ageGroupCounts).map(([bucket, count]) => ({
    bucket,
    count,
    sharePercent: totalAgeTracked > 0 ? Math.round((count / totalAgeTracked) * 100) : 0,
  }));

  const enrichedProducts = Object.values(store.productStats).map((stat) => {
    const prod = productBySlug.get(stat.slug);
    return {
      ...stat,
      name: prod?.name || stat.name,
      category: prod?.category || stat.category,
      image: prod?.images?.[0] || "/products/ring-01-a.jpg",
      price: prod?.price || 0,
      sku: prod?.sku || stat.slug.toUpperCase(),
    };
  });

  const mostLikedProducts = [...enrichedProducts]
    .filter((p) => p.likes > 0)
    .sort((a, b) => b.likes - a.likes || b.views - a.views)
    .slice(0, 10);

  const mostViewedProducts = [...enrichedProducts]
    .filter((p) => p.views > 0)
    .sort((a, b) => b.views - a.views || b.likes - a.likes)
    .slice(0, 10);

  const unmatchedSearches = Object.values(store.unmatchedSearchCounts || {})
    .sort((a, b) => b.count - a.count || b.lastSearchedAt.localeCompare(a.lastSearchedAt))
    .slice(0, 50);

  return {
    totalSiteOpens: store.totalSiteOpens,
    peakHour: {
      hour: peakHour,
      label: peakHourCount > 0 ? formatHourLabel(peakHour) : "No opens recorded yet",
      count: peakHourCount,
    },
    peakTimeSlot: timeSlots[0]?.count > 0 ? timeSlots[0].slot : "No opens recorded yet",
    topLocations,
    hourlyDistribution,
    timeSlots,
    ageGroups,
    mostLikedProducts,
    mostViewedProducts,
    unmatchedSearches,
    recentOpens: store.recentOpens.slice(0, 20),
    updatedAt: store.updatedAt,
  };
}

