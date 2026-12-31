import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DIRECTORY_PAGES, redirectIfNeeded } from "./canonical-host.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");
const errors = [];

const page = read("tools/index.html");
const home = read("index.html");
const systems = read("systems/index.html");
const sitemap = read("sitemap.xml");
const llms = read("llms.txt");

const cssVersion = (home.match(/\/css\/styles\.css\?v=[\w-]+/) || [])[0];
if (!cssVersion || !page.includes(cssVersion)) {
  errors.push(`tools/index.html must match home CSS version (${cssVersion})`);
}

if (!page.includes('<link rel="canonical" href="https://christopherdlynn.com/tools/" />')) {
  errors.push("tools/index.html must include a self-referencing canonical URL");
}
if (/noindex/i.test(page)) {
  errors.push("tools/index.html must be indexable (no noindex tag)");
}
if (/\bplaceholder\b/i.test(page)) {
  errors.push('tools/index.html must not contain the literal word "placeholder"');
}
if (page.includes("\u2014") || /&mdash;/i.test(page)) {
  errors.push("tools/index.html must not contain em-dashes");
}
if (!page.includes("Digital Tools &amp; Templates")) {
  errors.push("tools/index.html must include Digital Tools & Templates heading");
}
if (!page.includes("13-Week Q1 Income &amp; Scenario Tracker")) {
  errors.push("tools/index.html must include 13-Week Q1 Income & Scenario Tracker card");
}
if (!page.includes("https://buy.stripe.com/aFa3cvgbsa6qdOi3SgdnW0n")) {
  errors.push("tools/index.html must link to the live $19 Stripe Payment Link");
}
if (!page.includes('class="path-grid') || !page.includes("path-dads")) {
  errors.push("tools/index.html must render both template cards in a path-grid with path-dads");
}
if (!page.includes("The Systems Dad - Ideal Week Template")) {
  errors.push("tools/index.html must include The Systems Dad - Ideal Week Template card");
}
if (!page.includes("https://buy.stripe.com/6oU6oH3oGa6q6lQ1K8dnW0o")) {
  errors.push("tools/index.html must link to the live Ideal Week Template Stripe Payment Link");
}
if (!page.includes("Get the Template - $12")) {
  errors.push("tools/index.html must show $12 on the Ideal Week Template CTA button");
}
if (!page.includes("The 4:50 Firebreak Protocol")) {
  errors.push("tools/index.html must include The 4:50 Firebreak Protocol card");
}
if (!page.includes("https://buy.stripe.com/eVqcN55wO92mh0udsQdnW0h")) {
  errors.push("tools/index.html must link to the live 4:50 Firebreak Protocol Stripe Payment Link");
}
if (!page.includes("Get the Protocol - $27")) {
  errors.push("tools/index.html must show $27 on The 4:50 Firebreak Protocol CTA button");
}
if (!page.includes("Eliminate Before Automating - Audit Worksheet")) {
  errors.push("tools/index.html must include Eliminate Before Automating - Audit Worksheet card");
}
if (!page.includes("https://buy.stripe.com/3cIbJ12kC92m5hM88wdnW0p")) {
  errors.push("tools/index.html must link to the live Audit Worksheet Stripe Payment Link");
}
if (!page.includes("Get the Worksheet - $19")) {
  errors.push("tools/index.html must show $19 on the Audit Worksheet CTA button");
}
if (!page.includes("936 Saturdays - Q1 Family Rhythm Planner")) {
  errors.push("tools/index.html must include 936 Saturdays - Q1 Family Rhythm Planner card");
}
if (!page.includes("https://buy.stripe.com/8x28wP2kCbau11w74sdnW0q")) {
  errors.push("tools/index.html must link to the live 936 Saturdays Planner Stripe Payment Link");
}
if (!page.includes("Get the Planner - $12")) {
  errors.push("tools/index.html must show $12 on the 936 Saturdays Planner CTA button");
}
if (!page.includes("The Social Strategy Diagnostic")) {
  errors.push("tools/index.html must include The Social Strategy Diagnostic card");
}
if (!page.includes("https://buy.stripe.com/6oUaEXgbsguO25A9cAdnW0r")) {
  errors.push("tools/index.html must link to the live Social Strategy Diagnostic Stripe Payment Link");
}
if (!page.includes("Get the Diagnostic - $19")) {
  errors.push("tools/index.html must show $19 on The Social Strategy Diagnostic CTA button");
}
for (const marker of [
  'class="flip-card',
  "flip-card-front",
  "flip-card-back",
  "flip-toggle",
  "is-flipped",
  'id="product-details-heading"',
  'class="tools-breakdown"',
]) {
  if (!page.includes(marker)) {
    errors.push(`tools/index.html must include marker: ${marker}`);
  }
}

const stripeUrls = [
  "https://buy.stripe.com/aFa3cvgbsa6qdOi3SgdnW0n",
  "https://buy.stripe.com/6oU6oH3oGa6q6lQ1K8dnW0o",
  "https://buy.stripe.com/eVqcN55wO92mh0udsQdnW0h",
  "https://buy.stripe.com/3cIbJ12kC92m5hM88wdnW0p",
  "https://buy.stripe.com/8x28wP2kCbau11w74sdnW0q",
  "https://buy.stripe.com/6oUaEXgbsguO25A9cAdnW0r",
];

