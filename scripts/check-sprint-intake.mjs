import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DIRECTORY_PAGES } from "./canonical-host.mjs";
import {
  SPRINT_INTAKE_FROM,
  SPRINT_INTAKE_PAGE_PREFIX,
  SPRINT_INTAKE_PATH,
  SPRINT_INTAKE_SECTIONS,
  SPRINT_INTAKE_TO,
  buildIntakeEmailHtml,
  buildIntakeEmailText,
  buildRawMimeMessage,
  handleSprintIntake,
  validateSprintIntake,
} from "./sprint-intake.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");
const errors = [];

const page = read("systems/sprint-intake/index.html");
const home = read("index.html");
const worker = read("worker.js");
const sitemap = read("sitemap.xml");
const llms = read("llms.txt");

// Unlisted & SEO hygiene
if (!page.includes('<meta name="robots" content="noindex, nofollow" />')) {
  errors.push("systems/sprint-intake/index.html must include noindex, nofollow robots meta");
}
if (sitemap.includes("/systems/sprint-intake")) {
  errors.push("/systems/sprint-intake must NOT be listed in sitemap.xml");
}
if (llms.includes("/systems/sprint-intake")) {
  errors.push("/systems/sprint-intake must NOT be listed in llms.txt");
}
if (DIRECTORY_PAGES.some((p) => p.includes("sprint-intake"))) {
  errors.push("/systems/sprint-intake must NOT be listed in DIRECTORY_PAGES");
}

// CSS cache parity
const cssVersion = (home.match(/\/css\/styles\.css\?v=[\w-]+/) || [])[0];
if (!cssVersion || !page.includes(cssVersion)) {
  errors.push(`systems/sprint-intake/index.html must match home CSS version (${cssVersion})`);
}

// Copy invariants
if (/\bplaceholder\b/i.test(page)) {
  errors.push('systems/sprint-intake/index.html must not contain the literal word "placeholder"');
}
if (page.includes("\u2014") || /&mdash;/i.test(page)) {
  errors.push("systems/sprint-intake/index.html must not contain em-dashes");
}
if (/color:\s*var\(--text-muted\)/.test(page)) {
  errors.push("systems/sprint-intake/index.html must not use --text-muted for text color");
}

// Form fields & Battle Plan mapping
for (const field of ["name", "email", "q1", "q2", "q3", "q4", "q5"]) {
  if (!page.includes(`name="${field}"`)) {
    errors.push(`systems/sprint-intake/index.html is missing field name="${field}"`);
  }
}
if (!page.includes('"/api/sprint-intake"')) {
  errors.push("systems/sprint-intake/index.html must POST to /api/sprint-intake");
}
for (const marker of [
  "Primary Friction Point",
  "Operational Cost",
  "Eliminate Before Automating",
  "Completed Deliverable",
  "Access &amp; Guardrails",
]) {
  if (!page.includes(marker)) {
    errors.push(`systems/sprint-intake/index.html must reference Battle Plan section: ${marker}`);
  }
}

// Worker & Wrangler config
if (!worker.includes("SPRINT_INTAKE_PATH") || !worker.includes("handleSprintIntake")) {
  errors.push("worker.js must route SPRINT_INTAKE_PATH to handleSprintIntake");
}
if (!worker.includes("SPRINT_INTAKE_PAGE_PREFIX") || !worker.includes("noindex, nofollow")) {
  errors.push("worker.js must add X-Robots-Tag: noindex, nofollow for /systems/sprint-intake");
}
for (const config of ["wrangler.jsonc", "site/wrangler.jsonc"]) {
  const text = read(config);
  if (!text.includes('"binding": "CHECKUP_LEADS"')) {
    errors.push(`${config} must bind CHECKUP_LEADS`);
  }
  if (!text.includes('"name": "INTAKE_EMAIL"')) {
    errors.push(`${config} must bind INTAKE_EMAIL`);
  }
}

