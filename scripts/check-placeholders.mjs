import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];

const pages = [
  "index.html",
  "systems/index.html",
  "systems/booking/index.html",
  "systems/checkup/index.html",
  "systems/referral/index.html",
  "systems/coaches/index.html",
  "systems/map-the-handoff/index.html",
  "dads/index.html",
  "about/index.html",
  "404.html",
];

const forbiddenPatterns = [
  { re: /data-placeholder\s*=/i, label: "data-placeholder attribute" },
  { re: /data-content-key\s*=/i, label: "data-content-key attribute" },
  { re: /<!--\s*content:/i, label: "placeholder content HTML comment" },
  { re: /\[NEEDED FROM AUTHOR/i, label: "[NEEDED FROM AUTHOR] marker" },
  { re: /\[INSERT EXAMPLE/i, label: "[INSERT EXAMPLE] marker" },
  { re: /\[TODO\b/i, label: "[TODO] marker" },
  { re: /\bplaceholder\b/i, label: 'literal word "placeholder"' },
];

for (const file of pages) {
  const html = readFileSync(join(root, file), "utf8");
  for (const { re, label } of forbiddenPatterns) {
    if (re.test(html)) {
      errors.push(`${file} still contains ${label}`);
    }
  }
}

if (errors.length) {
  console.error("Placeholder checks failed:\n- " + errors.join("\n- "));
  process.exit(1);
}

console.log(
  "OK: zero published placeholder text, author TODOs, or source markers across all HTML pages.",
);
