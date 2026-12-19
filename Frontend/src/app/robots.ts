import { MetadataRoute } from "next";
import { getAbsoluteUrl } from "@/lib/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/account", "/admin", "/checkout", "/api/"],
      },
      {
        userAgent: ["GPTBot", "CCBot", "ChatGPT-User", "Scrapy", "Bytespider", "anthropic-ai"],
        disallow: ["/"],
      },
    ],
    sitemap: getAbsoluteUrl("/sitemap.xml"),
  };
}
