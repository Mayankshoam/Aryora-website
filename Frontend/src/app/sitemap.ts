import { MetadataRoute } from "next";
import { getAllProducts } from "@/lib/data";
import { CAMPAIGNS } from "@/data/campaigns";
import { JOURNAL_ARTICLES } from "@/data/journal";
import { SITE_URL } from "@/lib/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE_URL;
  const products = getAllProducts();

  const staticRoutes = [
    "",
    "/shop",
    "/collections",
    "/collections/anti-tarnish",
    "/bridal",
    "/customize",
    "/verify-certificate",
    "/plans",
    "/plans/enroll",
    "/plans/terms",
    "/plans/faq",
    "/jewellery-purchase-plan",
    "/ethical-craft",
    "/journal",
    "/size-guide",
    "/faq",
    "/about",
    "/world-of-lgd",
    "/sustainability",
    "/contact",
    "/shipping",
    "/returns",
    "/terms",
    "/privacy",
  ];

  const staticEntries = staticRoutes.map((r) => ({
    url: `${base}${r}`,
    lastModified: new Date(),
    changeFrequency: (r === "" || r === "/shop" ? "daily" : "weekly") as "daily" | "weekly",
    priority: r === "" ? 1.0 : r === "/shop" || r === "/bridal" ? 0.9 : 0.7,
  }));

  const campaignEntries = CAMPAIGNS.map((c) => ({
    url: `${base}/campaigns/${c.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const journalEntries = JOURNAL_ARTICLES.map((a) => ({
    url: `${base}/journal/${a.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const productEntries = products.map((p) => ({
    url: `${base}/product/${p.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [...staticEntries, ...campaignEntries, ...journalEntries, ...productEntries];
}
