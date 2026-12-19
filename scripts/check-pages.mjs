import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function read(relativePath) {
  return readFileSync(join(root, relativePath), "utf8");
}

const errors = [];

function mustInclude(source, needle, message) {
  if (!source.includes(needle)) errors.push(message);
}

function mustExist(relativePath, message) {
  if (!existsSync(join(root, relativePath))) errors.push(message);
}

const css = read("css/styles.css");
const home = read("index.html");
const systems = read("systems/index.html");
const dads = read("dads/index.html");
const about = read("about/index.html");
const booking = read("systems/booking/index.html");
const checkup = read("systems/checkup/index.html");
const referral = read("systems/referral/index.html");
const coaches = read("systems/coaches/index.html");
const redirects = read("_redirects");

if (existsSync(join(root, "systems/ai-audit/index.html"))) {
  errors.push("/systems/ai-audit/index.html must be retired and removed");
}
mustInclude(
  redirects,
  "/systems/ai-audit /systems/ 301",
  "_redirects must 301-redirect /systems/ai-audit to /systems/",
);
if (checkup.includes("path-cta")) {
  errors.push("/systems/checkup/ must use .btn classes instead of .path-cta");
}
if (checkup.includes("$250 Strategy Session")) {
  errors.push("/systems/checkup/ CTA button must not put $250 in button text");
}

mustExist("index.html", "index.html must exist at the repository root");
mustExist("systems/index.html", "/systems/ must exist");
mustExist("systems/booking/index.html", "/systems/booking/ must exist");
mustExist("systems/referral/index.html", "/systems/referral/ must exist");
mustExist("systems/coaches/index.html", "/systems/coaches/ must exist");
mustExist("dads/index.html", "/dads/ must exist");
mustExist("about/index.html", "/about/ must exist");
mustExist("images/cdl-lockup-light.svg", "CDL light lockup must exist");
mustExist("images/cdl-lockup-dark.svg", "CDL dark lockup must exist");
mustExist(
  "images/estimating-prototype-sample.png",
  "Anonymized estimating prototype screenshot must exist",
);
mustExist("favicon.svg", "CDL favicon mark must exist");
mustExist("fonts/geist-latin.woff2", "Self-hosted Geist woff2 must exist");
mustExist(
  "fonts/libre-baskerville-latin-400.woff2",
  "Self-hosted Libre Baskerville 400 woff2 must exist",
);
mustExist(
  "fonts/libre-baskerville-latin-700.woff2",
  "Self-hosted Libre Baskerville 700 woff2 must exist",
);

for (const [page, label] of [
  [home, "Home"],
  [systems, "Systems"],
  [booking, "Booking"],
  [checkup, "Checkup"],
  [referral, "Referral"],
  [coaches, "Coaches"],
  [dads, "Dads"],
  [about, "About"],
]) {
  mustInclude(page, 'href="/"', `${label} nav must include Home`);
  mustInclude(page, 'href="/systems/"', `${label} nav must include /systems/`);
  mustInclude(page, 'href="/dads/"', `${label} nav must include /dads/`);
  mustInclude(page, 'href="/about/"', `${label} nav must include /about/`);
  mustInclude(page, 'class="site-nav"', `${label} must render primary nav`);
  mustInclude(page, "site-nav-link", `${label} nav links must use site-nav-link`);
  if (label !== "Home") {
    mustInclude(page, "is-active", `${label} must mark the current page`);
  }
  mustInclude(page, 'aria-current="page"', `${label} must set aria-current`);
  mustInclude(page, "Skip to content", `${label} must include a skip link`);
  mustInclude(page, 'id="main"', `${label} main must be skip-link target`);
  mustInclude(page, "site-header", `${label} must use the shared header`);
  mustInclude(page, "site-footer", `${label} must include the footer`);
  mustInclude(
    page,
    'href="/fonts/geist-latin.woff2"',
    `${label} must preload the self-hosted Geist font`,
  );
  mustInclude(
    page,
    'href="/fonts/libre-baskerville-latin-400.woff2"',
    `${label} must preload the self-hosted Libre Baskerville font`,
  );
  mustInclude(page, 'data-theme="light"', `${label} must set data-theme`);
  mustInclude(page, "theme-toggle", `${label} must include the theme toggle`);
  mustInclude(page, "site-nav-toggle", `${label} must include the mobile nav toggle`);
  mustInclude(page, 'id="primary-nav"', `${label} primary nav must be targetable by the toggle`);
  mustInclude(page, 'src="/js/nav.js"', `${label} must load the nav script`);
  mustInclude(
    page,
    'src="/images/cdl-lockup-light.svg"',
    `${label} header must use the light CDL lockup`,
  );
  mustInclude(
    page,
    'src="/images/cdl-lockup-dark.svg"',
    `${label} header must use the dark CDL lockup`,
  );
  mustInclude(
    page,
    'class="site-wordmark',
    `${label} lockup must use the shared site-wordmark class`,
  );
  mustInclude(
    page,
    'class="site-name" href="/" aria-label="Christopher D. Lynn"',
    `${label} lockup link must keep the site name as its accessible name`,
  );
}

