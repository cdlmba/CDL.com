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
if (/"telephone"\s*:/.test(systems) && !systems.includes('href="tel:')) {
  errors.push(
    "/systems/ JSON-LD must not declare a telephone without a visible tel: link (CLS is appointment-only)",
  );
}
mustInclude(
  systems,
  '"sameAs": [',
  "/systems/ ProfessionalService JSON-LD must include a sameAs array",
);
for (const profileUrl of [
  "https://www.google.com/maps?cid=5946536188138636051",
  "https://www.linkedin.com/company/christopher-lynn-systems-llc",
  "https://www.bbb.org/us/mo/springfield/profile/artificial-intelligence/christopher-lynn-systems-llc-0734-1000055682",
  "https://www.alignable.com/springfield-mo/christopher-lynn-systems-llc",
]) {
  mustInclude(
    systems,
    profileUrl,
    `/systems/ JSON-LD sameAs must include ${profileUrl}`,
  );
}
mustInclude(
  systems,
  '"openingHoursSpecification": [',
  "/systems/ ProfessionalService JSON-LD must include openingHoursSpecification",
);
mustInclude(
  systems,
  '"opens": "17:00"',
  "/systems/ JSON-LD weekday hours must open at 17:00",
);
mustInclude(
  systems,
  '"closes": "21:30"',
  "/systems/ JSON-LD weekday hours must close at 21:30",
);
mustInclude(
  systems,
  '"dayOfWeek": "Saturday"',
  "/systems/ JSON-LD must include Saturday hours",
);
mustInclude(
  systems,
  '"opens": "09:00"',
  "/systems/ JSON-LD Saturday hours must open at 09:00",
);
mustInclude(
  systems,
  '"closes": "17:00"',
  "/systems/ JSON-LD Saturday hours must close at 17:00",
);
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

