import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];

function read(relativePath) {
  return readFileSync(join(root, relativePath), "utf8");
}

function mustExist(relativePath, message) {
  if (!existsSync(join(root, relativePath))) errors.push(message);
}

function mustInclude(source, needle, message) {
  if (!source.includes(needle)) errors.push(message);
}

function metaContent(source, attr, name) {
  const pattern = new RegExp(
    `<meta[^>]+${attr}="${name}"[^>]*content="([^"]+)"|<meta[^>]+content="([^"]+)"[^>]*${attr}="${name}"`,
    "i",
  );
  const match = source.match(pattern);
  return match ? match[1] || match[2] : null;
}

function jpegDimensions(relativePath) {
  const buf = readFileSync(join(root, relativePath));
  let offset = 2;
  while (offset + 9 < buf.length) {
    if (buf[offset] !== 0xff) break;
    const marker = buf[offset + 1];
    if (marker === 0xd8 || marker === 0xd9) {
      offset += 2;
      continue;
    }
    const length = buf.readUInt16BE(offset + 2);
    if (marker >= 0xc0 && marker <= 0xc3) {
      return {
        height: buf.readUInt16BE(offset + 5),
        width: buf.readUInt16BE(offset + 7),
      };
    }
    offset += 2 + length;
  }
  return null;
}

