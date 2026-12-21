import { NextRequest, NextResponse } from "next/server";
import { verifyAdminToken, extractAdminToken } from "@/lib/adminAuth";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import {
  getAggregatedInsights,
  recordAgeGroupSubmission,
  recordProductInteraction,
  recordSearchNoMatch,
  recordSiteOpen,
} from "@/lib/analytics/insightsStore";

function resolveLocationFromRequest(req: NextRequest, clientTimezone?: string): string {
  const city = req.headers.get("x-vercel-ip-city");
  const region = req.headers.get("x-vercel-ip-country-region");
  const country =
    req.headers.get("x-vercel-ip-country") || req.headers.get("cf-ipcountry");

  const parts = [city, region, country]
    .filter((v): v is string => Boolean(v && v.trim()))
    .map((v) => {
      try {
        return decodeURIComponent(v.trim());
      } catch {
        return v.trim();
      }
    });

  if (parts.length > 0) {
    return parts.join(", ");
  }

  if (clientTimezone && clientTimezone.trim()) {
    return `Timezone: ${clientTimezone.trim()}`;
  }

  return "Direct / Local Studio";
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rate = checkRateLimit(`insights-post:${ip}`, {
    limit: 120,
    windowMs: 60 * 1000,
  });

  if (!rate.success) {
    return NextResponse.json(
      { success: false, error: "Rate limit exceeded." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json().catch(() => ({}));
    const eventType = String(body.eventType || "");

    if (eventType === "page_open") {
      const location = resolveLocationFromRequest(req, body.timezone);
      recordSiteOpen({
        location,
        path: String(body.path || "/"),
        ageGroup: body.ageGroup ? String(body.ageGroup) : null,
      });
      return NextResponse.json({ success: true });
    }

    if (eventType === "age_group_set" && body.ageGroup) {
      recordAgeGroupSubmission(String(body.ageGroup));
      return NextResponse.json({ success: true });
    }

    if (
      (eventType === "product_like" ||
        eventType === "product_unlike" ||
        eventType === "product_view") &&
      body.productSlug
    ) {
      recordProductInteraction({
        type:
          eventType === "product_like"
            ? "like"
            : eventType === "product_unlike"
            ? "unlike"
            : "view",
        slug: String(body.productSlug),
        name: body.productName ? String(body.productName) : undefined,
        category: body.category ? String(body.category) : undefined,
      });
      return NextResponse.json({ success: true });
    }

    if (eventType === "search_no_match" && body.query) {
      recordSearchNoMatch(String(body.query));
      return NextResponse.json({ success: true });
    }

    return NextResponse.json(
      { success: false, error: "Unsupported analytics event type." },
      { status: 400 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to record insight." },
      { status: 400 }
    );
  }
}

export async function GET(req: NextRequest) {
  const token = extractAdminToken(req);
  const auth = verifyAdminToken(token);
  if (!auth.authorized) {
    return NextResponse.json(
      { success: false, error: auth.error || "Unauthorized admin access." },
      { status: 403 }
    );
  }

  try {
    const insights = getAggregatedInsights();
    return NextResponse.json({ success: true, insights });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to load insights." },
      { status: 500 }
    );
  }
}
