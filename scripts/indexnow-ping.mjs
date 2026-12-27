import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HOST = "christopherdlynn.com";
const ORIGIN = `https://${HOST}`;
const INDEXNOW_ENDPOINTS = [
  "https://api.indexnow.org/indexnow",
  "https://www.bing.com/indexnow",
];
const KEY_FILE_PATTERN = /^([0-9a-f]{32})\.txt$/;

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");

function fail(message) {
  console.error(`indexnow: ${message}`);
  process.exit(1);
}

function discoverKey() {
  const matches = readdirSync(root).filter((name) => KEY_FILE_PATTERN.test(name));
  if (matches.length !== 1) {
    fail(`expected exactly 1 root IndexNow key file (<32-hex>.txt), found ${matches.length}`);
  }
  const filename = matches[0];
  const expectedKey = filename.slice(0, -4);
  const content = readFileSync(join(root, filename), "utf8");
  if (content !== expectedKey) {
    fail(`${filename} content must exactly match "${expectedKey}" with no whitespace or trailing newline`);
  }
  return { filename, key: expectedKey, keyLocation: `${ORIGIN}/${filename}` };
}

function parseArgs() {
  const urls = [];
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === "--dry-run") continue;
    if (arg === "--url") {
      const next = args[i + 1];
      if (!next) fail("--url requires a URL argument");
      urls.push(next);
      i += 1;
      continue;
    }
    fail(`unknown argument: ${arg}`);
  }
  return urls;
}

function readSitemapUrls() {
  const xml = readFileSync(join(root, "sitemap.xml"), "utf8");
  const urls = [];
  for (const match of xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)) {
    urls.push(match[1]);
  }
  return urls;
}

function validateUrls(urls) {
  if (urls.length === 0) {
    fail("no URLs found to submit");
  }
  for (const url of urls) {
    if (!url.startsWith(`${ORIGIN}/`)) {
      fail(`URL does not match ${ORIGIN}/: ${url}`);
    }
  }
}

async function main() {
  const { key, keyLocation } = discoverKey();
  const explicitUrls = parseArgs();
  const urlList = explicitUrls.length > 0 ? explicitUrls : readSitemapUrls();
  validateUrls(urlList);

  const payload = { host: HOST, key, keyLocation, urlList };

  if (dryRun) {
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  const networkErrors = [];
  for (const endpoint of INDEXNOW_ENDPOINTS) {
    let res;
    try {
      res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify(payload),
      });
    } catch (err) {
      networkErrors.push(`${endpoint}: ${err?.message || String(err)}`);
      continue;
    }

    if (res.status !== 200 && res.status !== 202) {
      const body = await res.text().catch(() => "");
      fail(`${endpoint} returned HTTP ${res.status}${body ? `: ${body}` : ""}`);
    }

    console.log(`indexnow: submitted ${urlList.length} URL(s) to ${endpoint} -> HTTP ${res.status}`);
    return;
  }

  fail(`all IndexNow endpoints failed (${networkErrors.join("; ")})`);
}

main().catch((err) => fail(err?.message || String(err)));