mustInclude(home, "<title>Christopher D. Lynn · Business &amp; Household Systems</title>", "Home must set a document title");
mustInclude(
  home,
  "Build better systems. Reclaim your time.",
  "Home must set a default description",
);

mustInclude(systems, "<title>Business Systems for 5–20 Person Shops · Christopher D. Lynn</title>", "Systems must set a title");
mustInclude(systems, 'class="path-card path-systems"', "Systems must use path-systems");
mustInclude(systems, "<h2>", "Systems must include at least one content section");
mustInclude(
  systems,
  "Get quotes out faster, stop losing leads in text threads, and get your evenings back.",
  "Systems must set an outcome-led meta description",
);
mustInclude(systems, "First Workflow Pilot", "Systems must include First Workflow Pilot");
mustInclude(systems, "$2,000", "Systems must include the $2,000 Pilot price");
mustInclude(systems, "Monthly Systems Care", "Systems must include Monthly Systems Care");
mustInclude(systems, "$350", "Systems must include the $350/month Care price");
mustInclude(
  systems,
  "/images/estimating-prototype-sample.png",
  "Systems must render the anonymized estimating prototype screenshot",
);
mustInclude(
  systems,
  "handoff-diagram",
  "Systems must include the estimating handoff diagram",
);
mustInclude(
  systems,
  "Illustrative prototype using sample data",
  "Systems must label the prototype as illustrative sample data",
);
mustInclude(
  systems,
  "Cut, simplify, then automate",
  "Systems must include the Cut, simplify, then automate section",
);
mustInclude(
  systems,
  "Do you start with AI?",
  "Systems must include the Do you start with AI? FAQ",
);
mustInclude(
  systems,
  "No webinar. No big room.",
  "Systems must include the No webinar. No big room. section",
);
for (const [page, label] of [
  [systems, "Systems"],
  [booking, "Booking"],
  [checkup, "Checkup"],
  [referral, "Referral"],
  [coaches, "Coaches"],
]) {
  for (const stale of ["Quarterly Retainer", "600/quarter", "600 / quarter", "Bottleneck Map"]) {
    if (page.includes(stale)) {
      errors.push(`${label} must not contain stale offer string "${stale}"`);
    }
  }
}

mustInclude(dads, "<title>The Systems Dad · Household Systems &amp; Field Notes</title>", "Dads must set a title");
mustInclude(dads, 'class="path-card path-dads"', "Dads must use path-dads");
mustInclude(dads, "<h2>", "Dads must include at least one content section");
mustInclude(
  dads,
  "The Systems Dad (COO for Families): free household rhythms built around The 4:50 Choice, Sabbath, and 936 Saturdays",
  "Dads must set a meta description",
);
mustInclude(
  dads,
  'href="https://thesystemsdad.substack.com"',
  "Dads must link Substack for the weekly letter",
);
if (!/Everything\s+here is free/.test(dads)) {
  errors.push("Dads must lead with the free gift posture");
}
if (/\bkits?\b/i.test(dads)) {
  errors.push("Dads must not mention kits");
}
if (/buy\.stripe\.com|stan\.store/i.test(dads)) {
  errors.push("Dads must not add a checkout link next to the no-sale claim");
}

