import { readFileSync } from "node:fs";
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

const nav = read("lib/nav.ts");
const pages = read("lib/pages.ts");
const layout = read("app/layout.tsx");
const shell = read("app/components/SiteShell.tsx");
const siteNav = read("app/components/SiteNav.tsx");
const contentPage = read("app/components/ContentPage.tsx");
const css = read("app/globals.css");
const home = read("app/page.tsx");

const routes = [
  ["app/systems/page.tsx", "pages.systems", "Systems"],
  ["app/dads/page.tsx", "pages.dads", "Dads"],
  ["app/about/page.tsx", "pages.about", "About"],
];

mustInclude(nav, 'href: "/"', "lib/nav.ts must include Home");
mustInclude(nav, 'href: "/systems"', "lib/nav.ts must include /systems");
mustInclude(nav, 'href: "/dads"', "lib/nav.ts must include /dads");
mustInclude(nav, 'href: "/about"', "lib/nav.ts must include /about");

mustInclude(layout, "template:", "Root layout must set a title template");
mustInclude(layout, "description:", "Root layout must set a default description");

mustInclude(shell, "SiteNav", "SiteShell must render SiteNav");
mustInclude(siteNav, "primaryNav", "SiteNav must render primaryNav");

mustInclude(contentPage, "path-card", "Path pages must use path-card");
mustInclude(contentPage, "path-${page.path}", "Path pages must apply path-* class");

mustInclude(pages, 'path: "systems"', "Systems page must use the systems path");
mustInclude(pages, 'path: "dads"', "Dads page must use the dads path");
mustInclude(pages, 'title: "About"', "About page must have a title");
mustInclude(pages, "description:", "Pages must set meta descriptions");
mustInclude(pages, "Placeholder", "Path pages must include placeholder copy");
mustInclude(pages, "heading:", "Path pages must include at least one content section");

mustInclude(css, ".site-nav", "Nav styles must live in the shared stylesheet");
mustInclude(css, "var(--text-secondary)", "Nav must use design tokens");
mustInclude(css, ".path-systems", "Systems path token class must exist");
mustInclude(css, ".path-dads", "Dads path token class must exist");

mustInclude(home, "path.href", "Home must link through the path hrefs");
mustInclude(home, "path-card", "Home path cards must use the shared path-card class");

for (const [file, pageExport] of routes) {
  const source = read(file);
  mustInclude(source, "export const metadata", `${file} must export metadata`);
  mustInclude(source, "pageMetadata", `${file} must set metadata from page content`);
  mustInclude(source, pageExport, `${file} must use ${pageExport}`);
  mustInclude(source, "ContentPage", `${file} must use the shared ContentPage`);
}

if (errors.length) {
  console.error("Page checks failed:\n- " + errors.join("\n- "));
  process.exit(1);
}

console.log("OK: /systems, /dads, and /about pages, metadata, and nav links are in place.");
