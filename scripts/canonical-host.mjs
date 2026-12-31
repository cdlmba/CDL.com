export const CANONICAL_HOST = "christopherdlynn.com";
export const WWW_HOST = `www.${CANONICAL_HOST}`;
export const HSTS = "max-age=63072000; includeSubDomains; preload";

// Directory pages listed in sitemap.xml. Bare or /index.html requests for these
// get one permanent redirect to the trailing-slash URL instead of a 301 for the
// host followed by the asset layer's temporary 307 for the slash.
export const DIRECTORY_PAGES = [
  "/systems/",
  "/systems/booking/",
  "/systems/checkup/",
  "/systems/referral/",
  "/systems/coaches/",
  "/systems/map-the-handoff/",
  "/systems/ai-governance-data-boundaries-springfield-mo/",
  "/systems/automate-quote-follow-ups-without-replacing-tools/",
  "/dads/",
  "/dads/finding-the-leaks/",
  "/dads/talking-better/",
  "/dads/family-dashboard/",
  "/dads/morning-reset/",
  "/dads/weekly-reset/",
  "/about/",
  "/for-ai/",
  "/tools/",
  "/writing/",
  "/writing/2026-04-16-the-automated-governance-layer/",
  "/writing/2026-03-12-the-lie-you-were-told-about-notifications/",
  "/writing/2026-03-05-its-not-micromanaging-if-you-have/",
  "/writing/2026-01-15-leadership-is-code/",
  "/writing/2026-01-08-a-system-for-unknown-unknowns/",
  "/writing/2025-12-18-ai-is-helping-us/",
  "/writing/2025-12-11-the-million-dollar-question-no-one/",
  "/writing/2025-12-08-the-4-question-morning-operating/",
  "/writing/2025-12-04-stop-some-projects-eat-some-rice/",
  "/writing/2025-12-01-my-10-operational-rules-to-conquer/",
];

function canonicalPath(pathname) {
  if (pathname === "/index.html") return "/";
  for (const page of DIRECTORY_PAGES) {
    if (pathname === page) return pathname;
    if (pathname === page.slice(0, -1) || pathname === `${page}index.html`) {
      return page;
    }
  }
  if (pathname.startsWith("/dads/")) {
    return "/dads/";
  }
  return pathname;
}

function isProductionHost(hostname) {
  const host = hostname.toLowerCase();
  return host === CANONICAL_HOST || host === WWW_HOST;
}

export function redirectIfNeeded(request) {
  const url = new URL(request.url);
  if (!isProductionHost(url.hostname)) return null;

  let changed = false;
  if (url.hostname.toLowerCase() === WWW_HOST) {
    url.hostname = CANONICAL_HOST;
    changed = true;
  }
  if (url.protocol === "http:") {
    url.protocol = "https:";
    changed = true;
  }
  const pathname = canonicalPath(url.pathname);
  if (pathname !== url.pathname) {
    url.pathname = pathname;
    changed = true;
  }
  if (!changed) return null;

  return new Response(null, {
    status: 301,
    headers: {
      Location: url.href,
      "Strict-Transport-Security": HSTS,
    },
  });
}

export function withHsts(request, response) {
  if (new URL(request.url).hostname.toLowerCase() !== CANONICAL_HOST) {
    return response;
  }
  const headers = new Headers(response.headers);
  headers.set("Strict-Transport-Security", HSTS);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
