import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { lookup } from "node:dns/promises";
import tls from "node:tls";
import {
  CANONICAL_HOST,
  WWW_HOST,
  HSTS,
  DIRECTORY_PAGES,
  redirectIfNeeded,
} from "./canonical-host.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const live = process.argv.includes("--live");
const errors = [];

function must(condition, message) {
  if (!condition) errors.push(message);
}

function htmlFiles() {
  const files = ["index.html", "404.html"];
  for (const dir of ["about", "dads", "systems", "systems/booking", "systems/referral", "systems/coaches"]) {
    files.push(`${dir}/index.html`);
  }
  return files.map((relativePath) => ({
    relativePath,
    source: readFileSync(join(root, relativePath), "utf8"),
  }));
}

const pages = htmlFiles();
for (const { relativePath, source } of pages) {
  must(
    !source.includes("fonts.googleapis.com"),
    `${relativePath} must not load Google Fonts on the critical path`,
  );
}

const dads = pages.find((page) => page.relativePath === "dads/index.html").source;
must(
  dads.includes("https://thesystemsdad.substack.com"),
  "Dads must keep the Work Mode; Home Mode outbound link",
);

const fontFiles = readdirSync(join(root, "fonts"));
for (const name of [
  "geist-latin.woff2",
  "geist-mono-latin-400.woff2",
  "libre-baskerville-latin-400.woff2",
  "libre-baskerville-latin-400-italic.woff2",
  "libre-baskerville-latin-700.woff2",
]) {
  must(fontFiles.includes(name), `fonts/${name} must be present`);
}

const cases = [
  [
    "http://christopherdlynn.com/",
    "https://christopherdlynn.com/",
  ],
  [
    "http://christopherdlynn.com/about/",
    "https://christopherdlynn.com/about/",
  ],
  [
    "https://www.christopherdlynn.com/",
    "https://christopherdlynn.com/",
  ],
  [
    "https://www.christopherdlynn.com/dads/?utm=1",
    "https://christopherdlynn.com/dads/?utm=1",
  ],
  [
    "http://www.christopherdlynn.com/systems/booking/",
    "https://christopherdlynn.com/systems/booking/",
  ],
  [
    "http://christopherdlynn.com/systems",
    "https://christopherdlynn.com/systems/",
  ],
  [
    "https://www.christopherdlynn.com/systems",
    "https://christopherdlynn.com/systems/",
  ],
  [
    "https://christopherdlynn.com/systems?utm=1",
    "https://christopherdlynn.com/systems/?utm=1",
  ],
  [
    "https://christopherdlynn.com/systems/index.html",
    "https://christopherdlynn.com/systems/",
  ],
  [
    "https://christopherdlynn.com/index.html",
    "https://christopherdlynn.com/",
  ],
  [
    "https://christopherdlynn.com/dads",
    "https://christopherdlynn.com/dads/",
  ],
  [
    "https://christopherdlynn.com/dads/field-notes",
    "https://christopherdlynn.com/dads/",
  ],
  [
    "https://christopherdlynn.com/dads/blog/legacy-post?utm_source=old-site",
    "https://christopherdlynn.com/dads/?utm_source=old-site",
  ],
];

for (const [from, to] of cases) {
  const response = redirectIfNeeded(new Request(from));
  must(response, `${from} must redirect`);
  if (!response) continue;
  must(response.status === 301, `${from} must redirect with 301`);
  must(
    response.headers.get("Location") === to,
    `${from} must redirect to ${to}, got ${response.headers.get("Location")}`,
  );
  must(
    response.headers.get("Strict-Transport-Security") === HSTS,
    `${from} redirect must set HSTS`,
  );
}

for (const path of ["/", "/systems/", "/dads/", "/api/checkup", "/css/styles.css", "/systems/missing"]) {
  must(
    redirectIfNeeded(new Request(`https://${CANONICAL_HOST}${path}`)) === null,
    `https://${CANONICAL_HOST}${path} must not redirect`,
  );
}

const sitemap = readFileSync(join(root, "sitemap.xml"), "utf8");
const sitemapPaths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
  (match) => new URL(match[1]).pathname,
);
for (const path of sitemapPaths) {
  must(
    path === "/" || DIRECTORY_PAGES.includes(path),
    `sitemap.xml path ${path} must be listed in DIRECTORY_PAGES for single-hop slash redirects`,
  );
}
for (const page of DIRECTORY_PAGES) {
  must(sitemapPaths.includes(page), `DIRECTORY_PAGES entry ${page} must be in sitemap.xml`);
}

const systemsCanonical = `https://${CANONICAL_HOST}/systems/`;
const systemsHtml = readFileSync(join(root, "systems/index.html"), "utf8");
must(
  systemsHtml.includes(`<link rel="canonical" href="${systemsCanonical}" />`),
  `/systems/ must carry a self-referencing canonical to ${systemsCanonical}`,
);
must(!/noindex/i.test(systemsHtml), "/systems/ must not include a noindex robots tag");
must(
  redirectIfNeeded(new Request("https://cdl-com.example.workers.dev/")) ===
    null,
  "workers.dev hosts must not redirect to production",
);
must(
  redirectIfNeeded(new Request("http://127.0.0.1:8080/")) === null,
  "Local preview hosts must not redirect to production",
);

