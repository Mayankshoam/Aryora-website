/**
 * WS6 SEO & Performance Verification Suite
 * Verifies /shop/[slug] permanent redirect route, PDP server generateMetadata & BreadcrumbList JSON-LD,
 * per-category SEO bottom copy, AVIF/WebP next.config.js, /journal editorial routes, and sitemap completeness.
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
console.log("  AYOR WS6: SEO & PERFORMANCE VERIFICATION        ");
console.log("==================================================");

// 1. Category SEO Copy
const { getCategorySeoCopy } = loadTsModule("@/lib/shopFilter");
const ringsSeo = getCategorySeoCopy("Rings");
assert.ok(ringsSeo.heading.includes("Lucknow") && ringsSeo.body.includes("IGI-certified"), "Rings SEO copy mentions Lucknow & IGI");
const allSeo = getCategorySeoCopy("All");
assert.ok(allSeo.heading.includes("India") && allSeo.body.length > 80, "Default SEO copy present");
console.log("[PASS] Per-category bottom SEO editorial copy verified");

// 2. Journal Articles
const { JOURNAL_ARTICLES, getJournalArticle } = loadTsModule("@/data/journal");
assert.equal(JOURNAL_ARTICLES.length, 4, "Expected 4 editorial journal templates");
assert.ok(getJournalArticle("lab-grown-vs-mined-diamonds-igi-guide"), "Journal article resolves by slug");
assert.equal(getJournalArticle("missing-slug"), undefined);
console.log("[PASS] /journal 4 editorial guide templates verified");

// 3. Sitemap entries
const { default: sitemapFn } = loadTsModule("@/app/sitemap");
const sitemapEntries = sitemapFn();
const urls = sitemapEntries.map((e) => e.url);
assert.ok(urls.some((u) => u.endsWith("/shop")), "Sitemap includes /shop");
assert.ok(urls.some((u) => u.endsWith("/verify-certificate")), "Sitemap includes /verify-certificate");
assert.ok(urls.some((u) => u.endsWith("/journal")), "Sitemap includes /journal");
assert.ok(urls.some((u) => u.includes("/campaigns/solitaire-edit")), "Sitemap includes /campaigns/solitaire-edit");
assert.ok(urls.some((u) => u.includes("/product/")), "Sitemap includes product pages");
console.log("[PASS] Sitemap covers static, campaigns, journal, and product URLs");

// 4. Wiring checks
const readSrc = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

const nextConfigSrc = readSrc("next.config.js");
assert.ok(nextConfigSrc.includes("image/avif") && nextConfigSrc.includes("image/webp"), "next.config.js enables AVIF & WebP");

const shopSlugSrc = readSrc("src/app/shop/[slug]/page.tsx");
assert.ok(shopSlugSrc.includes("permanentRedirect") && shopSlugSrc.includes("/product/"), "/shop/[slug] permanently redirects to canonical /product/[slug]");

const pdpLayoutSrc = readSrc("src/app/product/[slug]/layout.tsx");
assert.ok(pdpLayoutSrc.includes("generateMetadata") && pdpLayoutSrc.includes("canonical"), "PDP layout generates per-product server metadata");

const pdpSrc = readSrc("src/app/product/[slug]/page.tsx");
assert.ok(pdpSrc.includes("BreadcrumbList") && pdpSrc.includes('"@type": "Product"'), "PDP emits Product and BreadcrumbList JSON-LD");

const shopClientSrc = readSrc("src/components/ShopCatalogueClient.tsx");
assert.ok(shopClientSrc.includes("getCategorySeoCopy"), "ShopCatalogueClient renders bottom category SEO copy");

console.log("[PASS] All WS6 SEO, redirect, metadata & image config checks passed");
console.log("ALL WS6 SEO & PERFORMANCE TESTS PASSED.");