mustInclude(systems, "<title>AI Consultant in Springfield, MO | Christopher Lynn Systems</title>", "Systems must set a local-search title");
mustInclude(systems, "<h1>Get quotes out faster. Get your evenings back.</h1>", "Systems must keep its outcome-led headline");
mustInclude(systems, 'class="path-card path-systems"', "Systems must use path-systems");
mustInclude(systems, "<h2", "Systems must include at least one content section");
mustInclude(
  systems,
  "Practical AI consulting for 5-20 person service and trade shops in Springfield and Southwest Missouri. Fix handoffs first, then add AI to the tools your team already uses.",
  "Systems must set a local-search meta description",
);
mustInclude(
  systems,
  "we fix one thing before we hang up",
  "Systems must include 'we fix one thing before we hang up'",
);
mustInclude(
  systems,
  "from $6,000",
  "Systems must standardize Systems Install pricing to 'from $6,000'",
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
  "Sample prototype with no client names or testimonials and no claim of live deployment.",
  "Systems must label the prototype as illustrative sample data",
);
mustInclude(
  systems,
  "Cut it. Simplify it. Then automate it.",
  "Systems must include the Cut, simplify, then automate section",
);
mustInclude(
  systems,
  "Do you go AI first?",
  "Systems must include the Do you start with AI? FAQ",
);
mustInclude(
  systems,
  "One-on-one, with clear prices",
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

mustInclude(dads, "<title>The Systems Dad · Work Mode; Home Mode</title>", "Dads must set a title");
mustInclude(dads, 'class="path-card path-dads"', "Dads must use path-dads");
mustInclude(dads, "<h2>", "Dads must include at least one content section");
mustInclude(
  dads,
  "The Systems Dad: practical household rhythms built around The 4:50 Choice, Sabbath, and 936 Saturdays, plus the weekly Work Mode; Home Mode newsletter.",
  "Dads must set a meta description",
);
mustInclude(dads, "Three shifts", "Dads must include Three shifts");
mustInclude(dads, "What my week looks like", "Dads must include What my week looks like");
mustInclude(
  dads,
  'href="https://thesystemsdad.substack.com"',
  "Dads must link Substack for the weekly newsletter",
);
if (/\bkits?\b/i.test(dads)) {
  errors.push("Dads must not mention kits");
}
if (/buy\.stripe\.com|stan\.store/i.test(dads)) {
  errors.push("Dads must not add a checkout link next to the newsletter");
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
mustInclude(
  systems,
  'class="btn btn-secondary" href="/systems/referral/"',
  "Systems must include a button linking to /systems/referral/",
);
mustInclude(
  systems,
  'class="btn btn-secondary" href="/systems/coaches/"',
  "Systems must include a button linking to /systems/coaches/",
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
  referral,
  "Know an owner with 5-20 people who's buried in the work? Send them my way.",
  "Referral page must include the one-line ask",
);
mustInclude(
  coaches,
  "<title>White-Label AI Back-End for Coaches · Springfield, MO</title>",
  "Coaches page must set a white-label title",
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
  "<title>Systems and AI Readiness Checkup · Christopher Lynn Systems</title>",
  "Checkup page must set the Systems and AI Readiness Checkup document title",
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
  "handleCheckupLead",
  "worker.js must handle /api/checkup",
);

const handoffPage = read("systems/map-the-handoff/index.html");
mustInclude(
  handoffPage,
  "Cut it. Simplify it. Then automate it.",
  "Guide must demonstrate Cut, simplify, then automate",
);
mustInclude(
  handoffPage,
  "Lead tech confirms the next house before 7:30 AM",
  "Guide must show a service-route example",
);
mustInclude(
  handoffPage,
  "approval by Thursday",
  "Guide must show a local contractor example",
);
mustInclude(
  handoffPage,
  "Those photos are already on a crew phone",
  "Guide must keep the trade-shop example inside Cut",
);
mustInclude(
  handoffPage,
  'href="/systems/checkup/"',
  "Guide must link to the Checkup",
);
mustInclude(
  handoffPage,
  'class="btn btn-primary" href="/systems/booking/"',
  "Guide booking CTA must stay the primary button",
);
mustInclude(
  handoffPage,
  "Print or save as PDF",
  "Guide must keep print/save",
);
mustInclude(
  handoffPage,
  "Illustrative prototype using sample data",
  "Guide must keep the prototype disclaimer",
);
mustInclude(
  handoffPage,
  "the shop below is a sample walkthrough",
  "Guide must keep the sample-shop disclaimer",
);
const sessionClose = handoffPage.slice(handoffPage.indexOf('id="session-heading"'));
const sessionBook = sessionClose.indexOf('href="/systems/booking/"');
const sessionCheckup = sessionClose.indexOf('href="/systems/checkup/"');
if (sessionBook === -1 || sessionCheckup === -1 || sessionBook > sessionCheckup) {
  errors.push("Guide must place the booking button before the Checkup link");
}
const checkupAnchor = sessionClose.slice(
  sessionClose.lastIndexOf("<a", sessionCheckup),
  sessionCheckup,
);
if (checkupAnchor.includes("btn")) {
  errors.push("Guide Checkup link must stay secondary to the booking button");
}
if (/type="email"/.test(handoffPage)) {
  errors.push("Guide must stay ungated");
}

for (const [page, label] of [
  [home, "Home"],
  [about, "About"],
  [systems, "Systems"],
  [booking, "Booking"],
  [checkup, "Checkup"],
  [referral, "Referral"],
  [coaches, "Coaches"],
  [handoffPage, "Guide"],
]) {
  for (const stale of [
    "15-50",
    "15–50",
    "15 to 50",
    "5–50",
    "project-driven",
    "fintech",
    "operating partner",
    "private equity",
  ]) {
    if (page.includes(stale)) {
      errors.push(`${label} must not contain stale audience string "${stale}"`);
    }
  }
}
for (const [page, label] of [
  [home, "Home"],
  [about, "About"],
  [booking, "Booking"],
  [checkup, "Checkup"],
  [handoffPage, "Guide"],
]) {
  for (const stale of ["white-label", "White-Label"]) {
    if (page.includes(stale)) {
      errors.push(`${label} must not contain "${stale}"`);
    }
  }
}
for (const stale of ["Solo coach back-end", "Start with your own back-end"]) {
  if (coaches.includes(stale)) {
    errors.push(`Coaches page must stay client-first and not contain "${stale}"`);
  }
}

if (errors.length) {
  console.error("Page checks failed:\n- " + errors.join("\n- "));
  process.exit(1);
}

console.log(
  "OK: /systems, /systems/booking, /dads, and /about pages, metadata, and nav links are in place.",
);