const worker = readFileSync(join(root, "worker.js"), "utf8");
must(worker.includes("redirectIfNeeded"), "worker.js must apply host redirects");
must(worker.includes("withHsts"), "worker.js must attach HSTS on apex responses");
must(worker.includes("env.ASSETS.fetch"), "worker.js must serve static assets");

function pythonFetch(url, followRedirects, includeBody = false) {
  const script = `
import json, urllib.request, urllib.error
url = ${JSON.stringify(url)}
follow = ${followRedirects ? "True" : "False"}
include_body = ${includeBody ? "True" : "False"}
ua = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1"
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def http_error_302(self, req, fp, code, msg, headers):
        raise urllib.error.HTTPError(req.full_url, code, msg, headers, fp)
    http_error_301 = http_error_302
    http_error_303 = http_error_302
    http_error_307 = http_error_302
    http_error_308 = http_error_302
opener = urllib.request.build_opener(*([] if follow else [NoRedirect()]))
req = urllib.request.Request(url, headers={"User-Agent": ua, "Accept": "text/html"})
try:
    with opener.open(req, timeout=15) as resp:
        print(json.dumps({
            "status": resp.status,
            "final": resp.geturl(),
            "location": resp.headers.get("Location"),
            "robots": resp.headers.get("X-Robots-Tag"),
            "body": resp.read().decode("utf-8", "replace") if include_body else None,
        }))
except urllib.error.HTTPError as e:
    print(json.dumps({
        "status": e.code,
        "final": getattr(e, "url", url),
        "location": e.headers.get("Location") if e.headers else None,
    }))
`;
  const out = execFileSync("python3", ["-c", script], { encoding: "utf8" });
  return JSON.parse(out.trim().split("\n").at(-1));
}

function fetchOnce(url) {
  return pythonFetch(url, false);
}

function follow(url) {
  return pythonFetch(url, true);
}

function fetchBody(url) {
  return pythonFetch(url, false, true);
}

function certFor(host) {
  return new Promise((resolve, reject) => {
    const socket = tls.connect(
      { host, port: 443, servername: host, timeout: 12000 },
      () => {
        const cert = socket.getPeerCertificate();
        socket.end();
        resolve({
          valid: socket.authorized !== false && Boolean(cert?.valid_to),
          validTo: cert?.valid_to || null,
          subjectaltname: cert?.subjectaltname || "",
        });
      },
    );
    socket.on("error", reject);
    socket.on("timeout", () => {
      socket.destroy(new Error(`TLS timeout ${host}`));
    });
  });
}

async function resolveHost(host) {
  const records = { a: [], aaaa: [], error: null };
  try {
    records.a = await lookup(host, { all: true, family: 4 }).then((rows) =>
      rows.map((row) => row.address),
    );
  } catch (error) {
    records.error = error.code || error.message;
  }
  try {
    records.aaaa = await lookup(host, { all: true, family: 6 }).then((rows) =>
      rows.map((row) => row.address),
    );
  } catch {
    // AAAA is optional when A exists.
  }
  return records;
}

const SISTER_DOMAINS = [
  {
    apex: "christopherdlynn.com",
    www: "www.christopherdlynn.com",
    required: true,
  },
  {
    apex: "christopherlynnsystems.com",
    www: "www.christopherlynnsystems.com",
    wwwOrigin: `https://${CANONICAL_HOST}`,
    required: true,
  },
  {
    apex: "thesystemsdad.com",
    www: "www.thesystemsdad.com",
    wwwOrigin: `https://${CANONICAL_HOST}`,
    required: true,
  },
];

const OUTBOUND = [
  "https://christopherdlynn.com/",
  "https://christopherdlynn.com/systems/",
  "https://christopherdlynn.com/dads/",
  "https://christopherlynnsystems.com/",
  "https://thesystemsdad.com/",
  "https://thesystemsdad.com/field-notes",
  "https://thesystemsdad.com/blog/2026-05-11-pick-up-until-you-find-it",
];

// Every protocol and host variant of the legacy CLS domain must 301 straight to
// /systems/ in one hop, and /systems/ must be indexable and self-canonical.
const SYSTEMS_URL = `https://${CANONICAL_HOST}/systems/`;
const LEGACY_SYSTEMS_REDIRECTS = [
  "http://christopherlynnsystems.com/",
  "https://christopherlynnsystems.com/",
  "http://www.christopherlynnsystems.com/",
  "https://www.christopherlynnsystems.com/",
  `http://${CANONICAL_HOST}/systems`,
  `https://${CANONICAL_HOST}/systems`,
  `https://${WWW_HOST}/systems/`,
];

