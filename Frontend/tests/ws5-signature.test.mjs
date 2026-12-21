/**
 * WS5 Signature Features Verification Suite
 * Verifies shareable 3D customize URL encoding/decoding, engraving length guard,
 * gifting & gift-note store types, campaign templates, DiamondComparisonTable,
 * abandonment webhook route validation, and feature-flagged referral program.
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

  if (!fs.existsSync(absPath)) {
    if (fs.existsSync(`${absPath}.ts`)) absPath = `${absPath}.ts`;
    else if (fs.existsSync(`${absPath}.json`)) absPath = `${absPath}.json`;
  }
  if (moduleCache.has(absPath)) return moduleCache.get(absPath).exports;

  if (absPath.endsWith(".json")) {
    const parsed = JSON.parse(fs.readFileSync(absPath, "utf8"));
    const mod = { exports: parsed };
    moduleCache.set(absPath, mod);
    return mod.exports;
  }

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

  const localRequire = (specifier) => {
    if (specifier.startsWith("@/")) return loadTsModule(specifier);
    if (specifier.startsWith(".")) return loadTsModule(path.resolve(path.dirname(absPath), specifier));
    return require(specifier);
  };

  const wrapped = new vm.Script(`(function(exports, require, module, __filename, __dirname) {\n${outputText}\n})`);
  wrapped.runInThisContext()(mod.exports, localRequire, mod, absPath, path.dirname(absPath));
  return mod.exports;
}

console.log("==================================================");
console.log("  AYOR WS5: SIGNATURE FEATURES VERIFICATION       ");
console.log("==================================================");

// 1. Shareable /customize URL encode & decode
const { encodeCustomizeParams, decodeCustomizeParams } = loadTsModule("@/lib/customizeShare");
const encoded = encodeCustomizeParams(
  {
    style: "cathedral",
    side: "pave",
    shape: "oval",
    halo: "hidden",
    metal: "rose",
    karat: 18,
    carat: 1.5,
    indianSize: 14,
  },
  "Always & Forever"
);
const decoded = decodeCustomizeParams(encoded);
assert.equal(decoded.config.style, "cathedral");
assert.equal(decoded.config.side, "pave");
assert.equal(decoded.config.shape, "oval");
assert.equal(decoded.config.halo, "hidden");
assert.equal(decoded.config.metal, "rose");
assert.equal(decoded.config.karat, 18);
assert.equal(decoded.config.carat, 1.5);
assert.equal(decoded.config.indianSize, 14);
assert.equal(decoded.engraving, "Always & Forever");

// Invalid params are safely ignored and carat snaps cleanly
const sanitized = decodeCustomizeParams("?style=invalid&shape=EMERALD&metal=925%20Silver&carat=1.42&engraving=12345678901234567890");
assert.equal(sanitized.config.style, undefined);
assert.equal(sanitized.config.shape, "emerald");
assert.equal(sanitized.config.metal, "silver");
assert.equal(sanitized.config.carat, 1.5);
assert.equal(sanitized.engraving?.length, 18, "Engraving capped at 18 characters");
console.log("[PASS] Shareable /customize 3D config encode/decode & engraving cap verified");

// 2. Campaigns data & routes
const { CAMPAIGNS, getCampaignBySlug } = loadTsModule("@/data/campaigns");
assert.ok(CAMPAIGNS.length >= 3, "Expected >= 3 editorial campaigns");
assert.ok(getCampaignBySlug("solitaire-edit"), "solitaire-edit campaign must resolve");
assert.equal(getCampaignBySlug("non-existent-campaign"), undefined);
console.log("[PASS] Editorial campaign template data verified");

// 3. Feature-flagged referral defaults to false
const { REFERRAL_CONFIG } = loadTsModule("@/config/commerce");
assert.equal(REFERRAL_CONFIG.enabled, false, "Referral feature flag must default to false when env unset");
console.log("[PASS] Referral feature flag default-off guard verified");

// 4. Wiring checks across WS5 files
const readSrc = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

const customizeSrc = readSrc("src/app/customize/page.tsx");
for (const marker of [
  "encodeCustomizeParams",
  "decodeCustomizeParams",
  "Share Design",
  "Inner Shank Preview",
  "Send via WhatsApp",
]) {
  assert.ok(customizeSrc.includes(marker), `customize/page.tsx missing WS5 marker: ${marker}`);
}

const cartSrc = readSrc("src/app/cart/page.tsx");
assert.ok(cartSrc.includes("giftOptions.isGift") && cartSrc.includes("giftMessage"), "Cart page must include gifting & note UI");
assert.ok(cartSrc.includes("<ReferralBanner"), "Cart page mounts feature-flagged ReferralBanner");

const referralSrc = readSrc("src/components/ReferralBanner.tsx");
assert.ok(referralSrc.includes("if (!REFERRAL_CONFIG.enabled)"), "ReferralBanner strictly gated by feature flag");

const lgdSrc = readSrc("src/app/world-of-lgd/page.tsx");
assert.ok(lgdSrc.includes("<DiamondComparisonTable"), "world-of-lgd uses reusable DiamondComparisonTable");

const webhookSrc = readSrc("src/app/api/webhooks/abandonment/route.ts");
assert.ok(
  webhookSrc.includes("cart_abandonment") &&
    webhookSrc.includes("wishlist_abandonment") &&
    webhookSrc.includes("ABANDONMENT_WEBHOOK_URL"),
  "Abandonment webhook API handles cart & wishlist abandonment safely"
);

const layoutSrc = readSrc("src/app/layout.tsx");
assert.ok(layoutSrc.includes("<AbandonmentTracker"), "layout.tsx mounts AbandonmentTracker");

console.log("[PASS] All WS5 component, store & webhook assertions passed");
console.log("ALL WS5 SIGNATURE TESTS PASSED.");