for (const url of stripeUrls) {
  const count = page.split(url).length - 1;
  if (count < 3) {
    errors.push(`tools/index.html must include ${url} at least 3 times (found ${count})`);
  }
}

// AEO: JSON catalog, structured data @graph, FAQ, and agent discovery files
const catalog = JSON.parse(read("tools/catalog.json"));
if (!Array.isArray(catalog.products) || catalog.products.length !== 6) {
  errors.push("tools/catalog.json must list exactly 6 products");
} else {
  for (const url of stripeUrls) {
    if (!catalog.products.some((p) => p.checkout_url === url)) {
      errors.push(`tools/catalog.json is missing checkout_url ${url}`);
    }
  }
}

if (!page.includes('<link rel="alternate" type="application/json" href="/tools/catalog.json"')) {
  errors.push("tools/index.html must advertise /tools/catalog.json via link rel=alternate");
}
if (!page.includes('aria-label="Buy ')) {
  errors.push('tools/index.html must include descriptive aria-label="Buy ..." on checkout links');
}
for (const anchor of [
  'id="tools-faq-heading"',
  'id="q1-tracker"',
  'id="ideal-week"',
  'id="firebreak-protocol"',
  'id="audit-worksheet"',
  'id="936-saturdays"',
  'id="social-diagnostic"',
]) {
  if (!page.includes(anchor)) {
    errors.push(`tools/index.html must include anchor ${anchor}`);
  }
}

const ldMatch = page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
if (!ldMatch) {
  errors.push("tools/index.html must contain a JSON-LD script block");
} else {
  const ld = JSON.parse(ldMatch[1]);
  const graph = ld["@graph"] || [];
  const collection = graph.find((n) => n["@type"] === "CollectionPage");
  const faq = graph.find((n) => n["@type"] === "FAQPage");
  if (!collection || collection.mainEntity?.numberOfItems !== 6) {
    errors.push("tools/index.html JSON-LD must include CollectionPage with ItemList numberOfItems === 6");
  } else {
    for (const entry of collection.mainEntity.itemListElement || []) {
      const offer = entry.item?.offers;
      if (!offer?.checkoutPageURLTemplate || offer?.potentialAction?.["@type"] !== "BuyAction") {
        errors.push(`tools/index.html JSON-LD offer for ${entry.item?.name} must include checkoutPageURLTemplate and BuyAction`);
      }
    }
  }
  if (!faq || !Array.isArray(faq.mainEntity) || faq.mainEntity.length !== 4) {
    errors.push("tools/index.html JSON-LD must include FAQPage with 4 questions");
  }
  const breadcrumb = graph.find((n) => n["@type"] === "BreadcrumbList");
  if (!breadcrumb || !Array.isArray(breadcrumb.itemListElement) || breadcrumb.itemListElement.length !== 2) {
    errors.push("tools/index.html JSON-LD must include BreadcrumbList with 2 ListItem entries");
  }
}

if (!page.includes("Executives &amp; Founders")) {
  errors.push("tools/index.html title must target Executives & Founders");
}
if (!read("about/index.html").includes('href="/tools/"')) {
  errors.push("about/index.html must link to /tools/");
}
if (!read("writing/index.html").includes('href="/tools/"')) {
  errors.push("writing/index.html must link to /tools/");
}

const llmsFull = read("llms-full.txt");
const forAi = read("for-ai/index.html");
const worker = read("worker.js");
for (const [label, source] of [
  ["llms.txt", llms],
  ["llms-full.txt", llmsFull],
  ["for-ai/index.html", forAi],
]) {
  if (!source.includes("/tools/catalog.json")) {
    errors.push(`${label} must reference /tools/catalog.json`);
  }
}
for (const url of stripeUrls) {
  if (!llms.includes(url)) errors.push(`llms.txt must include ${url}`);
  if (!llmsFull.includes(url)) errors.push(`llms-full.txt must include ${url}`);
}
if (!worker.includes("Access-Control-Allow-Origin")) {
  errors.push("worker.js must set Access-Control-Allow-Origin on /tools/catalog.json");
}

if (!sitemap.includes("https://christopherdlynn.com/tools/")) {
  errors.push("sitemap.xml must list https://christopherdlynn.com/tools/");
}
if (!llms.includes("https://christopherdlynn.com/tools/")) {
  errors.push("llms.txt must list https://christopherdlynn.com/tools/");
}
if (!DIRECTORY_PAGES.includes("/tools/")) {
  errors.push("DIRECTORY_PAGES must include /tools/");
}
if (!systems.includes('href="/tools/"')) {
  errors.push("systems/index.html must link to /tools/");
}

const redir = redirectIfNeeded(new Request("https://christopherdlynn.com/tools"));
if (!redir || redir.status !== 301 || redir.headers.get("Location") !== "https://christopherdlynn.com/tools/") {
  errors.push("https://christopherdlynn.com/tools must 301-redirect to https://christopherdlynn.com/tools/");
}

if (errors.length) {
  console.error("Tools checks failed:\n- " + errors.join("\n- "));
  process.exit(1);
}

console.log("OK: /tools page, live Stripe link, /systems link, sitemap, llms.txt, and canonical redirect are in place.");