function runLiveSystems() {
  for (const url of LEGACY_SYSTEMS_REDIRECTS) {
    try {
      const res = fetchOnce(url);
      must(
        res.status === 301 && res.location === SYSTEMS_URL,
        `${url} must 301 directly to ${SYSTEMS_URL} (status ${res.status}, location ${res.location})`,
      );
    } catch (error) {
      errors.push(`${url} redirect probe failed: ${error.message}`);
    }
  }

  try {
    const page = fetchBody(SYSTEMS_URL);
    must(page.status === 200, `${SYSTEMS_URL} must return 200 without redirecting (got ${page.status})`);
    must(
      !/noindex/i.test(page.robots || ""),
      `${SYSTEMS_URL} must not send X-Robots-Tag noindex (got ${page.robots})`,
    );
    const body = page.body || "";
    must(
      body.includes(`<link rel="canonical" href="${SYSTEMS_URL}" />`),
      `${SYSTEMS_URL} must serve a self-referencing canonical`,
    );
    must(!/noindex/i.test(body), `${SYSTEMS_URL} must not serve a noindex robots tag`);
  } catch (error) {
    errors.push(`${SYSTEMS_URL} probe failed: ${error.message}`);
  }

  try {
    const map = fetchBody(`https://${CANONICAL_HOST}/sitemap.xml`);
    must(
      map.status === 200 && (map.body || "").includes(`<loc>${SYSTEMS_URL}</loc>`),
      `Live sitemap.xml must list ${SYSTEMS_URL}`,
    );
  } catch (error) {
    errors.push(`sitemap.xml probe failed: ${error.message}`);
  }
}

async function runLive() {
  runLiveSystems();

  for (const domain of SISTER_DOMAINS) {
    const apexDns = await resolveHost(domain.apex);
    must(
      apexDns.a.length > 0,
      `${domain.apex} must have A records (got ${apexDns.error || "none"})`,
    );

    const wwwDns = await resolveHost(domain.www);
    must(
      wwwDns.a.length > 0 || wwwDns.aaaa.length > 0,
      `${domain.www} must resolve (A/AAAA). Missing www is a live-call lookup failure.`,
    );

    try {
      const cert = await certFor(domain.apex);
      must(cert.valid, `${domain.apex} TLS certificate must be valid`);
      must(
        cert.subjectaltname.toLowerCase().includes(domain.apex),
        `${domain.apex} certificate must include the apex name`,
      );
    } catch (error) {
      errors.push(`${domain.apex} TLS failed: ${error.message}`);
    }

    if (wwwDns.a.length || wwwDns.aaaa.length) {
      try {
        const cert = await certFor(domain.www);
        must(cert.valid, `${domain.www} TLS certificate must be valid`);
      } catch (error) {
        errors.push(`${domain.www} TLS failed: ${error.message}`);
      }

      try {
        const www = fetchOnce(`https://${domain.www}/`);
        const expectedOrigin = domain.wwwOrigin || `https://${domain.apex}`;
        const expected = `${expectedOrigin}/`;
        const redirected =
          (www.status === 301 || www.status === 302 || www.status === 308) &&
          www.location &&
          new URL(www.location, `https://${domain.www}/`).origin ===
            expectedOrigin;
        must(
          redirected,
          `${domain.www} must redirect to ${expected} (status ${www.status}, location ${www.location})`,
        );
      } catch (error) {
        errors.push(`${domain.www} HTTPS probe failed: ${error.message}`);
      }
    }

    try {
      const http = fetchOnce(`http://${domain.apex}/`);
      const toHttps =
        http.status >= 300 &&
        http.status < 400 &&
        http.location &&
        http.location.startsWith("https://");
      must(
        toHttps || http.status === 200,
        `${domain.apex} HTTP must redirect to HTTPS or serve (status ${http.status})`,
      );
      if (domain.apex === CANONICAL_HOST) {
        must(
          toHttps,
          `http://${CANONICAL_HOST}/ must 301/302 to HTTPS (status ${http.status}, location ${http.location})`,
        );
      }
    } catch (error) {
      errors.push(`http://${domain.apex}/ probe failed: ${error.message}`);
    }
  }

  for (const url of OUTBOUND) {
    try {
      const res = follow(url);
      must(
        res.status === 200,
        `${url} must resolve with 200 OK (got ${res.status})`,
      );
    } catch (error) {
      errors.push(`${url} outbound probe failed: ${error.message}`);
    }
  }
}

if (live) {
  await runLive();
}

if (errors.length) {
  console.error("Availability checks failed:\n- " + errors.join("\n- "));
  process.exit(1);
}

console.log(
  live
    ? `OK: ${CANONICAL_HOST} / ${WWW_HOST} redirects, DNS, TLS, and outbound sister-domain links.`
    : "OK: www/HTTPS redirect rules, self-hosted fonts, and sister-domain outbound links.",
);
