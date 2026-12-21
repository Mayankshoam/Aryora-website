import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rateLimit";
import { CONTACT_EMAIL, SITE_URL } from "@/lib/config/site";
import { AYOR_PLANS, PLAN_TERMS_VERSION, PlanId, calculatePlanSummary } from "@/config/plans";
import { encryptPlanSecret, maskLast4 } from "@/lib/plansCrypto";
import {
  IdType,
  MAX_KYC_FILE_BYTES,
  detectAllowedFileKind,
  normalizeIndianMobile,
  validateConsents,
  validateStepA,
  validateStepB,
  validateStepC,
} from "@/lib/planValidation";

const SECURITY_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
};

function jsonSecure(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: SECURITY_HEADERS });
}

function isSameOriginRequest(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host;
    const reqHost = req.headers.get("host");
    const siteHost = new URL(SITE_URL).host;
    return originHost === reqHost || originHost === siteHost || originHost.startsWith("localhost:");
  } catch {
    return false;
  }
}

async function verifyTurnstileToken(token: string, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) return true; // Optional until configured in Vercel
  if (!token) return false;

  const form = new URLSearchParams();
  form.set("secret", secret);
  form.set("response", token);
  if (ip && ip !== "unknown") form.set("remoteip", ip);

  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: form,
  });
  if (!res.ok) return false;
  const data = (await res.json()) as { success?: boolean };
  return Boolean(data.success);
}

async function uploadToPrivateSupabaseStorage(
  objectPath: string,
  bytes: Uint8Array,
  mime: string
): Promise<{ ok: boolean; path?: string; error?: string }> {
  const supabaseUrl = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const bucket = (process.env.SUPABASE_KYC_BUCKET || "plan-kyc-private").trim();

  if (!supabaseUrl || !serviceRoleKey) {
    if (process.env.NODE_ENV === "production") {
      return { ok: false, error: "Private KYC storage is not configured on the server." };
    }
    return { ok: true, path: `local-dev-preview/${objectPath}` };
  }

  const endpoint = `${supabaseUrl.replace(/\/+$/, "")}/storage/v1/object/${encodeURIComponent(bucket)}/${objectPath}`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${serviceRoleKey}`,
      apikey: serviceRoleKey,
      "Content-Type": mime,
      "x-upsert": "false",
    },
    body: Buffer.from(bytes),
  });

  if (!res.ok) {
    return { ok: false, error: `Private storage upload failed (${res.status}).` };
  }
  return { ok: true, path: `${bucket}/${objectPath}` };
}

async function saveEnrolmentToSupabase(record: Record<string, unknown>): Promise<{ ok: boolean; error?: string }> {
  const supabaseUrl = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!supabaseUrl || !serviceRoleKey) {
    if (process.env.NODE_ENV === "production") {
      return { ok: false, error: "Enrolment database is not configured on the server." };
    }
    return { ok: true };
  }

  const endpoint = `${supabaseUrl.replace(/\/+$/, "")}/rest/v1/plan_enrolments`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${serviceRoleKey}`,
      apikey: serviceRoleKey,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify(record),
  });

  if (!res.ok) {
    return { ok: false, error: `Database insert failed (${res.status}).` };
  }
  return { ok: true };
}

async function notifyOwnerViaResend(summary: {
  reference: string;
  planName: string;
  monthlyAmount: number;
  customerName: string;
  maskedId: string;
  maskedBank: string;
}) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return;
  const toEmail = (process.env.ADMIN_NOTIFY_EMAIL || CONTACT_EMAIL).trim();
  const fromEmail = (process.env.RESEND_FROM_EMAIL || "Ayor Plans <onboarding@resend.dev>").trim();

  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [toEmail],
      subject: `New ${summary.planName} Enrolment — ${summary.reference}`,
      text: [
        `Reference: ${summary.reference}`,
        `Plan: ${summary.planName}`,
        `Monthly Instalment: ₹${summary.monthlyAmount.toLocaleString("en-IN")}`,
        `Customer: ${summary.customerName}`,
        `ID (masked): ${summary.maskedId}`,
        `Bank Account (masked): ${summary.maskedBank}`,
        "",
        "Full encrypted details are stored safely in your private Supabase vault.",
      ].join("\n"),
    }),
  }).catch(() => null);
}

