import crypto from "node:crypto";

const DEV_FALLBACK_KEY = crypto
  .createHash("sha256")
  .update("ayor-dev-local-only-plan-key-change-in-prod")
  .digest();

function resolveEncryptionKey(): Buffer {
  const raw = process.env.PLAN_ENCRYPTION_KEY?.trim();
  if (!raw) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "PLAN_ENCRYPTION_KEY is required in production to encrypt customer KYC and bank details."
      );
    }
    return DEV_FALLBACK_KEY;
  }

  // Support 64-char hex or base64-encoded 32-byte key
  if (/^[0-9a-fA-F]{64}$/.test(raw)) {
    return Buffer.from(raw, "hex");
  }
  const b64 = Buffer.from(raw, "base64");
  if (b64.length === 32) {
    return b64;
  }
  // Derive deterministic 32-byte key if passphrase was provided
  return crypto.createHash("sha256").update(raw).digest();
}

export function encryptPlanSecret(plaintext: string): string {
  const clean = plaintext.trim();
  if (!clean) return "";
  const key = resolveEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(clean, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString("base64url")}.${authTag.toString("base64url")}.${encrypted.toString("base64url")}`;
}

export function decryptPlanSecret(ciphertext: string): string {
  const parts = ciphertext.split(".");
  if (parts.length !== 3) {
    throw new Error("Invalid encrypted payload format");
  }
  const [ivB64, tagB64, dataB64] = parts;
  const key = resolveEncryptionKey();
  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    key,
    Buffer.from(ivB64, "base64url")
  );
  decipher.setAuthTag(Buffer.from(tagB64, "base64url"));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataB64, "base64url")),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}

export function maskLast4(value: string): string {
  const clean = String(value || "").replace(/\s+/g, "");
  if (!clean) return "****";
  if (clean.length <= 4) return `****${clean}`;
  return `${"•".repeat(Math.min(8, clean.length - 4))}${clean.slice(-4)}`;
}
