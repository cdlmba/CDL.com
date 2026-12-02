import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const page = readFileSync(join(root, "index.html"), "utf8");
const css = readFileSync(join(root, "css/styles.css"), "utf8");
const errors = [];

const portraitPath = join(root, "images/christopher-lynn-portrait.jpg");
const wordmarkPath = join(root, "images/cdl-wordmark.png");

if (!existsSync(portraitPath)) {
  errors.push(
    "Missing provided portrait at images/christopher-lynn-portrait.jpg",
  );
}

if (!existsSync(wordmarkPath)) {
  errors.push("Missing provided wordmark at images/cdl-wordmark.png");
}

const imageOpens = page.match(/<img\b/g) ?? [];
if (imageOpens.length !== 2) {
  errors.push(
    `Home page must contain the header wordmark and the portrait; found ${imageOpens.length} <img>`,
  );
}

if (!page.includes("christopher-lynn-portrait.jpg")) {
  errors.push("Home page must render the provided portrait");
}

if (!page.includes("cdl-wordmark.png") || !page.includes('class="site-wordmark"')) {
  errors.push("Home page must render the CDL wordmark in the header");
}

if (!css.includes(".site-wordmark")) {
  errors.push("Wordmark size must be styled in the shared stylesheet");
}

if (!page.includes("hero-heading") || !page.includes("class=\"lead\"")) {
  errors.push("Home page must include a hero / introductory section");
}

if (!page.includes('href="/systems/"')) {
  errors.push("Systems path must link to /systems/");
}

if (!page.includes('href="/dads/"')) {
  errors.push("Dads path must link to /dads/");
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

if (
  !css.includes(".portrait") ||
  !css.includes("border-radius: 50%") ||
  !css.includes("object-fit: cover") ||
  !css.includes("overflow: hidden")
) {
  errors.push(
    "Portrait must sit in a circular frame (cover crop, overflow hidden, no leftover pixels)",
  );
}

if (errors.length) {
  console.error("Home page checks failed:\n- " + errors.join("\n- "));
  process.exit(1);
}

console.log(
  "OK: portrait, hero, /systems and /dads paths, 4px borders, hover/focus, <768 stack.",
);