export async function POST(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return jsonSecure({ ok: false, error: "Invalid request origin." }, 403);
  }

  const clientIp =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";

  const rate = checkRateLimit(`plans_enroll:${clientIp}`, { limit: 10, windowMs: 10 * 60 * 1000 });
  if (!rate.success) {
    return jsonSecure(
      { ok: false, error: `Too many requests. Please try again in ${rate.resetInSeconds} seconds.` },
      429
    );
  }

  try {
    const formData = await req.formData();

    // Honeypot bot guard
    const honeypot = String(formData.get("companyWebsite") || "").trim();
    if (honeypot) {
      return jsonSecure({ ok: false, error: "Submission rejected." }, 400);
    }

    const turnstileToken = String(formData.get("turnstileToken") || "").trim();
    const turnstileOk = await verifyTurnstileToken(turnstileToken, clientIp);
    if (!turnstileOk) {
      return jsonSecure({ ok: false, error: "Security verification failed. Please retry." }, 400);
    }

    const planId = String(formData.get("planId") || "") as PlanId;
    const monthlyAmount = Number(formData.get("monthlyAmount"));
    const fullName = String(formData.get("fullName") || "").trim();
    const mobile = normalizeIndianMobile(String(formData.get("mobile") || ""));
    const email = String(formData.get("email") || "").trim();
    const recipientName = String(formData.get("recipientName") || "").trim();
    const recipientMobile = normalizeIndianMobile(String(formData.get("recipientMobile") || ""));
    const idType = String(formData.get("idType") || "") as IdType;
    const idNumber = String(formData.get("idNumber") || "").trim();
    const bankHolderName = String(formData.get("bankHolderName") || "").trim();
    const bankAccountNumber = String(formData.get("bankAccountNumber") || "").replace(/\s+/g, "");
    const confirmBankAccountNumber = String(formData.get("confirmBankAccountNumber") || "").replace(/\s+/g, "");
    const ifsc = String(formData.get("ifsc") || "").trim().toUpperCase();
    const consentTerms = formData.get("consentTerms") === "true";
    const consentPrivacy = formData.get("consentPrivacy") === "true";

    const idFile = formData.get("idDocument");
    const fileObj = idFile instanceof File ? idFile : null;

    const fieldErrors = {
      ...validateStepA({ planId, monthlyAmount }),
      ...validateStepB({ planId, fullName, mobile, email, recipientName, recipientMobile }),
      ...validateStepC(
        { idType, idNumber, bankHolderName, bankAccountNumber, confirmBankAccountNumber, ifsc },
        fileObj ? { name: fileObj.name, size: fileObj.size, type: fileObj.type } : null
      ),
      ...validateConsents({ consentTerms, consentPrivacy }),
    };

    if (Object.keys(fieldErrors).length > 0) {
      return jsonSecure(
        { ok: false, error: "Please review the highlighted fields.", fieldErrors },
        400
      );
    }

    if (!fileObj || fileObj.size > MAX_KYC_FILE_BYTES) {
      return jsonSecure(
        { ok: false, error: "Valid photo ID file (JPG, PNG, or PDF under 5 MB) is required." },
        400
      );
    }

    const fileBytes = new Uint8Array(await fileObj.arrayBuffer());
    const detected = detectAllowedFileKind(fileBytes);
    if (!detected) {
      return jsonSecure(
        {
          ok: false,
          error: "Uploaded file content is not a valid JPG, PNG, or PDF document.",
          fieldErrors: { idDocument: "Only genuine JPG, PNG, or PDF files are accepted." },
        },
        400
      );
    }

    const createdAt = new Date().toISOString();
    const reference = `AYP-${new Date().getFullYear()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const storageObjectPath = `${reference}/${crypto.randomUUID()}.${detected.ext}`;

    const encryptedIdNumber = encryptPlanSecret(idNumber);
    const encryptedBankAccount = encryptPlanSecret(bankAccountNumber);
    const maskedId = maskLast4(idNumber);
    const maskedBankAccount = maskLast4(bankAccountNumber);

    const uploadResult = await uploadToPrivateSupabaseStorage(
      storageObjectPath,
      fileBytes,
      detected.mime
    );
    if (!uploadResult.ok || !uploadResult.path) {
      return jsonSecure(
        { ok: false, error: uploadResult.error || "Unable to store ID document securely." },
        500
      );
    }

    const planDef = AYOR_PLANS[planId];
    const calc = calculatePlanSummary(planId, monthlyAmount);

    const dbRecord = {
      reference,
      plan: planDef.id,
      monthly_amount: calc.monthlyAmount,
      status: "booked",
      created_at: createdAt,
      customer_name: fullName,
      customer_mobile: mobile,
      customer_email: email,
      recipient_name: planId === "heirloom" ? recipientName : null,
      recipient_mobile: planId === "heirloom" ? recipientMobile : null,
      id_type: idType,
      id_last4: maskedId.slice(-4),
      encrypted_id_number: encryptedIdNumber,
      id_storage_path: uploadResult.path,
      bank_holder_name: bankHolderName,
      bank_last4: maskedBankAccount.slice(-4),
      encrypted_bank_account: encryptedBankAccount,
      ifsc,
      consent_terms: true,
      consent_privacy: true,
      consent_timestamp: createdAt,
      terms_version: PLAN_TERMS_VERSION,
    };

    const dbResult = await saveEnrolmentToSupabase(dbRecord);
    if (!dbResult.ok) {
      return jsonSecure(
        { ok: false, error: dbResult.error || "Unable to save your plan enrolment." },
        500
      );
    }

    // TODO (Payments): Generate first instalment payment link via Razorpay / Cashfree here
    const firstInstalmentPaymentLink: string | null = null;

    await notifyOwnerViaResend({
      reference,
      planName: planDef.name,
      monthlyAmount: calc.monthlyAmount,
      customerName: fullName,
      maskedId,
      maskedBank: maskedBankAccount,
    });

    return jsonSecure(
      {
        ok: true,
        reference,
        planId: planDef.id,
        planName: planDef.name,
        monthlyAmount: calc.monthlyAmount,
        youPay: calc.youPay,
        ayorAdds: calc.ayorAdds,
        totalCredit: calc.totalCredit,
        status: "booked",
        maskedId,
        maskedBankAccount,
        termsVersion: PLAN_TERMS_VERSION,
        firstInstalmentPaymentLink,
        createdAt,
      },
      201
    );
  } catch {
    return jsonSecure(
      { ok: false, error: "We could not complete your enrolment right now. Please try again." },
      500
    );
  }
}
