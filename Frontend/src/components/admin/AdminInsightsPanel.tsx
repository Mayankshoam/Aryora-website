"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  MapPin,
  Clock,
  Users,
  Heart,
  RefreshCw,
  Eye,
  TrendingUp,
  AlertCircle,
  Search,
  Download,
} from "lucide-react";
import { formatPriceINR } from "@/lib/data";

interface InsightsResponse {
  totalSiteOpens: number;
  peakHour: { hour: number; label: string; count: number };
  peakTimeSlot: string;
  topLocations: Array<{ location: string; count: number; sharePercent: number }>;
  hourlyDistribution: Array<{
    hour: number;
    label: string;
    shortLabel: string;
    count: number;
  }>;
  timeSlots: Array<{ slot: string; count: number; sharePercent: number }>;
  ageGroups: Array<{ bucket: string; count: number; sharePercent: number }>;
  mostLikedProducts: Array<{
    slug: string;
    name: string;
    category: string;
    image: string;
    price: number;
    sku: string;
    likes: number;
    views: number;
  }>;
  mostViewedProducts: Array<{
    slug: string;
    name: string;
    category: string;
    image: string;
    price: number;
    sku: string;
    likes: number;
    views: number;
  }>;
  unmatchedSearches?: Array<{
    query: string;
    count: number;
    lastSearchedAt: string;
  }>;
  recentOpens: Array<{
    timestamp: string;
    istHour: number;
    location: string;
    path: string;
    ageGroup: string;
  }>;
  updatedAt: string;
}

