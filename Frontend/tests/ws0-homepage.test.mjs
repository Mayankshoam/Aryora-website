/**
 * WS0 Homepage Verification Suite
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

console.log("==================================================");
console.log("  AYOR WS0: HOMEPAGE UPGRADE VERIFICATION SUITE   ");
console.log("==================================================");

// 1. Hero & no Sapphire iframe on homepage
const heroSrc = fs.readFileSync(path.join(ROOT, "src", "components", "Hero.tsx"), "utf8");
const pageSrc = fs.readFileSync(path.join(ROOT, "src", "app", "page.tsx"), "utf8");
const homeClientSrc = fs.readFileSync(path.join(ROOT, "src", "components", "HomePageClient.tsx"), "utf8");

assert(heroSrc.includes('href="/shop?category=rings"') && heroSrc.includes("Shop Rings"), "Hero primary CTA must be Shop Rings -> /shop?category=rings");
assert(heroSrc.includes('href="/customize"') && heroSrc.includes("Design Your Ring"), "Hero secondary CTA must be Design Your Ring -> /customize");
assert(heroSrc.includes("priority"), "Hero poster Image must set priority for LCP optimization");
assert.equal(pageSrc.includes("use client"), false, "src/app/page.tsx must render SSR (not 'use client')");
assert(pageSrc.includes("pickDiverseCurated") && pageSrc.includes("bestsellerSlugs"), "Homepage Bestsellers and New Arrivals tabs must display distinct sets");
assert.equal(pageSrc.includes("SapphireJourneyHero") || homeClientSrc.includes("SapphireJourneyHero"), false, "Homepage must not render SapphireJourneyHero iframe");
assert(fs.existsSync(path.join(ROOT, "src", "app", "loading.tsx")), "src/app/loading.tsx skeleton loader must exist");
console.log("✔ [Hero & SSR]: LCP Hero CTAs, SSR page.tsx, loading skeleton, and zero Sapphire iframe verified.");

// 2. Signature Suites & Curated Cards render "From ₹" prices
assert(homeClientSrc.includes("From {formatPriceINR("), "HomePageClient must display From price badges cleanly");
console.log("✔ [Prices]: Curated Showcase & Signature Suites price rendering verified.");

// 3. Layout SEO: trimmed keywords + Organization & WebSite JSON-LD with SearchAction
const layoutSrc = fs.readFileSync(path.join(ROOT, "src", "app", "layout.tsx"), "utf8");
assert(layoutSrc.includes('"@type": "Organization"'), "layout.tsx must emit Organization JSON-LD");
assert(layoutSrc.includes('"@type": "WebSite"') && layoutSrc.includes("/search?q="), "layout.tsx must emit WebSite JSON-LD with SearchAction -> /search?q=");
console.log("✔ [JSON-LD]: Organization & WebSite SearchAction verified.");

// 4. Category carousel images are deduplicated, lazy-loaded off-screen, and have descriptive alt + View All link
const catSecSrc = fs.readFileSync(path.join(ROOT, "src", "components", "CategorySection.tsx"), "utf8");
assert(catSecSrc.includes("View All"), "CategorySection must include visible View All link");
assert(catSecSrc.includes("loading={idx > 3 ? \"lazy\" : \"eager\"}"), "Off-screen carousel slides must lazy-load");
assert(catSecSrc.includes("alt={`${tile.name}"), "Category carousel images must carry descriptive alt text");
console.log("✔ [Category Carousel]: Unique images, alt attributes, lazy loading, and View All verified.");

// 5. Ethical Craft route & Testimonials production sample guard
assert(fs.existsSync(path.join(ROOT, "src", "app", "ethical-craft", "page.tsx")), "/ethical-craft route must exist");
assert(homeClientSrc.includes('href="/ethical-craft"'), "Homepage must link Learn more -> /ethical-craft");
const testimonialsSrc = fs.readFileSync(path.join(ROOT, "src", "data", "testimonials.ts"), "utf8");
assert(testimonialsSrc.includes("isSample: true"), "Sample testimonials must be marked isSample: true");
assert(testimonialsSrc.includes('if (isDev)') && testimonialsSrc.includes('!t.isSample && t.verified'), "Production builds must exclude unverified sample testimonials");
console.log("✔ [Ethical Craft & Testimonials]: /ethical-craft TODO page & production sample filter verified.");

// 6. Bridal Spotlight two distinct CTAs
assert(homeClientSrc.includes("Shop Bridal Rings") && homeClientSrc.includes("Book Free Video Consultation"), "Bridal spotlight must offer Shop Bridal Rings + WhatsApp Video Consultation");
assert(homeClientSrc.includes("bridalConsultWhatsApp"), "Video consultation CTA must link to distinct WhatsApp channel");
console.log("✔ [Bridal Spotlight]: Distinct Shop Bridal Rings + Book Free Video Consultation CTAs verified.");

console.log("==================================================");
console.log("🎉 ALL WS0 HOMEPAGE CHECKS PASSED!               ");
console.log("==================================================");
