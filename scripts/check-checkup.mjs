import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CHECKUP_BUCKETS, validateLead } from "./checkup-lead.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");
const errors = [];

const page = read("systems/checkup/index.html");
const worker = read("worker.js");

if (!page.includes('type="email"') || !/id="checkup-email"[\s\S]{0,200}required/.test(page)) {
  errors.push("/systems/checkup/ must require an email before showing the score");
}
if (!page.includes('"/api/checkup"')) {
  errors.push("/systems/checkup/ must POST results to /api/checkup");
}
for (const bucket of CHECKUP_BUCKETS) {
  if (!page.includes(`data-bucket="${bucket}"`)) {
    errors.push(`/systems/checkup/ is missing the ${bucket} question group`);
  }
}
for (let q = 1; q <= CHECKUP_BUCKETS.length * 3; q += 1) {
  if (!page.includes(`name="q${q}"`)) errors.push(`/systems/checkup/ is missing question q${q}`);
}
if (!page.includes("checkup-print-brand") || !page.includes("@media print")) {
  errors.push("/systems/checkup/ must print the score as a branded 1-page report");
}
const resourceLinks = {
  leads: "/systems/map-the-handoff/#stalled-heading",
  handoffs: "/systems/map-the-handoff/#sheet-heading",
  owner: "/systems/map-the-handoff/#see-heading",
  carryover: "/systems/map-the-handoff/#desk-heading",
  ai: "/systems/map-the-handoff/#csa-heading",
};
for (const [bucket, href] of Object.entries(resourceLinks)) {
  if (!page.includes(href)) {
    errors.push(`/systems/checkup/ ${bucket} result must link to ${href}`);
  }
}
const bookingAt = page.indexOf('class="btn btn-primary" href="/systems/booking/"');
const resourceAt = page.indexOf('id="checkup-resource"');
if (bookingAt === -1 || resourceAt === -1 || bookingAt > resourceAt) {
  errors.push("Checkup booking button must stay above the guide link");
}
if (page.includes('id="checkup-resource-link" class="btn')) {
  errors.push("Checkup guide link must stay a text link, not a button");
}
if (!worker.includes("handleCheckupLead")) {
  errors.push("worker.js must route /api/checkup to handleCheckupLead");
}
for (const config of ["wrangler.jsonc", "site/wrangler.jsonc"]) {
  if (!read(config).includes('"binding": "CHECKUP_LEADS"')) {
    errors.push(`${config} must bind the CHECKUP_LEADS KV namespace`);
  }
}

const scores = { leads: 6, handoffs: 2, owner: 4, carryover: 2, ai: 0 };
const ok = validateLead({ email: " Owner@Example.com ", business: "Acme", scores });
if (ok.error || ok.lead.email !== "owner@example.com" || ok.lead.score !== 47 || ok.lead.bottleneck !== "ai") {
  errors.push("validateLead must normalize email and recompute score and bottleneck");
}
const tie = validateLead({ email: "a@b.co", scores: { leads: 3, handoffs: 1, owner: 3, carryover: 3, ai: 1 } });
if (tie.lead?.bottleneck !== "handoffs") {
  errors.push("validateLead must break ties toward process buckets before AI");
}
const cases = [
  [{ email: "not-an-email", scores }, "invalid_email"],
  [{ email: "a@b.co", scores: { ...scores, ai: 7 } }, "invalid_scores"],
  [{ email: "a@b.co", scores: { leads: 1 } }, "invalid_scores"],
  [{ email: "a@b.co", scores, website: "http://spam" }, "spam"],
  [null, "invalid_body"],
];
for (const [body, expected] of cases) {
  const result = validateLead(body);
  if (result.error !== expected) {
    errors.push(`validateLead(${JSON.stringify(body)}) should fail with ${expected}`);
  }
}

if (errors.length) {
  console.error("Checkup checks failed:\n- " + errors.join("\n- "));
  process.exit(1);
}

console.log("OK: Systems and AI Readiness Checkup captures email, saves leads, and prints a 1-page score.");
