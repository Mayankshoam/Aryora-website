import { NextRequest, NextResponse } from "next/server";

interface AbandonmentPayload {
  type: "cart_abandonment" | "wishlist_abandonment";
  itemCount: number;
  totalValueINR: number;
  items: { slug: string; name: string; price: number }[];
  path?: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<AbandonmentPayload>;
    if (
      !body ||
      (body.type !== "cart_abandonment" && body.type !== "wishlist_abandonment") ||
      typeof body.itemCount !== "number" ||
      body.itemCount <= 0
    ) {
      return NextResponse.json({ ok: false, error: "Invalid abandonment payload" }, { status: 400 });
    }

    const sanitizedPayload = {
      type: body.type,
      itemCount: Math.min(50, Math.max(1, Math.round(body.itemCount))),
      totalValueINR: Math.max(0, Math.round(Number(body.totalValueINR) || 0)),
      items: Array.isArray(body.items)
        ? body.items.slice(0, 10).map((it) => ({
            slug: String(it.slug || "").slice(0, 120),
            name: String(it.name || "").slice(0, 120),
            price: Math.max(0, Math.round(Number(it.price) || 0)),
          }))
        : [],
      path: typeof body.path === "string" ? body.path.slice(0, 160) : "/",
      timestamp: new Date().toISOString(),
    };

    const webhookUrl = process.env.ABANDONMENT_WEBHOOK_URL?.trim();
    if (!webhookUrl) {
      return NextResponse.json({
        ok: true,
        delivered: false,
        reason: "webhook_not_configured",
      });
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    const secret = process.env.ABANDONMENT_WEBHOOK_SECRET?.trim();
    if (secret) {
      headers["x-ayor-webhook-secret"] = secret;
    }

    const upstream = await fetch(webhookUrl, {
      method: "POST",
      headers,
      body: JSON.stringify(sanitizedPayload),
    });

    return NextResponse.json({
      ok: upstream.ok,
      delivered: upstream.ok,
      status: upstream.status,
    });
  } catch {
    return NextResponse.json({ ok: false, error: "Unable to dispatch hook" }, { status: 500 });
  }
}