mustInclude(about, "<title>About Christopher D. Lynn · Program Manager &amp; Systems</title>", "About must set a title");
mustInclude(
  about,
  '<h1 class="sr-only">About Christopher D. Lynn</h1>',
  "About page must have an accessible h1",
);
mustInclude(about, "<h2>", "About must include at least one content section");
if (about.includes("path-card")) {
  errors.push("About must not use a path-card treatment");
}

mustInclude(css, ".site-nav", "Nav styles must live in the shared stylesheet");
mustInclude(css, ".site-wordmark", "Wordmark styles must live in the shared stylesheet");
mustInclude(css, "var(--text-secondary)", "Nav must use design tokens");
mustInclude(css, ".path-systems", "Systems path token class must exist");
mustInclude(css, ".path-dads", "Dads path token class must exist");

mustInclude(home, "path-card", "Home path cards must use the shared path-card class");
mustInclude(home, "path-systems", "Home must include the Systems path card");
mustInclude(home, "path-dads", "Home must include the Dads path card");

mustInclude(css, ".btn-primary", "Primary button styles must live in the shared stylesheet");
mustInclude(
  systems,
  'class="btn btn-primary" href="/systems/booking/"',
  "Systems Strategy Session CTAs must be primary buttons",
);
if (systems.includes("path-cta")) {
  errors.push("Systems Strategy Session CTAs must be buttons, not underlined path-cta text");
}
if (
  booking.includes('http-equiv="refresh"') ||
  booking.includes("location.replace")
) {
  errors.push("Booking page must stay on-site instead of redirecting to Google Calendar");
}
mustInclude(
  booking,
  "https://tidycal.com/christopherdlynn/strategy-session-250",
  "Booking page must embed the TidyCal Strategy Session schedule",
);
mustInclude(booking, 'class="booking-frame"', "Booking calendar must use the shared embed frame");
mustInclude(
  booking,
  "<title>Book a Strategy Session · Christopher Lynn Systems</title>",
  "Booking page must set a document title",
);
mustInclude(
  read("sitemap.xml"),
  "https://christopherdlynn.com/systems/booking/",
  "sitemap.xml must include the booking URL",
);
mustInclude(
  referral,
  "<title>Referral One-Pager · Christopher Lynn Systems</title>",
  "Referral page must set a document title",
);
mustInclude(
  referral,
  'class="path-card path-systems"',
  "Referral page must use path-systems",
);
mustInclude(
  referral,
  'href="/systems/booking/"',
  "Referral page must link to /systems/booking/",
);
mustInclude(
  read("sitemap.xml"),
  "https://christopherdlynn.com/systems/referral/",
  "sitemap.xml must include the referral URL",
);
mustInclude(
  coaches,
  "<title>Technical Back-End for Coaches · Christopher Lynn Systems</title>",
  "Coaches page must set a document title",
);
mustInclude(
  coaches,
  'class="path-card path-systems"',
  "Coaches page must use path-systems",
);
mustInclude(
  coaches,
  'href="/systems/booking/"',
  "Coaches page must link to /systems/booking/",
);
mustInclude(
  read("sitemap.xml"),
  "https://christopherdlynn.com/systems/coaches/",
  "sitemap.xml must include the coaches URL",
);
mustInclude(
  checkup,
  "<title>Systems &amp; AI Readiness Checkup · Christopher Lynn Systems</title>",
  "Checkup page must set the Systems & AI Readiness Checkup document title",
);
mustInclude(
  checkup,
  'data-bucket="ai"',
  "Checkup page must include the AI Readiness question bucket",
);
mustInclude(
  checkup,
  'type="email"',
  "Checkup page must include an email capture input",
);
mustInclude(
  checkup,
  "required",
  "Checkup page email input must be required",
);
mustInclude(
  checkup,
  "/api/checkup",
  "Checkup page must submit to /api/checkup",
);
mustInclude(
  read("sitemap.xml"),
  "https://christopherdlynn.com/systems/checkup/",
  "sitemap.xml must include the checkup URL",
);
mustInclude(
  read("worker.js"),
  "/api/checkup",
  "worker.js must handle /api/checkup",
);

if (errors.length) {
  console.error("Page checks failed:\n- " + errors.join("\n- "));
  process.exit(1);
}

console.log(
  "OK: /systems, /systems/booking, /dads, and /about pages, metadata, and nav links are in place.",
);
