/**
 * WS7 Polish Verification Suite
 * Verifies prefers-reduced-motion CSS, custom 404 brand page, and consent-gated
 * pluggable analytics wrapper covering view_item_list, select_item, add_to_wishlist,
 * whatsapp_click, and filter_used.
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
console.log("  AYOR WS7: POLISH, 404 & ANALYTICS VERIFICATION  ");
console.log("==================================================");

// 1. Consent-gated pluggable analytics wrapper
const store = new Map();
global.window = {
  localStorage: {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => store.set(k, String(v)),
  },
  dataLayer: [],
};

const {
  registerAnalyticsProvider,
  setAnalyticsConsent,
  hasAnalyticsConsent,
  trackEvent,
} = loadTsModule("@/lib/analytics/events");

const captured = [];
const unregister = registerAnalyticsProvider((ev, payload) => captured.push({ ev, payload }));

// Must NOT fire before consent is granted
assert.equal(hasAnalyticsConsent(), false);
assert.equal(trackEvent("view_item_list", { item_list_name: "Rings" }), false);
assert.equal(captured.length, 0, "Analytics must not dispatch before consent");

// Grant consent -> dispatches cleanly
setAnalyticsConsent("granted");
assert.equal(hasAnalyticsConsent(), true);
for (const ev of ["view_item_list", "select_item", "add_to_wishlist", "whatsapp_click", "filter_used"]) {
  assert.equal(trackEvent(ev, { test: true }), true);
}
assert.equal(captured.length, 5);
assert.equal(global.window.dataLayer.length, 5);

// Revoke consent -> blocks again
setAnalyticsConsent("denied");
assert.equal(trackEvent("whatsapp_click", {}), false);
assert.equal(captured.length, 5);
unregister();
console.log("[PASS] Consent-gated pluggable analytics wrapper verified");

// 2. CSS & 404 & Event Wiring
const readSrc = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const cssSrc = readSrc("src/styles/globals.css");
assert.ok(cssSrc.includes("@media (prefers-reduced-motion: reduce)"), "globals.css respects prefers-reduced-motion");

const notFoundSrc = readSrc("src/app/not-found.tsx");
assert.ok(
  notFoundSrc.includes("This Creation Could Not Be Found") &&
    notFoundSrc.includes("/shop") &&
    notFoundSrc.includes("/customize"),
  "Custom 404 page renders brand copy and navigation CTAs"
);

const shopSrc = readSrc("src/components/ShopCatalogueClient.tsx");
assert.ok(shopSrc.includes('trackEvent("view_item_list"') && shopSrc.includes('trackEvent("filter_used"'), "Shop tracks view_item_list and filter_used");

const cardSrc = readSrc("src/components/ProductCard.tsx");
assert.ok(cardSrc.includes('trackEvent("select_item"') && cardSrc.includes('trackEvent("add_to_wishlist"'), "ProductCard tracks select_item and add_to_wishlist");

const waSrc = readSrc("src/components/WhatsAppButton.tsx");
assert.ok(waSrc.includes('trackEvent("whatsapp_click"'), "WhatsAppButton tracks whatsapp_click");

// 3. Darker font tokens, Silver/Anti-Tarnish swatch guard, & Purchase Plan footer link
const twSrc = readSrc("tailwind.config.ts");
assert.ok(twSrc.includes('DEFAULT: "#111111"') && twSrc.includes('muted: "#2E2E2E"'), "Darkened ink tokens verified in tailwind.config.ts");

assert.ok(
  cardSrc.includes("isAntiTarnish ?") && cardSrc.includes(": isSilver ?") && cardSrc.includes("925 Silver"),
  "ProductCard strictly omits Yellow/Rose/White Gold options on Silver & Anti-Tarnish items"
);

const footerSrc = readSrc("src/components/Footer.tsx");
assert.ok(footerSrc.includes('href="/jewellery-purchase-plan"') && footerSrc.includes("Jewellery Purchase Plan"), "Footer links Jewellery Purchase Plan");
assert.ok(fs.existsSync(path.join(ROOT, "src/app/jewellery-purchase-plan/page.tsx")), "Jewellery Purchase Plan page exists");

console.log("[PASS] All WS7 polish, 404 & analytics wiring checks passed");
console.log("ALL WS7 POLISH TESTS PASSED.");