export default function AdminInsightsPanel({ adminToken }: { adminToken: string }) {
  const [insights, setInsights] = useState<InsightsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchInsights = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token =
        adminToken ||
        (typeof window !== "undefined" ? sessionStorage.getItem("ayor_admin_token") || "" : "");

      const res = await fetch("/api/analytics/insights", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Unable to fetch visitor insights.");
      }
      setInsights(data.insights);
    } catch (err: any) {
      setError(err?.message || "Failed to load insights.");
    } finally {
      setLoading(false);
    }
  }, [adminToken]);

  useEffect(() => {
    fetchInsights();
  }, [fetchInsights]);

  if (loading) {
    return (
      <div className="bg-white border border-[#DDD8D0] rounded-2xl p-8 text-center text-xs text-[#666666]">
        Loading live location, timing, age group, and product affinity insights...
      </div>
    );
  }

  if (error || !insights) {
    return (
      <div className="bg-white border border-[#DDD8D0] rounded-2xl p-8 text-center space-y-3">
        <AlertCircle size={24} className="mx-auto text-[#B93826]" />
        <p className="text-sm font-semibold text-[#111111]">Unable to load insights</p>
        <p className="text-xs text-[#666666]">{error}</p>
        <button
          type="button"
          onClick={fetchInsights}
          className="px-4 py-2 bg-[#0E382B] text-white text-xs rounded-lg font-medium"
        >
          Retry
        </button>
      </div>
    );
  }

  const maxHourly = Math.max(1, ...insights.hourlyDistribution.map((h) => h.count));
  const topLocation = insights.topLocations[0];
  const topLiked = insights.mostLikedProducts[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-[#DDD8D0] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div>
          <h2 className="font-serif text-2xl text-[#111111] font-medium">
            Visitor Location, Peak Hours, Age Group &amp; Most Liked Products
          </h2>
          <p className="text-xs text-[#666666] mt-1">
            Live first-party storefront telemetry recorded in IST (Asia/Kolkata). Age groups are never fabricated and appear as shared voluntarily by visitors.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchInsights}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#0E382B] hover:bg-[#144636] text-white rounded-xl text-xs font-semibold cursor-pointer self-start"
        >
          <RefreshCw size={14} />
          <span>Refresh Insights</span>
        </button>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#DDD8D0] rounded-2xl p-5 space-y-1.5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-[#666666]">
            <span>Total Store Opens</span>
            <TrendingUp size={16} className="text-[#108474]" />
          </div>
          <p className="font-serif text-3xl text-[#111111] font-medium">
            {insights.totalSiteOpens}
          </p>
          <p className="text-[11px] text-[#777777]">Tracked route opens across storefront</p>
        </div>

        <div className="bg-white border border-[#DDD8D0] rounded-2xl p-5 space-y-1.5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-[#666666]">
            <span>Most Active Location</span>
            <MapPin size={16} className="text-[#C09981]" />
          </div>
          <p className="font-serif text-xl text-[#111111] font-medium truncate">
            {topLocation ? topLocation.location : "No visits yet"}
          </p>
          <p className="text-[11px] text-[#777777]">
            {topLocation
              ? `${topLocation.count} opens (${topLocation.sharePercent}% share)`
              : "Awaiting first visitor"}
          </p>
        </div>

        <div className="bg-white border border-[#DDD8D0] rounded-2xl p-5 space-y-1.5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-[#666666]">
            <span>Peak Opening Time</span>
            <Clock size={16} className="text-[#0E382B]" />
          </div>
          <p className="font-serif text-xl text-[#111111] font-medium">
            {insights.peakHour.label}
          </p>
          <p className="text-[11px] text-[#777777]">{insights.peakTimeSlot}</p>
        </div>

        <div className="bg-white border border-[#DDD8D0] rounded-2xl p-5 space-y-1.5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-[#666666]">
            <span>Most Liked Product</span>
            <Heart size={16} className="text-[#B93826]" />
          </div>
          <p className="font-serif text-lg text-[#111111] font-medium truncate">
            {topLiked ? topLiked.name : "No likes yet"}
          </p>
          <p className="text-[11px] text-[#777777]">
            {topLiked
              ? `${topLiked.likes} wishlist likes · ${topLiked.views} views`
              : "Updates when visitors heart products"}
          </p>
        </div>
      </div>

      {/* Location + Age Group */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Top Locations */}
        <section className="bg-white border border-[#DDD8D0] rounded-2xl p-6 space-y-4 shadow-sm">
          <div className="flex items-center gap-2 pb-2 border-b border-[#EFEBE4]">
            <MapPin size={17} className="text-[#0E382B]" />
            <h3 className="font-serif text-xl text-[#111111]">Locations Where Site Opened</h3>
          </div>
          {insights.topLocations.length === 0 ? (
            <p className="text-xs text-[#777777] py-4">No location visits recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {insights.topLocations.map((loc) => (
                <div key={loc.location} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#111111]">{loc.location}</span>
                    <span className="text-[#666666] font-mono">
                      {loc.count} ({loc.sharePercent}%)
                    </span>
                  </div>
                  <div className="h-2 bg-[#F5F0EA] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0E382B] rounded-full"
                      style={{ width: `${Math.max(4, loc.sharePercent)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Age Group Distribution */}
        <section className="bg-white border border-[#DDD8D0] rounded-2xl p-6 space-y-4 shadow-sm">
          <div className="flex items-center gap-2 pb-2 border-b border-[#EFEBE4]">
            <Users size={17} className="text-[#0E382B]" />
            <h3 className="font-serif text-xl text-[#111111]">Visitor Age Group Breakdown</h3>
          </div>
          <div className="space-y-3">
            {insights.ageGroups.map((item) => (
              <div key={item.bucket} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#111111]">
                    {item.bucket === "Not shared" ? "Not shared (Guest)" : `${item.bucket} yrs`}
                  </span>
                  <span className="text-[#666666] font-mono">
                    {item.count} ({item.sharePercent}%)
                  </span>
                </div>
                <div className="h-2 bg-[#F5F0EA] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#C09981] rounded-full"
                    style={{ width: `${item.count > 0 ? Math.max(4, item.sharePercent) : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Peak Hours (24h IST) + Time Slots */}
      <section className="bg-white border border-[#DDD8D0] rounded-2xl p-6 space-y-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#EFEBE4]">
          <div className="flex items-center gap-2">
            <Clock size={17} className="text-[#0E382B]" />
            <h3 className="font-serif text-xl text-[#111111]">
              Peak Site Opening Times (IST)
            </h3>
          </div>
          <span className="text-xs text-[#666666]">
            Peak hour: <strong className="text-[#0E382B]">{insights.peakHour.label}</strong>
          </span>
        </div>

        {/* Time Slot Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {insights.timeSlots.map((slot) => (
            <div
              key={slot.slot}
              className="bg-[#FAF7F2] border border-[#E5E0D8] rounded-xl p-3 space-y-1"
            >
              <p className="text-[11px] font-semibold text-[#111111]">{slot.slot}</p>
              <p className="font-serif text-lg text-[#0E382B]">
                {slot.count} opens <span className="text-xs text-[#666666]">({slot.sharePercent}%)</span>
              </p>
            </div>
          ))}
        </div>

        {/* 24h Bar Chart */}
        <div className="pt-2 overflow-x-auto">
          <div
            className="min-w-[600px] grid gap-1.5 items-end h-32 pt-4"
            style={{ gridTemplateColumns: "repeat(24, minmax(0, 1fr))" }}
          >
            {insights.hourlyDistribution.map((h) => {
              const heightPct = Math.round((h.count / maxHourly) * 100);
              const isPeak = h.count > 0 && h.hour === insights.peakHour.hour;
              return (
                <div
                  key={h.hour}
                  title={`${h.label}: ${h.count} opens`}
                  className="flex flex-col items-center justify-end h-full gap-1"
                >
                  <span className="text-[9px] text-[#666666] font-mono">
                    {h.count > 0 ? h.count : ""}
                  </span>
                  <div
                    className={`w-full rounded-t transition-all ${
                      isPeak ? "bg-[#C09981]" : h.count > 0 ? "bg-[#0E382B]" : "bg-[#EFEBE4]"
                    }`}
                    style={{ height: `${h.count > 0 ? Math.max(10, heightPct) : 6}%` }}
                  />
                  <span className="text-[9px] text-[#777777] font-mono">
                    {String(h.hour).padStart(2, "0")}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Most Liked & Viewed Products */}
      <section className="bg-white border border-[#DDD8D0] rounded-2xl p-6 space-y-4 shadow-sm">
        <div className="flex items-center gap-2 pb-2 border-b border-[#EFEBE4]">
          <Heart size={17} className="text-[#B93826]" />
          <h3 className="font-serif text-xl text-[#111111]">Most Liked Products (Wishlist &amp; Views)</h3>
        </div>

        {insights.mostLikedProducts.length === 0 && insights.mostViewedProducts.length === 0 ? (
          <p className="text-xs text-[#777777] py-4">
            No product likes or views recorded yet. Likes appear automatically as shoppers tap the heart icon on any product.
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {(insights.mostLikedProducts.length > 0
              ? insights.mostLikedProducts
              : insights.mostViewedProducts
            ).map((item, idx) => (
              <div
                key={item.slug}
                className="flex items-center gap-3 p-3 rounded-xl border border-[#E5E0D8] bg-[#FAF7F2]"
              >
                <span className="w-6 h-6 rounded-full bg-[#0E382B] text-white text-[11px] font-bold flex items-center justify-center flex-shrink-0">
                  {idx + 1}
                </span>
                <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-white border border-[#DDD8D0] flex-shrink-0">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/product/${item.slug}`}
                    target="_blank"
                    className="font-serif text-sm font-medium text-[#111111] hover:text-[#8E5B42] truncate block"
                  >
                    {item.name}
                  </Link>
                  <p className="text-[11px] text-[#666666]">
                    {item.category} · {item.sku} · {item.price ? formatPriceINR(item.price) : "Fine"}
                  </p>
                </div>
                <div className="text-right text-xs flex-shrink-0 space-y-0.5">
                  <p className="font-semibold text-[#B93826] flex items-center justify-end gap-1">
                    <Heart size={12} fill="currentColor" /> {item.likes}
                  </p>
                  <p className="text-[10px] text-[#666666] flex items-center justify-end gap-1">
                    <Eye size={11} /> {item.views}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Unmatched Search Queries Log (search_no_match) + Export */}
      <section className="bg-white border border-[#DDD8D0] rounded-2xl p-6 space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-[#EFEBE4]">
          <div className="flex items-center gap-2">
            <Search size={17} className="text-[#0E382B]" />
            <div>
              <h3 className="font-serif text-xl text-[#111111]">
                Unmatched Search Log (`search_no_match`)
              </h3>
              <p className="text-[11px] text-[#666666]">
                Anonymous queries with 0 exact hits — use to expand synonyms in searchSynonyms.ts
              </p>
            </div>
          </div>

          {(insights.unmatchedSearches?.length || 0) > 0 && (
            <button
              type="button"
              onClick={() => {
                const rows = insights.unmatchedSearches || [];
                const csv = [
                  "query,count,lastSearchedAt",
                  ...rows.map(
                    (r) =>
                      `"${r.query.replace(/"/g, '""')}",${r.count},"${r.lastSearchedAt}"`
                  ),
                ].join("\n");
                const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = url;
                link.download = "ayor-unmatched-searches.csv";
                link.click();
                URL.revokeObjectURL(url);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#0E382B] text-[#0E382B] hover:bg-[#0E382B] hover:text-white text-xs font-semibold transition-colors cursor-pointer self-start"
            >
              <Download size={13} />
              <span>Export CSV</span>
            </button>
          )}
        </div>

        {!insights.unmatchedSearches || insights.unmatchedSearches.length === 0 ? (
          <p className="text-xs text-[#777777] py-3">
            No unmatched searches recorded yet. Queries like unknown keywords on /search automatically log here (without personal data).
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#EFEBE4] text-[10px] uppercase tracking-wider text-[#666666]">
                <tr>
                  <th className="py-2 pr-4">Query</th>
                  <th className="py-2 pr-4">Searches</th>
                  <th className="py-2">Last Seen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F0EA]">
                {insights.unmatchedSearches.map((item) => (
                  <tr key={item.query}>
                    <td className="py-2.5 pr-4 font-medium text-[#111111]">{item.query}</td>
                    <td className="py-2.5 pr-4 font-mono text-[#0E382B] font-semibold">
                      {item.count}
                    </td>
                    <td className="py-2.5 text-[#666666]">
                      {new Date(item.lastSearchedAt).toLocaleString("en-IN", {
                        timeZone: "Asia/Kolkata",
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
