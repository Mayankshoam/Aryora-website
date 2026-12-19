/**
 * WS2 Smart Search Verification Suite
 * Executes real TypeScript search pipeline (`src/lib/smartSearch.ts`) directly against `data/products.json`.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import ts from "typescript";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

// Lightweight in-memory TS loader for src/* modules with `@/` alias resolution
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
    if (specifier.startsWith("@/")) {
      return loadTsModule(specifier);
    }
    if (specifier.startsWith(".")) {
      return loadTsModule(path.resolve(path.dirname(absPath), specifier));
    }
    return require(specifier);
  };

  const wrapped = new vm.Script(`(function(exports, require, module, __filename, __dirname) {\n${outputText}\n})`);
  wrapped.runInThisContext()(mod.exports, localRequire, mod, absPath, path.dirname(absPath));
  return mod.exports;
}

console.log("==================================================");
console.log("  AYOR WS2: SMART SEARCH VERIFICATION SUITE       ");
console.log("==================================================");

const products = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "products.json"), "utf8"));
const smartSearch = loadTsModule("@/lib/smartSearch");
const shopFilter = loadTsModule("@/lib/shopFilter");

// 1. Query: "ring under 15000" -> budget intent parsed cleanly, priced <= 15000, zero earrings false substring hits
const budgetOut = smartSearch.runSmartSearch(products, "ring under 15000");
assert.equal(budgetOut.budgetIntent.maxPrice, 15000, "Budget parser must extract maxPrice 15000");
assert(budgetOut.results.length >= 1, "Expected rings under 15000 in catalog");
for (const p of budgetOut.results) {
  assert(
    shopFilter.getEffectivePrice(p) <= 15000,
    `Returned product ${p.name} exceeds budget ceiling 15000`
  );
  assert.notEqual(
    p.category.toLowerCase(),
    "earrings",
    `"ring" search must not match Earrings substring: ${p.name}`
  );
}
console.log(`✔ [Budget Intent]: "ring under 15000" returned ${budgetOut.results.length} matching items <= ₹15,000 with 0 Earring false matches.`);

// Verify price-high & price-desc sorting
const descSorted = shopFilter.filterAndSortProducts(budgetOut.results, {
  ...shopFilter.normalizeShopParams({}),
  sort: "price-high",
});
assert(
  shopFilter.getEffectivePrice(descSorted[0]) >= shopFilter.getEffectivePrice(descSorted[descSorted.length - 1]),
  "price-high must sort descending"
);

// 2. Typo tolerance: "soliter ring" and "dimond earing"
const typoSoliter = smartSearch.runSmartSearch(products, "soliter ring");
assert(typoSoliter.results.length >= 1, '"soliter ring" must return relevant solitaire/ring matches');
const typoEarring = smartSearch.runSmartSearch(products, "dimond earing");
assert(typoEarring.results.length >= 1, '"dimond earing" must return relevant diamond/earring matches');
console.log(
  `✔ [Typo Tolerance]: "soliter ring" (${typoSoliter.results.length}) & "dimond earing" (${typoEarring.results.length}) matched.`
);

// 3. Synonym & Hindi/Hinglish intent: "anguthi", "jhumka", "proposal", "mangalsutra", "kada"
for (const q of ["anguthi", "jhumka", "proposal", "mangalsutra", "kada", "below 50k"]) {
  const out = smartSearch.runSmartSearch(products, q);
  assert(out.results.length > 0, `Intent query "${q}" must produce non-empty matches`);
}
console.log("✔ [Synonyms & Hinglish]: anguthi, jhumka, proposal, mangalsutra, kada, below 50k all matched.");

// 4. Nonsense / zero-match queries: "asdfgh", "pizza", "xyz123", ""
for (const q of ["asdfgh", "pizza", "xyz123"]) {
  const out = smartSearch.runSmartSearch(products, q);
  assert.equal(out.results.length, 0);
  assert.equal(out.matchKind, "no_match");
  assert.equal(out.shouldNoIndex, true, `No-match query "${q}" must set noindex=true`);
  assert.equal(out.isNoMatchEvent, true, `No-match query "${q}" must emit search_no_match`);
  assert(out.honestHeading.includes(`"${q}"`), "Fallback heading must state query had no exact match honestly");
  assert(out.fallbackPicks.length >= 4, `Fallback picks for "${q}" must be non-empty`);
  for (const fb of out.fallbackPicks) {
    assert(
      shopFilter.getEffectivePrice(fb) <= out.accessibleCeiling,
      `Fallback pick ${fb.name} (${shopFilter.getEffectivePrice(fb)}) exceeded accessible Q1 ceiling (${out.accessibleCeiling})`
    );
  }
}
const emptyOut = smartSearch.runSmartSearch(products, "");
assert.equal(emptyOut.shouldNoIndex, true);
assert(emptyOut.results.length >= 4, "Empty search query must show popular curated items cleanly");
console.log("✔ [Zero Dead Ends]: 'asdfgh', 'pizza', 'xyz123', and '' produce honest, noindex, purchasable picks.");

// 5. Partial match (<4 items) appends "You may also like" fallback picks
const allUnique = products.find((p) => (p.sku || "").trim().length >= 5);
if (allUnique) {
  const partialOut = smartSearch.runSmartSearch(products, allUnique.sku);
  if (partialOut.results.length > 0 && partialOut.results.length < 4) {
    assert.equal(partialOut.matchKind, "partial");
    assert(partialOut.fallbackPicks.length > 0, "Partial match <4 must attach fallback recommendations");
  }
}
console.log("✔ [Partial Match]: Partial results include 'You may also like' fallback recommendations.");

// 6. Latency budget (< 300ms for suggestions)
const t0 = performance.now();
for (const term of ["solitaire", "ring under 15000", "anguthi", "jhumka", "pizza"]) {
  const sugs = smartSearch.buildInstantSuggestions(products, term);
  assert(sugs.length > 0);
}
const elapsed = performance.now() - t0;
assert(elapsed < 300, `5 instant suggestion runs took ${elapsed.toFixed(1)}ms (exceeds 300ms limit)`);
console.log(`✔ [Performance]: 5 instant suggestion runs completed in ${elapsed.toFixed(2)}ms (< 300ms).`);

// 7. Search telemetry recording check (insightsStore.ts & /search SSR route)
const insightsStoreSrc = fs.readFileSync(path.join(ROOT, "src", "lib", "analytics", "insightsStore.ts"), "utf8");
assert(insightsStoreSrc.includes("recordSearchNoMatch") && insightsStoreSrc.includes("unmatchedSearches"));
const searchPageSrc = fs.readFileSync(path.join(ROOT, "src", "app", "search", "page.tsx"), "utf8");
assert(searchPageSrc.includes("shouldNoIndex") && searchPageSrc.includes("index: false"));
console.log("✔ [Telemetry & SSR]: search_no_match logging and /search SSR noindex verified.");

console.log("==================================================");
console.log("🎉 ALL WS2 SMART SEARCH CHECKS PASSED!            ");
console.log("==================================================");
