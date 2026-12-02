import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const page = readFileSync(join(root, "app/page.tsx"), "utf8");
const css = readFileSync(join(root, "app/globals.css"), "utf8");
const content = readFileSync(join(root, "lib/home-content.ts"), "utf8");
const errors = [];

const portraitPath = join(
  root,
  "app/images/christopher-lynn-portrait.jpg",
);

if (!existsSync(portraitPath)) {
  errors.push("Missing provided portrait at app/images/christopher-lynn-portrait.jpg");
}

if (!page.includes("from \"next/image\"") && !page.includes("from 'next/image'")) {
  errors.push("Home page must render the portrait with next/image");
}

const imageOpens = page.match(/<Image\b/g) ?? [];
if (imageOpens.length !== 1) {
  errors.push(`Home page must contain exactly one <Image>; found ${imageOpens.length}`);
}

if ((page.match(/<img\b/g) ?? []).length > 0) {
  errors.push("Home page must not use raw <img> in addition to the portrait");
}

if (!page.includes("hero-heading") || !page.includes("homeContent.hero")) {
  errors.push("Home page must include a hero / introductory section");
}

if (!content.includes('href: "/systems"') || !page.includes("path.href")) {
  errors.push("Systems path must link to /systems");
}

if (!content.includes('href: "/dads"') || !page.includes("path.href")) {
  errors.push("Dads path must link to /dads");
}

if (!css.includes("--path-border-width: 4px")) {
  errors.push("Path distinction must use a 4px left border token");
}

if (!css.includes(".path-systems") || !css.includes("var(--accent-primary)")) {
  errors.push("Systems path must use --accent-primary for the left border");
}

if (!css.includes(".path-dads") || !css.includes("var(--accent-secondary)")) {
  errors.push("Dads path must use --accent-secondary for the left border");
}

if (!css.includes("a.path-card:hover")) {
  errors.push("Path cards must have a hover state");
}

if (!css.includes(":focus-visible")) {
  errors.push("Interactive elements must keep :focus-visible styles");
}

if (!css.includes("@media (max-width: 767px)")) {
  errors.push("Path sections must stack on viewports under 768px");
}

if (errors.length) {
  console.error("Home page checks failed:\n- " + errors.join("\n- "));
  process.exit(1);
}

console.log(
  "OK: portrait, hero, /systems and /dads paths, 4px borders, hover/focus, <768 stack.",
);
