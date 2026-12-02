import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];

function read(relativePath) {
  return readFileSync(join(root, relativePath), "utf8");
}

function stripTags(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function innerTextForKey(html, key) {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const open = html.match(
    new RegExp(`<([a-z0-9]+)([^>]*\\bdata-content-key="${escaped}"[^>]*)>`, "i"),
  );
  if (!open) return null;

  const tag = open[1].toLowerCase();
  const start = (open.index ?? html.indexOf(open[0])) + open[0].length;
  const attrs = `${open[0]} ${open[2]}`;
  if (!/data-placeholder\s*=\s*"true"/i.test(attrs)) {
    errors.push(`${key} must also set data-placeholder="true"`);
  }

  if (["p", "span", "h1", "h2", "h3"].includes(tag)) {
    const close = html.indexOf(`</${tag}>`, start);
    if (close === -1) return null;
    return stripTags(html.slice(start, close));
  }

  let depth = 1;
  const re = new RegExp(`<${tag}\\b|</${tag}>`, "gi");
  re.lastIndex = start;
  let match = re.exec(html);
  while (match) {
    if (match[0].toLowerCase().startsWith("</")) {
      depth -= 1;
      if (depth === 0) return stripTags(html.slice(start, match.index));
    } else {
      depth += 1;
    }
    match = re.exec(html);
  }
  return null;
}

const required = [
  { file: "index.html", key: "home.hero", min: 280, label: "Home hero" },
  { file: "index.html", key: "home.systems", min: 140, label: "Home Systems path" },
  { file: "index.html", key: "home.dads", min: 140, label: "Home Dads path" },
  { file: "systems/index.html", key: "systems.lead", min: 220, label: "Systems lead" },
  { file: "systems/index.html", key: "systems.holds", min: 280, label: "Systems body" },
  { file: "systems/index.html", key: "systems.notes", min: 220, label: "Systems notes" },
  { file: "dads/index.html", key: "dads.lead", min: 220, label: "Dads lead" },
  { file: "dads/index.html", key: "dads.holds", min: 280, label: "Dads body" },
  { file: "dads/index.html", key: "dads.presence", min: 220, label: "Dads presence" },
  { file: "about/index.html", key: "about.lead", min: 220, label: "About lead" },
  { file: "about/index.html", key: "about.paths", min: 280, label: "About paths" },
  { file: "about/index.html", key: "about.site", min: 220, label: "About site" },
];

const files = new Map();
for (const item of required) {
  if (!files.has(item.file)) files.set(item.file, read(item.file));
}

for (const item of required) {
  const html = files.get(item.file);
  const text = innerTextForKey(html, item.key);
  if (!text) {
    errors.push(`${item.label} (${item.key}) is missing`);
    continue;
  }
  if (text.length < item.min) {
    errors.push(
      `${item.label} (${item.key}) is ${text.length} chars; need at least ${item.min} for realistic length`,
    );
  }
  if (/\bplaceholder\b/i.test(text)) {
    errors.push(
      `${item.label} (${item.key}) still contains the word "placeholder"`,
    );
  }
}

for (const [file, html] of files) {
  const keys = [...html.matchAll(/data-content-key="([^"]+)"/g)].map((m) => m[1]);
  const expected = required.filter((item) => item.file === file).map((item) => item.key);
  for (const key of keys) {
    if (!expected.includes(key)) {
      errors.push(`${file} has unexpected content key ${key}`);
    }
  }
}

if (errors.length) {
  console.error("Placeholder checks failed:\n- " + errors.join("\n- "));
  process.exit(1);
}

console.log(
  "OK: every major section has keyed placeholder copy of realistic length.",
);
