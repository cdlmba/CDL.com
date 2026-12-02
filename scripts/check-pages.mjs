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

mustExist("index.html", "index.html must exist at the repository root");
mustExist("systems/index.html", "/systems/ must exist");
mustExist("systems/booking/index.html", "/systems/booking/ must exist");
mustExist("dads/index.html", "/dads/ must exist");
mustExist("about/index.html", "/about/ must exist");
mustExist("images/cdl-lockup-light.svg", "CDL light lockup must exist");
mustExist("images/cdl-lockup-dark.svg", "CDL dark lockup must exist");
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
  [dads, "Dads"],
  [about, "About"],
]) {
  mustInclude(page, 'href="/"', `${label} nav must include Home`);
  mustInclude(page, 'href="/systems/"', `${label} nav must include /systems/`);
  mustInclude(page, 'href="/dads/"', `${label} nav must include /dads/`);
  mustInclude(page, 'href="/about/"', `${label} nav must include /about/`);
  mustInclude(page, 'class="site-nav"', `${label} must render primary nav`);
  mustInclude(page, "site-nav-link", `${label} nav links must use site-nav-link`);
  mustInclude(page, "is-active", `${label} must mark the current page`);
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
  mustInclude(
    page,
    'href="https://christopherlynnsystems.com/"',
    `${label} must link to christopherlynnsystems.com`,
  );
  mustInclude(
    page,
    'href="https://thesystemsdad.com/"',
    `${label} must link to thesystemsdad.com`,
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

mustInclude(home, "<title>Christopher D. Lynn</title>", "Home must set a document title");
mustInclude(
  home,
  "Build better systems. Reclaim your time.",
  "Home must set a default description",
);

mustInclude(systems, "<title>Systems · Christopher D. Lynn</title>", "Systems must set a title");
mustInclude(systems, 'class="path-card path-systems"', "Systems must use path-systems");
mustInclude(systems, "<h2>", "Systems must include at least one content section");
mustInclude(
  systems,
  "I set up the systems a small business runs on, from how customers find you to how work gets done.",
  "Systems must set a meta description",
);

mustInclude(dads, "<title>Dads · Christopher D. Lynn</title>", "Dads must set a title");
mustInclude(dads, 'class="path-card path-dads"', "Dads must use path-dads");
mustInclude(dads, "<h2>", "Dads must include at least one content section");
mustInclude(
  dads,
  "The Systems Dad: simple household kits, weekly Field Notes, and Pick Up Until You Find It",
  "Dads must set a meta description",
);
mustInclude(
  dads,
  'href="https://thesystemsdad.com/field-notes"',
  "Dads must link Field Notes to thesystemsdad.com/field-notes",
);
mustInclude(
  dads,
  'href="https://christopherlynn.substack.com/"',
  "Dads must link Substack for the weekly letter",
);
mustInclude(
  dads,
  'href="https://thesystemsdad.com/blog/2026-05-11-pick-up-until-you-find-it"',
  "Dads must link Pick Up Until You Find It",
);
mustInclude(
  dads,
  "for sale on this page",
  "Dads must keep the no-sale claim scoped to this page",
);
mustInclude(
  dads,
  "no kits, no checkout",
  "Dads must name what is not sold on this page",
);
mustInclude(
  dads,
  "This page does not",
  "Dads must say the book is not sold on this page",
);
if (/buy\.stripe\.com|stan\.store/i.test(dads)) {
  errors.push("Dads must not add a checkout link next to the no-sale claim");
}

mustInclude(about, "<title>About · Christopher D. Lynn</title>", "About must set a title");
mustInclude(about, "<h1>About</h1>", "About page must have a title");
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
  "calendar.google.com/calendar/appointments",
  "Booking page must embed the Google Calendar appointment schedule",
);
mustInclude(booking, "gv=true", "Booking embed must use the Google Calendar inline widget");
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

if (errors.length) {
  console.error("Page checks failed:\n- " + errors.join("\n- "));
  process.exit(1);
}

console.log(
  "OK: /systems, /systems/booking, /dads, and /about pages, metadata, and nav links are in place.",
);
