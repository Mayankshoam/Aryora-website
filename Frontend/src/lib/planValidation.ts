import { PLAN_CALCULATOR_BOUNDS, PlanId } from "@/config/plans";

export type IdType = "aadhaar" | "pan" | "passport" | "driving_licence" | "voter_id";

export const ID_TYPE_LABELS: Record<IdType, string> = {
  aadhaar: "Aadhaar Card",
  pan: "PAN Card",
  passport: "Indian Passport",
  driving_licence: "Driving Licence",
  voter_id: "Voter ID (EPIC)",
};

export const MAX_KYC_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_KYC_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "application/pdf",
]);

export interface PlanEnrollmentFormInput {
  planId: PlanId;
  monthlyAmount: number;
  fullName: string;
  mobile: string;
  email: string;
  recipientName: string;
  recipientMobile: string;
  idType: IdType;
  idNumber: string;
  bankHolderName: string;
  bankAccountNumber: string;
  confirmBankAccountNumber: string;
  ifsc: string;
  consentTerms: boolean;
  consentPrivacy: boolean;
}

const INDIAN_MOBILE_RE = /^[6-9]\d{9}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const IFSC_RE = /^[A-Z]{4}0[A-Z0-9]{6}$/;
const PAN_RE = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const AADHAAR_RE = /^\d{12}$/;
const BANK_ACC_RE = /^\d{9,18}$/;

export function normalizeIndianMobile(raw: string): string {
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

export function validateIdNumber(idType: IdType, rawId: string): string | null {
  const normalized = String(rawId || "")
    .trim()
    .replace(/[\s-]+/g, "")
    .toUpperCase();
  if (!normalized) return "Please enter your photo ID number.";

  switch (idType) {
    case "aadhaar":
      return AADHAAR_RE.test(normalized)
        ? null
        : "Enter a valid 12-digit Aadhaar number.";
    case "pan":
      return PAN_RE.test(normalized)
        ? null
        : "Enter a valid 10-character PAN (for example, ABCDE1234F).";
    case "passport":
      return /^[A-Z0-9]{7,9}$/.test(normalized)
        ? null
        : "Enter a valid 7 to 9 character passport number.";
    case "driving_licence":
      return /^[A-Z0-9]{8,20}$/.test(normalized)
        ? null
        : "Enter a valid driving licence number.";
    case "voter_id":
      return /^[A-Z0-9]{7,15}$/.test(normalized)
        ? null
        : "Enter a valid Voter ID (EPIC) number.";
    default:
      return "Select a valid photo ID type.";
  }
}

export function validateStepA(data: Pick<PlanEnrollmentFormInput, "planId" | "monthlyAmount">): Record<string, string> {
  const errors: Record<string, string> = {};
  if (data.planId !== "glow" && data.planId !== "heirloom") {
    errors.planId = "Please choose either the Ayor Glow Plan or Ayor Heirloom Gift.";
  }
  const amt = Number(data.monthlyAmount);
  if (
    !Number.isFinite(amt) ||
    amt < PLAN_CALCULATOR_BOUNDS.min ||
    amt > PLAN_CALCULATOR_BOUNDS.max ||
    amt % PLAN_CALCULATOR_BOUNDS.step !== 0
  ) {
    errors.monthlyAmount = `Choose a monthly instalment between ₹${PLAN_CALCULATOR_BOUNDS.min.toLocaleString("en-IN")} and ₹${PLAN_CALCULATOR_BOUNDS.max.toLocaleString("en-IN")} in steps of ₹1,000.`;
  }
  return errors;
}

export function validateStepB(
  data: Pick<
    PlanEnrollmentFormInput,
    "planId" | "fullName" | "mobile" | "email" | "recipientName" | "recipientMobile"
  >
): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!data.fullName || data.fullName.trim().length < 2) {
    errors.fullName = "Please enter your full name as shown on your photo ID.";
  }
  const mobile = normalizeIndianMobile(data.mobile);
  if (!INDIAN_MOBILE_RE.test(mobile)) {
    errors.mobile = "Enter a valid 10-digit Indian mobile number.";
  }
  if (!data.email || !EMAIL_RE.test(data.email.trim())) {
    errors.email = "Enter a valid email address so we can send your plan details.";
  }

  if (data.planId === "heirloom") {
    if (!data.recipientName || data.recipientName.trim().length < 2) {
      errors.recipientName = "Enter the gift recipient's full name.";
    }
    const recMobile = normalizeIndianMobile(data.recipientMobile);
    if (!INDIAN_MOBILE_RE.test(recMobile)) {
      errors.recipientMobile = "Enter a valid 10-digit Indian mobile number for the recipient.";
    }
  }
  return errors;
}

