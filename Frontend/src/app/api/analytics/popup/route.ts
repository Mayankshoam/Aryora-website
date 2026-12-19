import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { verifyAdminToken, extractAdminToken } from "@/lib/adminAuth";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

const ANALYTICS_FILE = path.join(process.cwd(), "data", "popup-analytics.json");

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rate = checkRateLimit(`popup-analytics:${ip}`, { limit: 60, windowMs: 60 * 1000 });
  if (!rate.success) {
    return NextResponse.json({ success: false, error: "Rate limit exceeded." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const { event, timestamp = Date.now(), path: currentPath } = body;

    const logEntry = {
      event,
      timestamp,
      path: currentPath,
    };

    let logs: any[] = [];
    try {
      if (fs.existsSync(ANALYTICS_FILE)) {
        logs = JSON.parse(fs.readFileSync(ANALYTICS_FILE, "utf8"));
      }
    } catch {
      logs = [];
    }

    logs.push(logEntry);
    if (logs.length > 1000) logs = logs.slice(-1000);

    try {
      if (!fs.existsSync(path.dirname(ANALYTICS_FILE))) {
        fs.mkdirSync(path.dirname(ANALYTICS_FILE), { recursive: true });
      }
      fs.writeFileSync(ANALYTICS_FILE, JSON.stringify(logs, null, 2), "utf8");
    } catch {
      // In read-only environments, accept gracefully
    }

    return NextResponse.json({ success: true, event });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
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
    let logs: any[] = [];
    if (fs.existsSync(ANALYTICS_FILE)) {
      logs = JSON.parse(fs.readFileSync(ANALYTICS_FILE, "utf8"));
    }
    const counts = {
      shown: logs.filter((l) => l.event === "popup_shown").length,
      clicked: logs.filter((l) => l.event === "popup_clicked").length,
      closed: logs.filter((l) => l.event === "popup_closed").length,
      recent: logs.slice(-20),
    };
    return NextResponse.json({ success: true, counts });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
