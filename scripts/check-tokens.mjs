import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const css = readFileSync(join(root, "css/styles.css"), "utf8");
const home = readFileSync(join(root, "index.html"), "utf8");
const themeJs = readFileSync(join(root, "js/theme.js"), "utf8");
const navJs = readFileSync(join(root, "js/nav.js"), "utf8");

const requiredTokens = [
  "--background",
  "--surface",
  "--surface-elevated",
  "--text-primary",
  "--text-secondary",
  "--text-muted",
  "--border",
  "--border-focus",
  "--accent-primary",
  "--accent-secondary",
  "--on-accent",
];

function extractBlock(source, startMarker) {
  const start = source.indexOf(startMarker);
  if (start === -1) {
    throw new Error(`Missing CSS block: ${startMarker}`);
  }
  const open = source.indexOf("{", start);
  let depth = 0;
  for (let i = open; i < source.length; i += 1) {
    if (source[i] === "{") depth += 1;
    if (source[i] === "}") depth -= 1;
    if (depth === 0) {
      return source.slice(open, i + 1);
    }
  }
  throw new Error(`Unclosed CSS block: ${startMarker}`);
}

function tokensIn(block) {
  return new Set(
    [...block.matchAll(/--[a-z0-9-]+(?=\s*:)/g)].map((match) => match[0]),
  );
}

const light = tokensIn(extractBlock(css, '[data-theme="light"]'));
const dark = tokensIn(extractBlock(css, '[data-theme="dark"]'));
const errors = [];

for (const token of requiredTokens) {
  if (!light.has(token)) errors.push(`Light theme missing ${token}`);
  if (!dark.has(token)) errors.push(`Dark theme missing ${token}`);
}

if (!css.includes(":focus-visible")) {
  errors.push("Missing :focus-visible rule");
}

const focusBlock = extractBlock(css, ":focus-visible");
if (!focusBlock.includes("var(--border-focus)")) {
  errors.push(":focus-visible must use var(--border-focus)");
}

if (!css.includes("h1,") || !css.includes("var(--font-heading)")) {
  errors.push("Heading elements must use var(--font-heading)");
}

if (!/body\s*\{[^}]*var\(--font-body\)/s.test(css)) {
  errors.push("body must use var(--font-body)");
}

if (!css.includes("--content-max: 45rem")) {
  errors.push("Primary text width must be 45rem (720px)");
}

if (!css.includes("--section-gap: 5rem")) {
  errors.push("Desktop section gap must be at least 5rem (80px)");
}

if (
  !css.includes("--font-heading") ||
  !css.includes('font-family: "Libre Baskerville"') ||
  !home.includes("/fonts/libre-baskerville-latin-400.woff2")
) {
  errors.push("Libre Baskerville must be self-hosted for headings");
}

if (
  !css.includes("--font-body") ||
  !css.includes('font-family: "Geist"') ||
  !home.includes("/fonts/geist-latin.woff2")
) {
  errors.push("Geist must be self-hosted for body text");
}

if (!home.includes('data-theme="light"')) {
  errors.push("Root document must set data-theme");
}

if (!home.includes("<footer") || !home.includes("site-footer")) {
  errors.push("Pages must render a footer");
}

if (!home.includes("Skip to content") || !css.includes(".skip-link")) {
  errors.push("Skip link must be present and styled");
}

if (!home.includes("site-nav") || !home.includes("/systems/")) {
  errors.push("Header nav must include the primary paths");
}

if (!home.includes("Christopher D. Lynn")) {
  errors.push("Header must include the site name");
}

if (
  !home.includes("cdl-lockup-light.svg") ||
  !home.includes("cdl-lockup-dark.svg") ||
  !home.includes('class="site-wordmark')
) {
  errors.push("Header must use the CDL lockup SVGs");
}

if (!home.includes("theme-toggle") || !home.includes("site-header")) {
  errors.push("Dark mode toggle must live in the header");
}

if (!home.includes('aria-current="page"')) {
  errors.push("Active page state must set aria-current");
}

if (!css.includes(".site-nav-link.is-active") || !home.includes("is-active")) {
  errors.push("Active nav links need a subtle style");
}

const navLinkBlock = extractBlock(css, ".site-nav-link");
if (
  !navLinkBlock.includes("min-height: 44px") ||
  !navLinkBlock.includes("min-width: 44px") ||
  !navLinkBlock.includes("padding-inline")
) {
  errors.push(
    "Nav links must pad to a 44×44px minimum tap target without relying on label width",
  );
}

const activeNavBlock = extractBlock(css, ".site-nav-link.is-active");
if (
  !activeNavBlock.includes("underline") ||
  !activeNavBlock.includes("var(--text-primary)")
) {
  errors.push("Active nav links must keep the underline treatment, not a new color");
}

const toggleBlock = extractBlock(css, ".theme-toggle");
if (
  !toggleBlock.includes("align-items: center") ||
  !toggleBlock.includes("display: inline-grid")
) {
  errors.push("Theme toggle label must be vertically centered in the control");
}

if (!home.includes("site-nav-toggle") || !home.includes('aria-controls="primary-nav"')) {
  errors.push("Mobile nav must collapse behind a labeled toggle button");
}

if (!css.includes("max-width: 799px") || !css.includes("min-width: 800px")) {
  errors.push("Hamburger must apply at ≤799px and desktop inline nav at ≥800px");
}

const navToggleBlock = extractBlock(css, ".site-nav-toggle");
if (
  !navToggleBlock.includes("min-height: 44px") ||
  !navToggleBlock.includes("min-width: 44px")
) {
  errors.push("Menu toggle must keep a stable 44×44px tap target");
}

if (!css.includes('"name toggle menu"') || !css.includes('"nav nav nav"')) {
  errors.push(
    "Open mobile nav must expand in-flow under the lockup instead of overlaying it",
  );
}

if (!navJs.includes("Escape") || !navJs.includes("aria-expanded")) {
  errors.push("Mobile nav must announce open state and close on Escape");
}

if (!navJs.includes("navToggle.focus()")) {
  errors.push("Escape must return focus to the menu button");
}

if (/\bconst toggle\b/.test(navJs) || /\blet toggle\b/.test(navJs)) {
  errors.push("nav.js must not reuse the top-level toggle binding from theme.js");
}

if (!themeJs.includes("localStorage.setItem(THEME_STORAGE_KEY")) {
  errors.push("Theme toggle must persist to localStorage");
}

if (!home.includes("cdl-theme") || !home.includes("data-theme")) {
  errors.push("Theme init must set data-theme from storage");
}

if (!css.includes('html[data-theme="dark"] body')) {
  errors.push("Body theme rules must outrank the default 404 stylesheet");
}

if (errors.length) {
  console.error("Token / layout checks failed:\n- " + errors.join("\n- "));
  process.exit(1);
}

console.log(
  `OK: ${requiredTokens.length} tokens in light and dark, fonts wired, focus uses --border-focus, header/footer/theme persist.`,
);