export function validateStepC(
  data: Pick<
    PlanEnrollmentFormInput,
    "idType" | "idNumber" | "bankHolderName" | "bankAccountNumber" | "confirmBankAccountNumber" | "ifsc"
  >,
  fileMeta: { name?: string; size?: number; type?: string } | null
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!ID_TYPE_LABELS[data.idType]) {
    errors.idType = "Select a valid photo ID type.";
  }
  const idErr = validateIdNumber(data.idType, data.idNumber);
  if (idErr) errors.idNumber = idErr;

  if (!fileMeta || !fileMeta.size) {
    errors.idDocument = "Upload a clear JPG, PNG, or PDF copy of your photo ID (max 5 MB).";
  } else {
    if (fileMeta.size > MAX_KYC_FILE_BYTES) {
      errors.idDocument = "Your file is larger than 5 MB. Please upload a smaller JPG, PNG, or PDF.";
    } else if (
      fileMeta.type &&
      !ALLOWED_KYC_MIME_TYPES.has(fileMeta.type.toLowerCase())
    ) {
      errors.idDocument = "Only JPG, PNG, or PDF files are accepted.";
    }
  }

  if (!data.bankHolderName || data.bankHolderName.trim().length < 2) {
    errors.bankHolderName = "Enter the bank account holder's name.";
  }

  const acc = String(data.bankAccountNumber || "").replace(/\s+/g, "");
  const confirmAcc = String(data.confirmBankAccountNumber || "").replace(/\s+/g, "");
  if (!BANK_ACC_RE.test(acc)) {
    errors.bankAccountNumber = "Enter a valid bank account number (9 to 18 digits).";
  }
  if (!confirmAcc) {
    errors.confirmBankAccountNumber = "Please re-enter your bank account number to confirm.";
  } else if (acc !== confirmAcc) {
    errors.confirmBankAccountNumber = "Account numbers do not match. Please check both fields.";
  }

  const ifscClean = String(data.ifsc || "").trim().toUpperCase();
  if (!IFSC_RE.test(ifscClean)) {
    errors.ifsc = "Enter a valid 11-character IFSC code (for example, SBIN0001234).";
  }

  return errors;
}

export function validateConsents(
  data: Pick<PlanEnrollmentFormInput, "consentTerms" | "consentPrivacy">
): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!data.consentTerms) {
    errors.consentTerms = "Please accept the Terms and Conditions to continue.";
  }
  if (!data.consentPrivacy) {
    errors.consentPrivacy = "Please confirm your consent for ID and bank detail verification.";
  }
  return errors;
}

export function detectAllowedFileKind(bytes: Uint8Array): { ext: "jpg" | "png" | "pdf"; mime: string } | null {
  if (bytes.length < 4) return null;
  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { ext: "jpg", mime: "image/jpeg" };
  }
  // PNG: 89 50 4E 47
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return { ext: "png", mime: "image/png" };
  }
  // PDF: 25 50 44 46 (%PDF)
  if (bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) {
    return { ext: "pdf", mime: "application/pdf" };
  }
  return null;
}

export function maskLast4(value: string): string {
  const clean = String(value || "").replace(/\s+/g, "");
  if (!clean) return "****";
  if (clean.length <= 4) return `****${clean}`;
  return `${"•".repeat(Math.min(8, clean.length - 4))}${clean.slice(-4)}`;
}
