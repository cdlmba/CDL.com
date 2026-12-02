import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];

const gone = [
  "next.config.ts",
  "tsconfig.json",
  "eslint.config.mjs",
  "app/layout.tsx",
  "app/page.tsx",
  "app/not-found.tsx",
  "app/components/SiteNav.tsx",
  "app/components/SiteShell.tsx",
  "package-lock.json",
  "site/index.html",
];

for (const relativePath of gone) {
  if (existsSync(join(root, relativePath))) {
    errors.push(`${relativePath} should be removed from the static site`);
  }
}

if (!existsSync(join(root, "index.html"))) {
  errors.push("index.html must exist at the repository root for GitHub Pages");
}

if (!existsSync(join(root, "wrangler.jsonc"))) {
  errors.push("wrangler.jsonc must exist so Cloudflare Workers Builds can deploy");
} else {
  const wrangler = readFileSync(join(root, "wrangler.jsonc"), "utf8");
  if (!wrangler.includes('"name": "cdl-com"')) {
    errors.push("wrangler.jsonc must target the cdl-com Worker");
  }
  if (!wrangler.includes('"directory": "."')) {
    errors.push("wrangler.jsonc must serve static assets from the repository root");
  }
}

if (!existsSync(join(root, ".assetsignore"))) {
  errors.push(".assetsignore must exist so Workers does not upload the repo as assets");
} else {
  const assetsIgnore = readFileSync(join(root, ".assetsignore"), "utf8");
  if (!assetsIgnore.includes("node_modules")) {
    errors.push(
      ".assetsignore must exclude node_modules so workerd is not uploaded as a Worker asset",
    );
  }
}

if (!existsSync(join(root, "site/wrangler.jsonc"))) {
  errors.push(
    "site/wrangler.jsonc must exist for Workers Builds whose root directory is site/",
  );
}

const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const deps = { ...pkg.dependencies, ...pkg.devDependencies };
for (const name of ["next", "react", "react-dom"]) {
  if (deps[name]) errors.push(`package.json must not depend on ${name}`);
}

const readme = readFileSync(join(root, "README.md"), "utf8");
if (!readme.includes("tailscale serve") || !readme.includes("tailscale funnel")) {
  errors.push("README must document Tailscale Serve and Funnel");
}
if (!readme.includes("python3 -m http.server")) {
  errors.push("README must document the local static server");
}
if (readme.toLowerCase().includes("next.js")) {
  errors.push("README should not present this as a Next.js app");
}

if (errors.length) {
  console.error("Stack checks failed:\n- " + errors.join("\n- "));
  process.exit(1);
}

console.log("OK: static HTML/CSS stack, no Next.js, Tailscale deploy docs present.");
