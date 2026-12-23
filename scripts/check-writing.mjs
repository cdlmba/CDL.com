import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DIRECTORY_PAGES } from "./canonical-host.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];

function read(relativePath) {
  return readFileSync(join(root, relativePath), "utf8");
}

function mustInclude(source, needle, message) {
  if (!source.includes(needle)) errors.push(message);
}

const SITE = "https://christopherdlynn.com";
const cssVersion = (read("index.html").match(/\/css\/styles\.css\?v=[\w-]+/) || [])[0];
const sitemap = read("sitemap.xml");
const llms = read("llms.txt");

if (!existsSync(join(root, "writing/index.html"))) {
  errors.push("/writing/ index must exist");
}
const index = existsSync(join(root, "writing/index.html")) ? read("writing/index.html") : "";
const slugs = readdirSync(join(root, "writing"), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

if (slugs.length === 0) errors.push("/writing/ must publish at least one essay");

const pages = [["/writing/", index]];
for (const slug of slugs) {
  const file = `writing/${slug}/index.html`;
  if (!existsSync(join(root, file))) {
    errors.push(`${file} must exist`);
    continue;
  }
  const path = `/writing/${slug}/`;
  const page = read(file);
  pages.push([path, page]);
  mustInclude(index, `href="${path}"`, `/writing/ must link to ${path}`);
  mustInclude(page, "BlogPosting", `${path} must carry BlogPosting structured data`);
  mustInclude(page, 'property="og:type" content="article"', `${path} must set og:type article`);
  mustInclude(page, "<time datetime=", `${path} must show its publish date`);
  mustInclude(page, 'href="/writing/"', `${path} must link back to /writing/`);
  for (const [needle, label] of [
    ["Thanks for reading", "Substack share prompt"],
    ["Subscribe now", "Substack subscribe button"],
    ["This post is public", "Substack share prompt"],
    ["Pick Up Until You Find It", "book promotion"],
    ["substackcdn.com", "hotlinked Substack image"],
    ["images.unsplash.com", "hotlinked Unsplash image"],
  ]) {
    if (page.includes(needle)) errors.push(`${path} must not include ${label}`);
  }
  if (/<img(?![^>]*src="\/)/.test(page)) {
    errors.push(`${path} images must be self-hosted (CSP img-src 'self')`);
  }
}

for (const [path, page] of pages) {
  const url = `${SITE}${path}`;
  mustInclude(page, `<link rel="canonical" href="${url}" />`, `${path} must self-canonicalize`);
  mustInclude(page, `property="og:url" content="${url}"`, `${path} og:url must match canonical`);
  mustInclude(page, `${SITE}/images/christopher-lynn-share.jpg`, `${path} must use the share image`);
  mustInclude(page, 'content="summary_large_image"', `${path} Twitter card must be summary_large_image`);
  mustInclude(page, 'name="description"', `${path} must set a meta description`);
  mustInclude(page, "Skip to content", `${path} must include a skip link`);
  mustInclude(page, 'id="main"', `${path} main must be the skip-link target`);
  mustInclude(page, 'class="site-header"', `${path} must use the shared header`);
  mustInclude(page, 'class="site-footer"', `${path} must include the footer`);
  mustInclude(page, 'src="/js/nav.js"', `${path} must load the nav script`);
  mustInclude(page, 'class="site-wordmark', `${path} must use the shared wordmark`);
  mustInclude(page, "height:3.25rem", `${path} must inline critical wordmark sizing`);
  if (cssVersion) mustInclude(page, cssVersion, `${path} must use the shared ${cssVersion}`);
  for (const href of ['href="/systems/">Work<', 'href="/dads/">Home<', 'href="/about/">About<']) {
    mustInclude(page, href, `${path} must keep the three-item primary nav (${href})`);
  }
  if (/class="site-nav-link[^"]*"[^>]*href="\/writing\//.test(page)) {
    errors.push(`${path} must not add Writing to the primary nav`);
  }
  if ((page.match(/<h1[\s>]/g) || []).length !== 1) {
    errors.push(`${path} must have exactly one h1`);
  }
  mustInclude(sitemap, `<loc>${url}</loc>`, `sitemap.xml must list ${url}`);
  if (!DIRECTORY_PAGES.includes(path)) {
    errors.push(`DIRECTORY_PAGES must include ${path}`);
  }
}

mustInclude(llms, `${SITE}/writing/`, "llms.txt must list /writing/");
for (const file of ["about/index.html", "systems/index.html", "dads/index.html"]) {
  mustInclude(read(file), 'href="/writing/"', `${file} must link quietly to /writing/`);
}

if (errors.length) {
  console.error("Writing checks failed:\n- " + errors.join("\n- "));
  process.exit(1);
}

console.log(`OK: /writing/ index and ${slugs.length} essays are linked, indexed, and use the shared chrome.`);
