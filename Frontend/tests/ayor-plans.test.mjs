/**
 * Ayor Plans QA Verification Suite
 * Tests calculator maths, form validation, magic-byte file checks, AES-256-GCM encryption,
 * masking, analytics PII stripping, entry points, and exact bracketed terms/FAQ compliance.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import ts from "typescript";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

const moduleCache = new Map();
function loadTsModule(relOrAbsPath) {
  let absPath = relOrAbsPath.startsWith("@/")
    ? path.join(ROOT, "src", relOrAbsPath.slice(2))
    : relOrAbsPath;

  if (!fs.existsSync(absPath) && fs.existsSync(`${absPath}.ts`)) {
    absPath = `${absPath}.ts`;
  }
  if (moduleCache.has(absPath)) return moduleCache.get(absPath).exports;

  const source = fs.readFileSync(absPath, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  });

  const mod = { exports: {} };
  moduleCache.set(absPath, mod);
  const localRequire = (s) => (s.startsWith("@/") ? loadTsModule(s) : require(s));
  const wrapped = new vm.Script(`(function(exports, require, module, __filename, __dirname) {\n${outputText}\n})`);
  wrapped.runInThisContext()(mod.exports, localRequire, mod, absPath, path.dirname(absPath));
  return mod.exports;
}

console.log("==================================================");
console.log("  AYOR PLANS: CALCULATOR, VALIDATION & CRYPTO QA  ");
console.log("==================================================");

// 1. Calculator maths
const { calculatePlanSummary } = loadTsModule("@/config/plans");
const glow5k = calculatePlanSummary("glow", 5000);
assert.equal(glow5k.youPay, 50000);
assert.equal(glow5k.ayorAdds, 5000);
assert.equal(glow5k.totalCredit, 55000);

const heirloom5k = calculatePlanSummary("heirloom", 5000);
assert.equal(heirloom5k.youPay, 30000);
assert.equal(heirloom5k.ayorAdds, 2500);
assert.equal(heirloom5k.totalCredit, 32500);

const glow2k = calculatePlanSummary("glow", 2000);
assert.equal(glow2k.totalCredit, 22000);
const glow25k = calculatePlanSummary("glow", 25000);
assert.equal(glow25k.totalCredit, 275000);

const heirloom2k = calculatePlanSummary("heirloom", 2000);
assert.equal(heirloom2k.totalCredit, 13000);
const heirloom25k = calculatePlanSummary("heirloom", 25000);
assert.equal(heirloom25k.totalCredit, 162500);
console.log("[PASS] Glow & Heirloom calculator maths verified at Rs 2k, Rs 5k, Rs 25k");

// 2. Form validation & file checks
const {
  validateStepA,
  validateStepB,
  validateStepC,
  validateConsents,
  detectAllowedFileKind,
  MAX_KYC_FILE_BYTES,
} = loadTsModule("@/lib/planValidation");

// Empty submit checks
assert.ok(Object.keys(validateStepB({ planId: "glow", fullName: "", mobile: "", email: "", recipientName: "", recipientMobile: "" })).length >= 3);
assert.ok(validateStepB({ planId: "glow", fullName: "Asha Rao", mobile: "12345", email: "asha@example.com", recipientName: "", recipientMobile: "" }).mobile);
assert.ok(validateStepB({ planId: "heirloom", fullName: "Asha Rao", mobile: "9876543210", email: "asha@example.com", recipientName: "", recipientMobile: "" }).recipientName);

// Invalid IFSC, mismatched bank account, oversized file, wrong file type
const stepCErrs = validateStepC(
  {
    idType: "pan",
    idNumber: "ABCDE1234F",
    bankHolderName: "Asha Rao",
    bankAccountNumber: "123456789012",
    confirmBankAccountNumber: "123456789999",
    ifsc: "BADIFSC",
  },
  { name: "id.gif", size: MAX_KYC_FILE_BYTES + 10, type: "image/gif" }
);
assert.ok(stepCErrs.ifsc, "Invalid IFSC rejected");
assert.ok(stepCErrs.confirmBankAccountNumber, "Mismatched bank account rejected");
assert.ok(stepCErrs.idDocument, "Oversized / wrong-type file rejected");

// Magic bytes verification
assert.equal(detectAllowedFileKind(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))?.ext, "jpg");
assert.equal(detectAllowedFileKind(new Uint8Array([0x89, 0x50, 0x4e, 0x47]))?.ext, "png");
assert.equal(detectAllowedFileKind(new Uint8Array([0x25, 0x50, 0x44, 0x46]))?.ext, "pdf");
assert.equal(detectAllowedFileKind(new Uint8Array([0x47, 0x49, 0x46, 0x38])), null, "GIF magic bytes rejected");

// Missing consents
const consentErrs = validateConsents({ consentTerms: false, consentPrivacy: false });
assert.ok(consentErrs.consentTerms && consentErrs.consentPrivacy);
console.log("[PASS] Form validation, magic bytes, and consent checks verified");

// 3. AES-256-GCM encryption & masking
const { encryptPlanSecret, decryptPlanSecret, maskLast4 } = loadTsModule("@/lib/plansCrypto");
const enc = encryptPlanSecret("ABCDE1234F");
assert.ok(!enc.includes("ABCDE1234F"), "Encrypted ciphertext must not leak plaintext");
assert.equal(decryptPlanSecret(enc), "ABCDE1234F");
assert.equal(maskLast4("123456789012").slice(-4), "9012");
assert.ok(!maskLast4("123456789012").includes("12345678"));
console.log("[PASS] AES-256-GCM encryption & last-4 masking verified");

// 4. Analytics PII stripping
const sent = [];
global.window = {
  localStorage: { getItem: () => "granted", setItem: () => {} },
  dataLayer: [],
};
const { registerAnalyticsProvider, trackEvent } = loadTsModule("@/lib/analytics/events");
const unreg = registerAnalyticsProvider((ev, p) => sent.push({ ev, p }));
trackEvent("plan_enroll_success", {
  plan_id: "glow",
  monthly_amount: 5000,
  idNumber: "ABCDE1234F",
  bankAccountNumber: "123456789012",
  ifsc: "SBIN0001234",
});
unreg();
assert.equal(sent.length, 1);
assert.equal(sent[0].p.idNumber, undefined);
assert.equal(sent[0].p.bankAccountNumber, undefined);
assert.equal(sent[0].p.ifsc, undefined);
console.log("[PASS] Analytics PII/KYC key stripping verified");

// 5. Entry points, Terms placeholders & FAQ JSON-LD
const readSrc = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");
assert.ok(readSrc("src/components/Footer.tsx").includes("Glow Plan and Heirloom Gift"));
assert.ok(readSrc("src/components/HomePageClient.tsx").includes("Join the Ayor Glow Plan or gift an Heirloom Gift"));
assert.ok(readSrc("src/app/customize/page.tsx").includes("Save for this ring with the Glow Plan"));
const termsSrc = readSrc("src/app/plans/terms/page.tsx");
for (const bracketed of ["[legal entity name, address, GSTIN]", "[minimum]", "[maximum]", "[Confirm this scope.]", "[15]", "[7 to 10]", "[Lucknow]"]) {
  assert.ok(termsSrc.includes(bracketed), `Missing bracketed placeholder: ${bracketed}`);
}
assert.ok(readSrc("src/app/plans/faq/page.tsx").includes("FAQPage"));
console.log("[PASS] Entry points, terms placeholders, and FAQPage JSON-LD verified");
console.log("ALL AYOR PLANS QA CHECKS PASSED.");
