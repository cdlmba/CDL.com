import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const css = readFileSync(join(root, "app/globals.css"), "utf8");
const layout = readFileSync(join(root, "app/layout.tsx"), "utf8");
const shell = readFileSync(join(root, "app/components/SiteShell.tsx"), "utf8");
const header = readFileSync(
  join(root, "app/components/SiteHeader.tsx"),
  "utf8",
);
const themeToggle = readFileSync(
  join(root, "app/components/ThemeToggle.tsx"),
  "utf8",
);
const theme = readFileSync(join(root, "lib/theme.ts"), "utf8");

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

if (!layout.includes("Libre_Baskerville")) {
  errors.push("layout.tsx must load Libre Baskerville");
}

if (!layout.includes("Geist(")) {
  errors.push("layout.tsx must load Geist");
}

if (!layout.includes('data-theme="light"')) {
  errors.push('Root layout must set data-theme');
}

if (!shell.includes("<footer") || !shell.includes("site-footer")) {
  errors.push("SiteShell must render a footer");
}

if (!shell.includes("Skip to content") || !css.includes(".skip-link")) {
  errors.push("Skip link must be present and styled");
}

if (!header.includes('"/systems"') || !header.includes('"/dads"')) {
  errors.push("Header must link to Systems and Dads");
}

if (!header.includes("Christopher D. Lynn")) {
  errors.push("Header must include the site name");
}

if (!header.includes("ThemeToggle")) {
  errors.push("Dark mode toggle must live in the header");
}

if (!header.includes('aria-current={active ? "page" : undefined}')) {
  errors.push("Active page state must set aria-current");
}

if (!css.includes(".site-nav-link.is-active")) {
  errors.push("Active nav links need a subtle style");
}

if (!css.includes("grid-template-areas") || !css.includes('"nav nav"')) {
  errors.push("Mobile nav must wrap in-flow instead of overlaying content");
}

if (!themeToggle.includes("localStorage.setItem(THEME_STORAGE_KEY")) {
  errors.push("Theme toggle must persist to localStorage");
}

if (!theme.includes("THEME_STORAGE_KEY") || !theme.includes("data-theme")) {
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
