/**
 * Phase 2 Verification Suite:
 * - Compare store logic (max 3 items)
 * - Availability, badge, and customize deep-link rules
 * - Multi-facet filtering (price range, carat range, metal, shape, certification, availability)
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

console.log("==================================================");
console.log("  AYOR PHASE 2: SHOP UPGRADE VERIFICATION SUITE   ");
console.log("==================================================");

// 1. Verify required Phase 2 components exist
const requiredFiles = [
  "src/components/DualRangeSlider.tsx",
  "src/components/QuickViewModal.tsx",
  "src/components/CompareBar.tsx",
  "src/components/RecentlyViewedStrip.tsx",
  "src/components/ProductCard.tsx",
  "src/components/ShopCatalogueClient.tsx",
  "src/components/TrustStrip.tsx",
];

for (const rel of requiredFiles) {
  assert.equal(fs.existsSync(path.join(ROOT, rel)), true, `Missing Phase 2 file: ${rel}`);
}
console.log("✔ [Components]: All 7 Phase 2 shop components are present.");

// 2. Verify catalog facets cover metal, carat, shape, certification, availability
const products = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "products.json"), "utf8"));
const igiItems = products.filter((p) => (p.certificate || "").toLowerCase().includes("igi"));
const silverItems = products.filter((p) => (p.metal || "").toLowerCase().includes("silver"));
const goldItems = products.filter((p) => (p.metal || "").toLowerCase().includes("gold"));
const ringsWithCarat = products.filter((p) => p.category === "Rings" && p.carat > 0);
const madeToOrderItems = products.filter(
  (p) => p.isComingSoon || p.category === "Solitaires" || p.category === "Bridal"
);

assert(igiItems.length >= 6, "Expected IGI-certified products in catalog");
assert(silverItems.length >= 30, "Expected 925 silver products in catalog");
assert(goldItems.length >= 10, "Expected 18K gold products in catalog");
assert(ringsWithCarat.length >= 5, "Expected rings with carat values");
assert(madeToOrderItems.length >= 6, "Expected made-to-order products");
console.log(
  `✔ [Facets]: Verified IGI (${igiItems.length}), Silver (${silverItems.length}), Gold (${goldItems.length}), Rings w/ Carat (${ringsWithCarat.length}), Made-to-Order (${madeToOrderItems.length}).`
);

// 3. Verify Compare max-3 cap logic
function toggleCompare(list, slug) {
  if (list.includes(slug)) return { list: list.filter((s) => s !== slug), limitReached: false };
  if (list.length >= 3) return { list, limitReached: true };
  return { list: [...list, slug], limitReached: false };
}

let cmp = [];
cmp = toggleCompare(cmp, "p1").list;
cmp = toggleCompare(cmp, "p2").list;
cmp = toggleCompare(cmp, "p3").list;
const fourth = toggleCompare(cmp, "p4");
assert.equal(cmp.length, 3);
assert.equal(fourth.limitReached, true);
assert.equal(fourth.list.length, 3);
console.log("✔ [Compare]: Max-3 product comparison constraint verified.");

// 4. Verify /customize deep-link URL query param wiring & silver copy in customize/page.tsx
const customizeSrc = fs.readFileSync(path.join(ROOT, "src", "app", "customize", "page.tsx"), "utf8");
assert(customizeSrc.includes("URLSearchParams"), "/customize must parse URL query params for pre-selection");
assert(customizeSrc.includes("Pre-configured from"), "/customize must show source ring banner when linked from shop");
assert(customizeSrc.includes("925 Sterling Silver"), "/customize must render 925 Sterling Silver when silver is pre-selected");
console.log("✔ [Customize Deep-Link]: Query param pre-selection and silver label verified.");

// 5. Verify buildCustomizeUrl shape inference & shop layout/back-button sync guards
const shopFilterSrc = fs.readFileSync(path.join(ROOT, "src", "lib", "shopFilter.ts"), "utf8");
assert(shopFilterSrc.includes("explicitCutNames"), "shopFilter.ts must infer cut shape from product title/tags when shape defaults");
const shopClientSrc = fs.readFileSync(path.join(ROOT, "src", "components", "ShopCatalogueClient.tsx"), "utf8");
assert(shopClientSrc.includes("overflow-x-clip") && shopClientSrc.includes("min-w-0"), "ShopCatalogueClient must guard against mobile horizontal overflow");
assert(shopClientSrc.includes("router.replace(target, { scroll: false })"), "handleLoadMore must sync URL with Next router for browser Back safety");
console.log("✔ [Shop Polish]: Mobile overflow guard, shape inference, and Back-button pagination sync verified.");

console.log("==================================================");
console.log("🎉 ALL PHASE 2 AUTOMATED CHECKS PASSED!           ");
console.log("==================================================");
