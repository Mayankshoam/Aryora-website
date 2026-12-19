import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Allow legitimate search & social preview crawlers (for SEO and WhatsApp/Instagram link cards)
const ALLOWED_PREVIEW_BOTS = [
  "googlebot",
  "bingbot",
  "whatsapp",
  "facebookexternalhit",
  "facebot",
  "twitterbot",
  "linkedinbot",
  "slackbot",
];

// Known scrapers, data miners, and automated harvesting signatures
const BLOCKED_BOT_SIGNATURES = [
  "scrapy",
  "python-requests",
  "python-urllib",
  "aiohttp",
  "httpx",
  "curl/",
  "wget/",
  "httplib",
  "httpclient",
  "bytespider",
  "semrushbot",
  "ahrefsbot",
  "dotbot",
  "mj12bot",
  "petalbot",
  "zoominfobot",
  "dataforseo",
  "screaming frog",
  "httrack",
  "nikto",
  "sqlmap",
  "headlesschrome",
  "phantomjs",
  "selenium",
  "playwright",
  "puppeteer",
];

export function middleware(request: NextRequest) {
  const userAgent = (request.headers.get("user-agent") || "").toLowerCase();

  const isAllowedPreviewBot = ALLOWED_PREVIEW_BOTS.some((sig) => userAgent.includes(sig));
  const isScraper =
    !isAllowedPreviewBot &&
    BLOCKED_BOT_SIGNATURES.some((sig) => userAgent.includes(sig));

  if (isScraper) {
    return new NextResponse(
      JSON.stringify({
        error: "Access Denied: Automated extraction is restricted by AYOR Security Shield.",
        status: 403,
      }),
      {
        status: 403,
        headers: {
          "Content-Type": "application/json",
          "X-Firewall-Status": "Blocked-Scraper",
          "X-Robots-Tag": "noindex, nofollow, noarchive",
        },
      }
    );
  }

  const response = NextResponse.next();
  response.headers.set("X-Frame-Options", "SAMEORIGIN");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("X-Permitted-Cross-Domain-Policies", "none");
  response.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  response.headers.set("X-Firewall-Protection", "AYOR-Shield-Active");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
