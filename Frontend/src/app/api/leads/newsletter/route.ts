import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

const SUBSCRIBERS_FILE = path.join(process.cwd(), "data", "newsletter-subscribers.json");
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface SubscriberRecord {
  email: string;
  subscribedAt: string;
  provider: string;
  source: string;
}

function saveSubscriberLocally(email: string, provider: string): { alreadySubscribed: boolean } {
  let list: SubscriberRecord[] = [];
  try {
    if (fs.existsSync(SUBSCRIBERS_FILE)) {
      list = JSON.parse(fs.readFileSync(SUBSCRIBERS_FILE, "utf8"));
    }
  } catch {
    list = [];
  }

  const exists = list.some((s) => s.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    return { alreadySubscribed: true };
  }

  list.push({
    email,
    subscribedAt: new Date().toISOString(),
    provider,
    source: "AYOR_CIRCLE",
  });

  try {
    if (!fs.existsSync(path.dirname(SUBSCRIBERS_FILE))) {
      fs.mkdirSync(path.dirname(SUBSCRIBERS_FILE), { recursive: true });
    }
    fs.writeFileSync(SUBSCRIBERS_FILE, JSON.stringify(list, null, 2), "utf8");
  } catch {
    // Graceful no-op on read-only serverless file systems
  }

  return { alreadySubscribed: false };
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rate = checkRateLimit(`newsletter:${ip}`, {
    limit: 10,
    windowMs: 15 * 60 * 1000,
  });

  if (!rate.success) {
    return NextResponse.json(
      {
        success: false,
        error: `Too many attempts. Please wait ${rate.resetInSeconds}s and try again.`,
      },
      { status: 429 }
    );
  }

  try {
    const body = await req.json().catch(() => ({}));
    const rawEmail = String(body.emailId || body.email || "").trim().toLowerCase();

    if (!rawEmail || rawEmail.length > 254 || !EMAIL_REGEX.test(rawEmail)) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const provider = (process.env.NEWSLETTER_PROVIDER || "local").toLowerCase();

    // Optional Resend Audiences integration
    if (provider === "resend") {
      const apiKey = process.env.RESEND_API_KEY;
      const audienceId = process.env.RESEND_AUDIENCE_ID;
      if (!apiKey || !audienceId) {
        return NextResponse.json(
          { success: false, error: "Newsletter provider is not configured yet." },
          { status: 503 }
        );
      }

      const upstream = await fetch(
        `https://api.resend.com/audiences/${encodeURIComponent(audienceId)}/contacts`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email: rawEmail, unsubscribed: false }),
        }
      );

      if (!upstream.ok) {
        return NextResponse.json(
          { success: false, error: "Could not register your email right now. Please try again." },
          { status: 502 }
        );
      }
    } else if (provider === "mailchimp") {
      const apiKey = process.env.MAILCHIMP_API_KEY;
      const audienceId = process.env.MAILCHIMP_AUDIENCE_ID;
      const prefix = process.env.MAILCHIMP_SERVER_PREFIX;
      if (!apiKey || !audienceId || !prefix) {
        return NextResponse.json(
          { success: false, error: "Newsletter provider is not configured yet." },
          { status: 503 }
        );
      }

      const auth = Buffer.from(`anystring:${apiKey}`).toString("base64");
      const upstream = await fetch(
        `https://${prefix}.api.mailchimp.com/3.0/lists/${encodeURIComponent(audienceId)}/members`,
        {
          method: "POST",
          headers: {
            Authorization: `Basic ${auth}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email_address: rawEmail, status: "subscribed" }),
        }
      );

      if (!upstream.ok && upstream.status !== 400) {
        return NextResponse.json(
          { success: false, error: "Could not register your email right now. Please try again." },
          { status: 502 }
        );
      }
    } else if (provider === "webhook" && process.env.NEWSLETTER_WEBHOOK_URL) {
      const upstream = await fetch(process.env.NEWSLETTER_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: rawEmail, source: "AYOR_CIRCLE" }),
      });
      if (!upstream.ok) {
        return NextResponse.json(
          { success: false, error: "Newsletter service temporarily unavailable. Please retry." },
          { status: 502 }
        );
      }
    } else if (process.env.BACKEND_API_URL) {
      const backendUrl = process.env.BACKEND_API_URL.replace(/\/+$/, "");
      const upstream = await fetch(`${backendUrl}/leads/newsletter`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emailId: rawEmail }),
      });
      if (!upstream.ok) {
        return NextResponse.json(
          { success: false, error: "Unable to subscribe right now. Please try again." },
          { status: 502 }
        );
      }
    }

    const localResult = saveSubscriberLocally(rawEmail, provider);

    return NextResponse.json(
      {
        success: true,
        alreadySubscribed: localResult.alreadySubscribed,
        message: localResult.alreadySubscribed
          ? "You're already part of The Ayor Circle. Stay tuned for our next dispatch."
          : "Welcome to The Ayor Circle. We look forward to sharing our journey with you.",
      },
      { status: localResult.alreadySubscribed ? 200 : 201 }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Unexpected error while subscribing. Please try again." },
      { status: 500 }
    );
  }
}