function luminance(hex) {
  const value = hex.replace("#", "");
  const channels = [0, 2, 4].map((offset) => {
    const channel = parseInt(value.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(foreground, background) {
  const lighter = Math.max(luminance(foreground), luminance(background));
  const darker = Math.min(luminance(foreground), luminance(background));
  return (lighter + 0.05) / (darker + 0.05);
}

function tokenHex(block, token) {
  const match = block.match(new RegExp(`${token}:\\s*(#[0-9a-fA-F]{6})`));
  return match ? match[1].toLowerCase() : null;
}

function extractBlock(source, startMarker) {
  const start = source.indexOf(startMarker);
  if (start === -1) throw new Error(`Missing CSS block: ${startMarker}`);
  const open = source.indexOf("{", start);
  let depth = 0;
  for (let i = open; i < source.length; i += 1) {
    if (source[i] === "{") depth += 1;
    if (source[i] === "}") depth -= 1;
    if (depth === 0) return source.slice(open, i + 1);
  }
  throw new Error(`Unclosed CSS block: ${startMarker}`);
}

const home = read("index.html");
const systems = read("systems/index.html");
const booking = read("systems/booking/index.html");
const checkup = read("systems/checkup/index.html");
const referral = read("systems/referral/index.html");
const coaches = read("systems/coaches/index.html");
const handoff = read("systems/map-the-handoff/index.html");
const dads = read("dads/index.html");
const about = read("about/index.html");
const notFound = read("404.html");
const css = read("css/styles.css");
const themeJs = read("js/theme.js");
const navJs = read("js/nav.js");
const pages = [
  ["Home", home],
  ["Systems", systems],
  ["Booking", booking],
  ["Checkup", checkup],
  ["Referral", referral],
  ["Coaches", coaches],
  ["Handoff", handoff],
  ["Dads", dads],
  ["About", about],
  ["404", notFound],
];

mustExist("robots.txt", "robots.txt must exist");
mustExist("llms.txt", "llms.txt must exist");
mustExist("sitemap.xml", "sitemap.xml must exist");
mustInclude(read("robots.txt"), "Sitemap: https://christopherdlynn.com/sitemap.xml", "robots.txt must point at the sitemap");
mustInclude(read("sitemap.xml"), "https://christopherdlynn.com/", "sitemap.xml must include the home URL");
mustInclude(
  read("sitemap.xml"),
  "https://christopherdlynn.com/systems/booking/",
  "sitemap.xml must include the booking URL",
);
mustInclude(
  read("sitemap.xml"),
  "https://christopherdlynn.com/systems/referral/",
  "sitemap.xml must include the referral URL",
);
mustInclude(
  read("sitemap.xml"),
  "https://christopherdlynn.com/systems/coaches/",
  "sitemap.xml must include the coaches URL",
);

mustInclude(home, "<title>Christopher D. Lynn · Business &amp; Household Systems</title>", "Home must set a document title");
mustInclude(
  home,
  'content="Build better systems. Reclaim your time. Practical workflow systems and AI for 5-20 person service and trade shops in Southwest Missouri, and simple household rhythms at home."',
  "Home must set a meta description",
);
mustInclude(home, 'rel="canonical"', "Home must include a canonical URL");
mustInclude(home, 'property="og:title"', "Home must include og:title");
mustInclude(home, 'property="og:description"', "Home must include og:description");
mustInclude(home, 'property="og:image"', "Home must include og:image");
mustInclude(home, 'property="og:type"', "Home must include og:type");
mustInclude(home, 'property="og:url"', "Home must include og:url");
mustInclude(home, 'name="twitter:card"', "Home must include a Twitter card");
mustInclude(
  home,
  'content="summary_large_image"',
  "Home Twitter card must be summary_large_image for the wide share crop",
);
mustInclude(
  home,
  "https://christopherdlynn.com/images/christopher-lynn-share.jpg",
  "Home Open Graph image must be the 1200×630 share crop",
);
mustInclude(home, 'property="og:image:width" content="1200"', "Home og:image:width must be 1200");
mustInclude(home, 'property="og:image:height" content="630"', "Home og:image:height must be 630");

if (metaContent(home, "property", "og:title") !== "Christopher D. Lynn · Business &amp; Household Systems") {
  errors.push("Home og:title must match the document title");
}
if (
  metaContent(home, "property", "og:description") !==
  metaContent(home, "name", "description")
) {
  errors.push("Home og:description must match the meta description");
}

mustExist(
  "images/christopher-lynn-share.jpg",
  "1200×630 share image must exist at images/christopher-lynn-share.jpg",
);
if (existsSync(join(root, "images/christopher-lynn-share.jpg"))) {
  const shareSize = jpegDimensions("images/christopher-lynn-share.jpg");
  if (!shareSize || shareSize.width !== 1200 || shareSize.height !== 630) {
    errors.push(
      `Share image must be 1200×630, found ${shareSize ? `${shareSize.width}×${shareSize.height}` : "unreadable"}`,
    );
  }
}

for (const [label, page] of pages) {
  if (label === "404") continue;
  const description = metaContent(page, "name", "description") || "";
  if (/\/(?:systems|dads|about)\b/.test(description)) {
    errors.push(`${label} meta description must not include raw page paths`);
  }
  if (/team handoff/i.test(description)) {
    errors.push(
      `${label} meta description must not use the old team-handoffs pitch`,
    );
  }
  if (metaContent(page, "name", "twitter:card") !== "summary_large_image") {
    errors.push(`${label} Twitter card must be summary_large_image`);
  }
  if (
    metaContent(page, "property", "og:image") !==
    "https://christopherdlynn.com/images/christopher-lynn-share.jpg"
  ) {
    errors.push(`${label} og:image must be the 1200×630 share crop`);
  }
}

const portraitAltMatch = home.match(
  /<img[^>]*class="portrait-image"[^>]*alt="([^"]+)"|<img[^>]*alt="([^"]+)"[^>]*class="portrait-image"/,
);
const portraitAlt = portraitAltMatch
  ? portraitAltMatch[1] || portraitAltMatch[2]
  : "";
if (!portraitAlt) {
  errors.push("Portrait must have alt text");
} else {
  if (portraitAlt.length < 40) {
    errors.push("Portrait alt text must be descriptive, not a filename stub");
  }
  if (!/christopher d\. lynn/i.test(portraitAlt)) {
    errors.push("Portrait alt text must name Christopher D. Lynn");
  }
  if (/^portrait$/i.test(portraitAlt.trim())) {
    errors.push("Portrait alt text must describe the image");
  }
}

mustInclude(home, 'width="675"', "Portrait must declare width to prevent layout shift");
mustInclude(home, 'height="1024"', "Portrait must declare height to prevent layout shift");

for (const [label, page] of pages) {
  mustInclude(
    page,
    'src="/images/cdl-lockup-light.svg"',
    `${label} header must render the light CDL lockup`,
  );
  mustInclude(
    page,
    'src="/images/cdl-lockup-dark.svg"',
    `${label} header must render the dark CDL lockup`,
  );
  mustInclude(
    page,
    'class="site-name" href="/" aria-label="Christopher D. Lynn"',
    `${label} lockup link must keep the site name as its accessible name`,
  );
  mustInclude(page, 'width="485"', `${label} lockup must declare width`);
  mustInclude(page, 'height="100"', `${label} lockup must declare height`);
  mustInclude(page, "Skip to content", `${label} must include a skip link`);
  mustInclude(page, 'id="main"', `${label} main must be the skip-link target`);
  mustInclude(page, 'tabindex="-1"', `${label} main must be programmatically focusable`);
  mustInclude(page, 'class="theme-toggle"', `${label} must include the theme toggle`);
  mustInclude(
    page,
    'data-icon="moon"',
    `${label} theme toggle must keep a moon icon in-flow`,
  );
  mustInclude(
    page,
    'data-icon="sun"',
    `${label} theme toggle must keep a sun icon in-flow`,
  );
  mustInclude(
    page,
    'aria-hidden="true"',
    `${label} theme toggle icons must be hidden from assistive tech`,
  );
  mustInclude(page, 'type="button"', `${label} theme toggle must be a button`);
  mustInclude(page, 'aria-label="Switch to dark theme"', `${label} theme toggle needs an accessible name`);
  mustInclude(page, 'class="site-nav-toggle"', `${label} must include a mobile nav toggle`);
  mustInclude(page, 'aria-controls="primary-nav"', `${label} nav toggle must control the primary nav`);
  mustInclude(page, 'aria-expanded="false"', `${label} nav toggle must expose expanded state`);
  mustInclude(page, 'aria-label="Open menu"', `${label} nav toggle needs an accessible name`);
  mustInclude(page, 'id="primary-nav"', `${label} primary nav must have an id for aria-controls`);
  mustInclude(page, 'src="/js/nav.js"', `${label} must load the nav script`);
}

mustInclude(
  css,
  '[data-theme="dark"] .site-wordmark-light',
  "Dark theme must hide the light lockup",
);
mustInclude(
  css,
  '[data-theme="dark"] .site-wordmark-dark',
  "Dark theme must show the dark lockup so brass stays brass",
);
if (/\[data-theme="dark"\][^{]*\.site-wordmark[^{]*\{[^}]*filter:\s*invert/.test(css)) {
  errors.push(
    "Dark theme must not invert the lockup; use the provided dark SVG",
  );
}

mustExist("favicon.svg", "favicon.svg must exist");
const favicon = read("favicon.svg");
mustInclude(favicon, 'fill="#2f4f3e"', "Favicon mark must use pine");
mustInclude(favicon, 'fill="#a67c2d"', "Favicon mark must keep the brass bar");
mustInclude(favicon, 'fill="#f6f3ec"', "Favicon letters must use cream");
if (favicon.includes("Georgia")) {
  errors.push("Favicon must use the CDL mark, not a typeset letter C");
}
mustInclude(css, ":focus-visible", "Focusable elements must have :focus-visible styles");
mustInclude(css, "var(--border-focus)", "Focus rings must use --border-focus");

const skipLinkBlock = extractBlock(css, ".skip-link");
const skipFocusBlock = extractBlock(css, ".skip-link:focus");
if (!/position:\s*(absolute|fixed)/.test(skipLinkBlock)) {
  errors.push("Skip link must stay position: absolute or fixed so it overlays the header");
}
if (/position:\s*static/.test(skipFocusBlock)) {
  errors.push(
    "Focused skip link must not use position: static; that pulls it into flow and shifts the page",
  );
}
mustInclude(css, ".theme-toggle-icon", "Theme toggle icons must be stacked to avoid layout shift");
const toggleA11yBlock = extractBlock(css, ".theme-toggle");
if (
  !toggleA11yBlock.includes("min-width: 44px") ||
  !toggleA11yBlock.includes("min-height: 44px")
) {
  errors.push("Theme toggle must keep a stable 44×44px tap target");
}
mustInclude(css, ".site-nav-toggle-icon", "Menu toggle icons must be stacked to avoid layout shift");
const navToggleA11yBlock = extractBlock(css, ".site-nav-toggle");
if (
  !navToggleA11yBlock.includes("min-width: 44px") ||
  !navToggleA11yBlock.includes("min-height: 44px")
) {
  errors.push("Menu toggle must keep a stable 44×44px tap target");
}
mustInclude(navJs, "Escape", "Mobile nav must close on Escape");
mustInclude(navJs, 'aria-expanded', "Mobile nav must announce open state to assistive tech");
mustInclude(navJs, "Close menu", "Open menu button label must update when expanded");
mustInclude(navJs, "focus()", "Escape must return focus to the menu button");
mustExist("js/nav.js", "js/nav.js must exist");
mustInclude(css, "overflow-x: clip", "Layout must clip horizontal overflow without using 100vw");
mustInclude(css, "max-width: 100%", "Root layout must not use 100vw (scrollbar overflow)");
mustInclude(css, "overflow-wrap: break-word", "Long strings must wrap instead of overflowing");
mustInclude(css, "--path-border-width: 4px", "Path distinction must remain a 4px left border");
mustInclude(css, ".path-systems", "Systems path class must remain");
mustInclude(css, ".path-dads", "Dads path class must remain");
mustInclude(css, "Libre Baskerville", "Heading type pairing must stay Libre Baskerville");
mustInclude(css, '"Geist"', "Body type pairing must stay Geist");

if (/100vw/.test(css)) {
  errors.push("CSS must not use 100vw; it includes the scrollbar and causes overflow");
}

if (themeJs.includes("textContent")) {
  errors.push("Theme toggle must not rewrite button text (that shifts layout)");
}

if (/color:\s*var\(--text-muted\)/.test(css)) {
  errors.push(
    "Do not use --text-muted for text: it fails WCAG AA on the light background",
  );
}

const light = extractBlock(css, '[data-theme="light"]');
const dark = extractBlock(css, '[data-theme="dark"]');
const pairs = [
  ["light primary", tokenHex(light, "--text-primary"), tokenHex(light, "--background")],
  ["light secondary", tokenHex(light, "--text-secondary"), tokenHex(light, "--background")],
  ["light secondary on surface", tokenHex(light, "--text-secondary"), tokenHex(light, "--surface")],
  ["light links", tokenHex(light, "--accent-primary"), tokenHex(light, "--background")],
  ["light links on surface", tokenHex(light, "--accent-primary"), tokenHex(light, "--surface")],
  ["light primary button", tokenHex(light, "--on-accent"), tokenHex(light, "--accent-primary")],
  ["dark primary", tokenHex(dark, "--text-primary"), tokenHex(dark, "--background")],
  ["dark secondary", tokenHex(dark, "--text-secondary"), tokenHex(dark, "--background")],
  ["dark secondary on surface", tokenHex(dark, "--text-secondary"), tokenHex(dark, "--surface")],
  ["dark links", tokenHex(dark, "--accent-primary"), tokenHex(dark, "--background")],
  ["dark links on surface", tokenHex(dark, "--accent-primary"), tokenHex(dark, "--surface")],
  ["dark primary button", tokenHex(dark, "--on-accent"), tokenHex(dark, "--accent-primary")],
];

for (const [name, foreground, background] of pairs) {
  if (!foreground || !background) {
    errors.push(`Missing hex for contrast pair: ${name}`);
    continue;
  }
  const ratio = contrast(foreground, background);
  if (ratio < 4.5) {
    errors.push(
      `${name} contrast ${ratio.toFixed(2)}:1 fails WCAG AA (needs 4.5:1)`,
    );
  }
}

if (errors.length) {
  console.error("A11y / SEO checks failed:\n- " + errors.join("\n- "));
  process.exit(1);
}

console.log(
  "OK: home metadata and Open Graph, descriptive portrait alt, keyboard chrome, WCAG AA text pairs, no theme-toggle layout shift.",
);
