/**
 * WS4 Conversion Features Verification Suite
 * Verifies EMI config & reducing-balance calculations, price transparency breakdown,
 * dev-only sample review/photo exclusion in production, IGI verification routing,
 * WhatsApp prefill URLs, Ring Size Guide, and Guided Finder integration.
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
console.log("  AYOR WS4: CONVERSION FEATURES VERIFICATION      ");
console.log("==================================================");

const { EMI_CONFIG, calculateMonthlyEmi, IGI_VERIFICATION_CONFIG } = loadTsModule("@/config/commerce");
const { getAllProducts, calculatePriceBreakup } = loadTsModule("@/lib/data");
const { getVisibleProductReviews, getVisibleCustomerPhotos, STORE_REVIEWS, CUSTOMER_PHOTOS } = loadTsModule("@/data/reviews");
const { getWhatsAppUrl, getAbsoluteUrl } = loadTsModule("@/lib/config/site");

// 1. EMI Configuration & Math
assert.deepEqual([...EMI_CONFIG.tenuresMonths], [3, 6, 9, 12], "EMI tenures must support 3/6/9/12 months");
assert.equal(EMI_CONFIG.minEligibleAmountINR, 3000, "Minimum EMI threshold must be 3000 INR");
assert.ok(EMI_CONFIG.getAssumptionText().includes("% p.a."), "EMI assumption label must disclose interest rate");
assert.ok(EMI_CONFIG.getAssumptionText(0).includes("0%"), "0% assumption label must mention 0%");

const emi12 = calculateMonthlyEmi(60000, 12, 14);
// Standard EMI formula: P=60000, r=0.14/12, n=12 => ~5387
assert.equal(emi12.monthlyEmi, 5387, "12M reducing-balance EMI for 60,000 INR at 14% must equal 5387");
assert.equal(emi12.totalPayable, 5387 * 12);
assert.equal(emi12.totalInterest, 5387 * 12 - 60000);

const emiZeroRate = calculateMonthlyEmi(60000, 12, 0);
assert.equal(emiZeroRate.monthlyEmi, 5000, "0% EMI split for 60,000 / 12 must equal 5000");
assert.equal(emiZeroRate.totalInterest, 0);

const emiZeroPrincipal = calculateMonthlyEmi(0, 12);
assert.equal(emiZeroPrincipal.monthlyEmi, 0);
console.log("[PASS] EMI_CONFIG & reducing-balance 3/6/9/12M calculations verified");

// 2. Price Transparency Breakdown (real products + explicit component fields)
const products = getAllProducts();
assert.ok(products.length > 0, "Product catalog must not be empty");
const goldRing = products.find((p) => p.category === "Rings" && !p.metal.toLowerCase().includes("silver"));
assert.ok(goldRing, "Expected a fine gold ring in catalog");
const computedBreakup = calculatePriceBreakup(goldRing);
assert.ok(computedBreakup.metalValue > 0 && computedBreakup.diamondValue >= 0, "Metal & stone values present");
assert.ok(computedBreakup.makingCharges >= 0 && computedBreakup.gst > 0, "Making charges & GST present");

const explicitProduct = {
  ...goldRing,
  price: 103000,
  metalCost: 50000,
  diamondCost: 35000,
  makingCharges: 15000,
};
const explicitBreakup = calculatePriceBreakup(explicitProduct, 103000);
assert.equal(explicitBreakup.metalValue, 50000, "Explicit metalCost field honored");
assert.equal(explicitBreakup.diamondValue, 35000, "Explicit diamondCost field honored");
assert.equal(explicitBreakup.makingCharges, 15000, "Explicit makingCharges field honored");
assert.equal(explicitBreakup.gst, 3000, "3% GST derived accurately on 103,000");
console.log("[PASS] Price transparency component breakdown verified (computed & explicit data model fields)");

// 3. Reviews & Customer Photos Production Exclusion
assert.ok(STORE_REVIEWS.some((r) => r.isSample), "Expected dev sample reviews for dev preview");
assert.ok(CUSTOMER_PHOTOS.some((p) => p.isSample), "Expected dev sample photos for dev preview");
assert.equal(getVisibleProductReviews(goldRing.slug, goldRing.category, false).length, 0, "Sample reviews MUST be excluded in production");
assert.equal(getVisibleCustomerPhotos(false).length, 0, "Sample customer photos MUST be excluded in production");
assert.ok(getVisibleProductReviews(goldRing.slug, goldRing.category, true).length > 0, "Dev sample reviews appear only in dev mode");
assert.ok(getVisibleCustomerPhotos(true).length > 0, "Dev sample photos appear only in dev mode");
console.log("[PASS] Reviews & Customer Photo Strip zero-fabrication production guard verified");

// 4. Certificate Verification & WhatsApp Prefill URLs
assert.equal(IGI_VERIFICATION_CONFIG.portalUrl, "https://www.igi.org/verify-your-report/");
const waUrl = getWhatsAppUrl(
  `Hello AYOR team, I'd like to chat about ${goldRing.name} (₹${goldRing.price}). Link: ${getAbsoluteUrl(`/product/${goldRing.slug}`)}`
);
assert.ok(waUrl.startsWith("https://wa.me/"), "WhatsApp URL must point to wa.me");
assert.ok(waUrl.includes(encodeURIComponent(goldRing.name)), "WhatsApp URL includes product name");
assert.ok(waUrl.includes(encodeURIComponent(goldRing.slug)), "WhatsApp URL includes product slug URL");
console.log("[PASS] Official IGI verification URL & WhatsApp prefill verified");

// 5. Integration Checks Across WS4 Files
const readSrc = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

const cardSrc = readSrc("src/components/ProductCard.tsx");
assert.ok(cardSrc.includes("calculateMonthlyEmi") && cardSrc.includes("/month"), "ProductCard must render From ₹X/month EMI line");

const pdpSrc = readSrc("src/app/product/[slug]/page.tsx");
for (const marker of [
  "<EmiCalculator",
  "<ProductReviewsSection",
  "Chat about this ring",
  "Book Video Consultation",
  "openSizeGuide",
  "verifyCertificateHref",
  "priceBreakup.makingCharges",
]) {
  assert.ok(pdpSrc.includes(marker), `PDP missing required WS4 marker: ${marker}`);
}

const shopSrc = readSrc("src/components/ShopCatalogueClient.tsx");
for (const marker of [
  "<JewelleryFinderQuiz",
  "Find Your Ring Quiz",
  "Ring Size Guide",
  "Verify IGI Certificate",
  "Book Video Consultation",
]) {
  assert.ok(shopSrc.includes(marker), `ShopCatalogueClient missing required WS4 marker: ${marker}`);
}

const sizeModalSrc = readSrc("src/components/SizeGuideModal.tsx");
assert.ok(sizeModalSrc.includes("/size-guide") && sizeModalSrc.includes("/returns"), "SizeGuideModal links to full guide & 7-day policy");
assert.ok(!/free resiz/i.test(sizeModalSrc), "SizeGuideModal must NOT include removed free-resizing policy claim");

const headerSrc = readSrc("src/components/Header.tsx");
assert.ok(headerSrc.includes('href: "/verify-certificate"'), "Header MORE_MENU links /verify-certificate");

console.log("[PASS] All WS4 component & page wiring assertions passed");
console.log("ALL WS4 CONVERSION TESTS PASSED.");
