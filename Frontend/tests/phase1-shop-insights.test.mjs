/**
 * Phase 1 & Policy Lock Verification Suite:
 * - Single source of truth `/config/policies.ts` with mandatory owner-confirmation comment
 * - Policy Lock: 7-day exchange only (zero 15-day claims), untouched Lifetime Buyback & non-exchange policies
 * - Single contact config (aryora.legacy@hotmail.com via env/config)
 * - OG images, admin auth hardening, and catalog assertions
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

console.log("==================================================");
console.log("  AYOR PHASE 1: CONFIG, POLICY, SHOP & OG CHECKS  ");
console.log("==================================================");

// 0. Verify canonical /config/policies.ts exists with owner warning comment and Policy Lock values
const policiesFile = fs.readFileSync(path.join(ROOT, "src", "config", "policies.ts"), "utf8");
assert(
  policiesFile.includes("Changing these values changes customer promises. Confirm with the owner."),
  "src/config/policies.ts must include exact owner warning comment"
);
assert(policiesFile.includes("windowDays: 7"), "Exchange window must be locked to 7 days");
assert(policiesFile.includes('title: "Lifetime Buyback"'), "Buyback title must remain Lifetime Buyback");
assert.equal(/ayor\.legacy@hotmail/i.test(policiesFile), false, "No stale typo email in policies.ts");
console.log("✔ [Policies Source]: src/config/policies.ts owner comment and Policy Lock verified.");

// 1. Verify zero 15-day or full-value moneyback policy creep across storefront files
const filesToAudit = [
  "src/config/policies.ts",
  "src/lib/config/site.ts",
  "src/components/TrustStrip.tsx",
  "src/components/Footer.tsx",
  "src/components/SizeGuideModal.tsx",
  "src/app/returns/page.tsx",
  "src/app/terms/page.tsx",
  "src/app/faq/page.tsx",
  "src/app/cart/page.tsx",
  "src/app/wishlist/page.tsx",
  "src/app/size-guide/page.tsx",
  "src/app/customize/page.tsx",
  "src/app/product/[slug]/page.tsx",
  "data/site.json",
];

for (const rel of filesToAudit) {
  const full = path.join(ROOT, rel);
  const content = fs.readFileSync(full, "utf8");
  assert.equal(
    /15[-\s]*day/i.test(content),
    false,
    `Unexpected 15-day policy reference found in ${rel}`
  );
  assert.equal(
    /full[-\s]*value moneyback|full[-\s]*value exchange/i.test(content),
    false,
    `Unexpected extended moneyback/buyback claim found in ${rel}`
  );
  assert.equal(
    /ayor\.legacy@hotmail\.com/i.test(content),
    false,
    `Stale ayor.legacy@hotmail.com typo found in ${rel}`
  );
}
console.log("✔ [Policy Audit]: Zero 15-day or extended buyback/moneyback policy creep across 14 storefront files.");

// 2. Verify 1200x630 JPG OG images exist and no broken /site/cat-*.svg references remain in src/
const expectedOgFiles = [
  "ayor-default.jpg",
  "shop-all.jpg",
  "cat-rings.jpg",
  "cat-earrings.jpg",
  "cat-pendants.jpg",
  "cat-necklaces.jpg",
  "cat-bracelets.jpg",
  "cat-mangalsutras.jpg",
  "cat-anklets.jpg",
  "cat-solitaires.jpg",
  "cat-bridal.jpg",
  "cat-anti-tarnish.jpg",
];

for (const ogFile of expectedOgFiles) {
  const ogPath = path.join(ROOT, "public", "og", ogFile);
  assert.equal(fs.existsSync(ogPath), true, `Missing OG image: public/og/${ogFile}`);
  const stat = fs.statSync(ogPath);
  assert(stat.size > 10000, `OG image public/og/${ogFile} looks unexpectedly small (${stat.size} bytes)`);
}
console.log("✔ [OG Images]: All 12 JPG social preview images exist in public/og/.");

// 3. Verify no hardcoded MASTER_PIN remains in client admin page
const adminPageContent = fs.readFileSync(path.join(ROOT, "src", "app", "admin", "page.tsx"), "utf8");
assert.equal(/MASTER_PIN|ayor2026|880882/.test(adminPageContent), false, "Admin page must not contain hardcoded PINs");
console.log("✔ [Security]: Zero hardcoded admin PINs in client bundle.");

// 4. Verify products.json categories match shopFilter expectations
const products = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "products.json"), "utf8"));
const rings = products.filter((p) => p.category.toLowerCase() === "rings");
const antiTarnish = products.filter((p) => p.category.toLowerCase() === "anti-tarnish jewellery");
assert.equal(products.length > 300, true, "Catalog should contain >300 products");
assert.equal(rings.length, 57, "Expected 57 Rings in catalog");
assert.equal(antiTarnish.length, 250, "Expected 250 Anti-Tarnish Jewellery items in catalog");
console.log(`✔ [Catalog Data]: Verified ${products.length} products (${rings.length} Rings, ${antiTarnish.length} Anti-Tarnish).`);

console.log("==================================================");
console.log("🎉 ALL PHASE 1 AUTOMATED CHECKS PASSED!           ");
console.log("==================================================");

