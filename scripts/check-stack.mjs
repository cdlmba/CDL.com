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
  if (!wrangler.includes('"previews"')) {
    errors.push("wrangler.jsonc must include a previews block for Workers Builds PR checks");
  }
  if (!wrangler.includes('"main": "worker.js"')) {
    errors.push("wrangler.jsonc must run worker.js for www and HTTPS redirects");
  }
  if (!wrangler.includes('"binding": "ASSETS"')) {
    errors.push("wrangler.jsonc must bind static assets as ASSETS");
  }
  if (!wrangler.includes('"run_worker_first": true')) {
    errors.push("wrangler.jsonc must run the Worker first so www can redirect");
  }
  if (!wrangler.includes('"pattern": "christopherdlynn.com"')) {
    errors.push("wrangler.jsonc must keep the apex custom domain");
  }
  if (!wrangler.includes('"pattern": "www.christopherdlynn.com"')) {
    errors.push("wrangler.jsonc must attach www.christopherdlynn.com as a custom domain");
  }
  if (!wrangler.includes('"custom_domain": true')) {
    errors.push("wrangler.jsonc custom domains must be marked custom_domain");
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
  if (!assetsIgnore.includes("worker.js")) {
    errors.push(".assetsignore must exclude worker.js so it is not served as a public asset");
  }
}

if (!existsSync(join(root, "worker.js"))) {
  errors.push("worker.js must exist to redirect www and HTTP to the apex HTTPS host");
}

if (!existsSync(join(root, "scripts/canonical-host.mjs"))) {
  errors.push("scripts/canonical-host.mjs must own the production host redirect rules");
}

if (!existsSync(join(root, "site/wrangler.jsonc"))) {
  errors.push(
    "site/wrangler.jsonc must exist for Workers Builds whose root directory is site/",
  );
} else {
  const siteWrangler = readFileSync(join(root, "site/wrangler.jsonc"), "utf8");
  if (!siteWrangler.includes('"main": "../worker.js"')) {
    errors.push("site/wrangler.jsonc must run ../worker.js");
  }
  if (!siteWrangler.includes('"pattern": "www.christopherdlynn.com"')) {
    errors.push("site/wrangler.jsonc must attach www.christopherdlynn.com");
  }
  if (!siteWrangler.includes('"run_worker_first": true')) {
    errors.push("site/wrangler.jsonc must run the Worker first so www can redirect");
  }
}

function assertBuildScript(pkg, label) {
  if (!pkg.scripts?.build) {
    errors.push(
      `${label} must define a build script so Workers Builds npm run build succeeds`,
    );
  }
}

function assertWranglerPin(pkg, label) {
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  for (const name of ["next", "react", "react-dom"]) {
    if (deps[name]) errors.push(`${label} must not depend on ${name}`);
  }
  // Workers Builds installs production deps and reads the Wrangler version
  // from package.json. A devDependency is omitted when NODE_ENV=production,
  // so PR preview builds fall back to an old Wrangler without `preview`.
  if (!pkg.dependencies?.wrangler) {
    errors.push(`${label} must pin wrangler in dependencies so Workers Builds can run wrangler preview`);
  } else {
    const match = String(pkg.dependencies.wrangler).match(/(\d+)\.(\d+)/);
    const major = match ? Number(match[1]) : 0;
    const minor = match ? Number(match[2]) : 0;
    if (major < 4 || (major === 4 && minor < 135)) {
      errors.push(`${label} wrangler must be 4.135.0 or later for Worker Previews`);
    }
  }
}

{
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  assertWranglerPin(pkg, "package.json");
  assertBuildScript(pkg, "package.json");
}

if (!existsSync(join(root, "site/package.json"))) {
  errors.push(
    "site/package.json must pin wrangler for Workers Builds whose root directory is site/",
  );
} else {
  const sitePkg = JSON.parse(readFileSync(join(root, "site/package.json"), "utf8"));
  assertWranglerPin(sitePkg, "site/package.json");
  assertBuildScript(sitePkg, "site/package.json");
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