// Unit tests: validateSprintIntake
const validBody = {
  name: " Jane Doe ",
  email: " Jane@Example.com ",
  business: "Acme HVAC",
  session_id: "cs_test_123",
  q1: "Quotes stuck in texts\nsecond line",
  q2: "6 hours a week",
  q3: "Jobber and Gmail",
  q4: "One shared quote follow-up list",
  q5: "https://example.com/demo (do not touch billing)",
};
const ok = validateSprintIntake(validBody);
if (
  ok.error ||
  ok.intake.name !== "Jane Doe" ||
  ok.intake.email !== "jane@example.com" ||
  ok.intake.sessionId !== "cs_test_123" ||
  ok.intake.battlePlan.primaryFrictionPoint !== "Quotes stuck in texts\nsecond line"
) {
  errors.push("validateSprintIntake must normalize valid payloads and preserve newlines");
}
if (validateSprintIntake({ ...validBody, website: "http://spam" }).error !== "spam") {
  errors.push("validateSprintIntake must catch honeypot spam");
}
if (validateSprintIntake({ ...validBody, name: "  " }).error !== "invalid_name") {
  errors.push("validateSprintIntake must reject blank name");
}
if (validateSprintIntake({ ...validBody, email: "bad" }).error !== "invalid_email") {
  errors.push("validateSprintIntake must reject invalid email");
}
for (const q of ["q1", "q2", "q3", "q4", "q5"]) {
  if (validateSprintIntake({ ...validBody, [q]: "" }).error !== `missing_${q}`) {
    errors.push(`validateSprintIntake must reject missing ${q}`);
  }
}
if (validateSprintIntake(null).error !== "invalid_body") {
  errors.push("validateSprintIntake must reject non-object body");
}

// Unit tests: email builders
const emailText = buildIntakeEmailText(ok.intake, "2026-12-31T06:30:00.000Z", "id-1");
if (!emailText.includes(SPRINT_INTAKE_SECTIONS.q1) || !emailText.includes("cs_test_123")) {
  errors.push("buildIntakeEmailText must include Battle Plan section labels and Stripe session ID");
}
const emailHtml = buildIntakeEmailHtml(
  { ...ok.intake, name: "<script>alert(1)</script>" },
  "2026-12-31T06:30:00.000Z",
  "id-1",
);
if (emailHtml.includes("<script>") || !emailHtml.includes("&lt;script&gt;")) {
  errors.push("buildIntakeEmailHtml must escape HTML in user inputs");
}
const rawMime = buildRawMimeMessage({
  from: SPRINT_INTAKE_FROM,
  to: SPRINT_INTAKE_TO,
  replyTo: "jane@example.com\r\nBcc:evil@example.com",
  subject: "Test\r\nSubject",
  text: "Line 1\nLine 2",
  id: "id-1",
});
if (rawMime.includes("\r\nBcc:")) {
  errors.push("buildRawMimeMessage must sanitize CR/LF header injection");
}

// Unit tests: handleSprintIntake
let savedRecord = null;
let sentMessage = null;
const mockEnv = {
  CHECKUP_LEADS: {
    async put(key, value, opts) {
      savedRecord = { key, value: JSON.parse(value), opts };
    },
  },
  INTAKE_EMAIL: {
    async send(msg) {
      sentMessage = msg;
    },
  },
};
const req = new Request(`https://christopherdlynn.com${SPRINT_INTAKE_PATH}`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Origin: "https://christopherdlynn.com",
  },
  body: JSON.stringify(validBody),
});
const res = await handleSprintIntake(req, mockEnv);
const resJson = await res.json();
if (res.status !== 201 || !resJson.ok || !resJson.emailSent || !savedRecord || !sentMessage) {
  errors.push("handleSprintIntake happy path must return 201, save KV, and send email");
}
if (!savedRecord?.key.startsWith("sprint-intake:")) {
  errors.push("handleSprintIntake must store KV records under sprint-intake: prefix");
}
if (SPRINT_INTAKE_PAGE_PREFIX !== "/systems/sprint-intake") {
  errors.push("SPRINT_INTAKE_PAGE_PREFIX must be /systems/sprint-intake");
}

// Error handling: failing email send still returns 201 with emailSent: false
const resEmailFail = await handleSprintIntake(
  new Request(`https://christopherdlynn.com${SPRINT_INTAKE_PATH}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(validBody),
  }),
  {
    CHECKUP_LEADS: mockEnv.CHECKUP_LEADS,
    INTAKE_EMAIL: {
      async send() {
        throw new Error("simulated send failure");
      },
    },
  },
);
const resEmailFailJson = await resEmailFail.json();
if (resEmailFail.status !== 201 || !resEmailFailJson.ok || resEmailFailJson.emailSent !== false) {
  errors.push("handleSprintIntake must return 201 with emailSent: false if email send fails after KV save");
}

if (errors.length) {
  console.error("Sprint intake checks failed:\n- " + errors.join("\n- "));
  process.exit(1);
}

console.log("OK: Sprint intake page is unlisted, mapped to Battle Plan sections, validates inputs, saves to KV, and sends email.");
