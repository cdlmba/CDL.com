// Saves Q1 Operations Reset Sprint 5-question async intake submissions to KV
// and emails a formatted summary to Christopher via Cloudflare Email Routing.
// Imported by worker.js; scripts/ is excluded from public assets.

export const SPRINT_INTAKE_PATH = "/api/sprint-intake";
export const SPRINT_INTAKE_PAGE_PREFIX = "/systems/sprint-intake";
export const SPRINT_INTAKE_FROM = "intake@christopherlynnsystems.com";
export const SPRINT_INTAKE_TO = "christopher.d.lynn@gmail.com";

export const SPRINT_INTAKE_SECTIONS = {
  q1: "§1 - Primary Friction Point",
  q2: "§1 - Operational Cost",
  q3: "§1 - Eliminate Before Automating & §2 - Build",
  q4: "§2 - Completed Deliverable",
  q5: "§2 - Access & Guardrails",
};

const MAX_BODY_BYTES = 24576;
const MAX_ANSWER_LENGTH = 3000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function cleanLine(value, max) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
}

function cleanMultiline(value, max) {
  if (typeof value !== "string") return "";
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .trim()
    .slice(0, max);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeHeaderValue(value) {
  return String(value ?? "").replace(/[\r\n]+/g, " ").trim();
}

function json(status, payload) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

// Returns { intake } on success or { error } with a short reason.
export function validateSprintIntake(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "invalid_body" };
  }
  // Honeypot: real visitors never see or fill this field.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return { error: "spam" };
  }

  const name = cleanLine(body.name, 120);
  if (!name) return { error: "invalid_name" };

  const email = cleanLine(body.email, 254).toLowerCase();
  if (!EMAIL_RE.test(email)) return { error: "invalid_email" };

  const business = cleanLine(body.business, 120);
  const sessionId = cleanLine(body.session_id ?? body.sessionId, 160);

  const answers = {};
  for (const key of ["q1", "q2", "q3", "q4", "q5"]) {
    const cleaned = cleanMultiline(body[key], MAX_ANSWER_LENGTH);
    if (!cleaned) return { error: `missing_${key}` };
    answers[key] = cleaned;
  }

  return {
    intake: {
      name,
      email,
      business,
      sessionId,
      answers,
      battlePlan: {
        primaryFrictionPoint: answers.q1,
        operationalCost: answers.q2,
        eliminateAndBuildTools: answers.q3,
        completedDeliverable: answers.q4,
        accessAndGuardrails: answers.q5,
      },
    },
  };
}

export function buildIntakeEmailText(intake, submittedAt, id) {
  const lines = [
    "Q1 Operations Reset - Async Intake Submission",
    `Reference ID: ${id}`,
    `Submitted At: ${submittedAt}`,
    `Name: ${intake.name}`,
    `Email: ${intake.email}`,
  ];
  if (intake.business) lines.push(`Business: ${intake.business}`);
  if (intake.sessionId) lines.push(`Stripe Session ID: ${intake.sessionId}`);
  lines.push("");
  lines.push(`Q1 (${SPRINT_INTAKE_SECTIONS.q1}):`);
  lines.push(intake.answers.q1);
  lines.push("");
  lines.push(`Q2 (${SPRINT_INTAKE_SECTIONS.q2}):`);
  lines.push(intake.answers.q2);
  lines.push("");
  lines.push(`Q3 (${SPRINT_INTAKE_SECTIONS.q3}):`);
  lines.push(intake.answers.q3);
  lines.push("");
  lines.push(`Q4 (${SPRINT_INTAKE_SECTIONS.q4}):`);
  lines.push(intake.answers.q4);
  lines.push("");
  lines.push(`Q5 (${SPRINT_INTAKE_SECTIONS.q5}):`);
  lines.push(intake.answers.q5);
  return lines.join("\n");
}

export function buildIntakeEmailHtml(intake, submittedAt, id) {
  const row = (label, value) =>
    `<div style="margin:0 0 14px 0;"><div style="font-weight:600;color:#1b1a17;margin-bottom:4px;">${escapeHtml(label)}</div><div style="white-space:pre-wrap;color:#3f3c35;border-left:3px solid #2f4f3e;padding:6px 10px;background:#f6f3ec;">${escapeHtml(value)}</div></div>`;

  const meta = [
    `<p style="margin:0 0 4px 0;"><strong>Reference ID:</strong> ${escapeHtml(id)}</p>`,
    `<p style="margin:0 0 4px 0;"><strong>Submitted At:</strong> ${escapeHtml(submittedAt)}</p>`,
    `<p style="margin:0 0 4px 0;"><strong>Name:</strong> ${escapeHtml(intake.name)}</p>`,
    `<p style="margin:0 0 4px 0;"><strong>Email:</strong> ${escapeHtml(intake.email)}</p>`,
  ];
  if (intake.business) {
    meta.push(`<p style="margin:0 0 4px 0;"><strong>Business:</strong> ${escapeHtml(intake.business)}</p>`);
  }
  if (intake.sessionId) {
    meta.push(`<p style="margin:0 0 4px 0;"><strong>Stripe Session ID:</strong> ${escapeHtml(intake.sessionId)}</p>`);
  }

  return [
    `<div style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;font-size:15px;line-height:1.5;color:#1b1a17;max-width:640px;">`,
    `<h2 style="margin:0 0 12px 0;font-size:20px;">Q1 Operations Reset - Async Intake</h2>`,
    `<div style="margin:0 0 18px 0;padding:10px 12px;background:#efebe2;border:1px solid #d8d2c4;">${meta.join("")}</div>`,
    row(`Q1 (${SPRINT_INTAKE_SECTIONS.q1})`, intake.answers.q1),
    row(`Q2 (${SPRINT_INTAKE_SECTIONS.q2})`, intake.answers.q2),
    row(`Q3 (${SPRINT_INTAKE_SECTIONS.q3})`, intake.answers.q3),
    row(`Q4 (${SPRINT_INTAKE_SECTIONS.q4})`, intake.answers.q4),
    row(`Q5 (${SPRINT_INTAKE_SECTIONS.q5})`, intake.answers.q5),
    `</div>`,
  ].join("");
}

export function buildRawMimeMessage({ from, to, replyTo, subject, text, id }) {
  const safeFrom = sanitizeHeaderValue(from);
  const safeTo = sanitizeHeaderValue(to);
  const safeReplyTo = sanitizeHeaderValue(replyTo);
  const safeSubject = sanitizeHeaderValue(subject);
  const safeId = sanitizeHeaderValue(id || Date.now());
  const headers = [
    `From: ${safeFrom}`,
    `To: ${safeTo}`,
  ];
  if (safeReplyTo) headers.push(`Reply-To: ${safeReplyTo}`);
  headers.push(
    `Subject: ${safeSubject}`,
    `Message-ID: <sprint-intake-${safeId}@christopherlynnsystems.com>`,
    `MIME-Version: 1.0`,
    `Content-Type: text/plain; charset=utf-8`,
    `Content-Transfer-Encoding: 8bit`,
  );
  const body = String(text ?? "").replace(/\r?\n/g, "\r\n");
  return `${headers.join("\r\n")}\r\n\r\n${body}`;
}

export async function handleSprintIntake(request, env) {
  if (request.method !== "POST") {
    return new Response(null, { status: 405, headers: { Allow: "POST" } });
  }

  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin) {
    return json(403, { ok: false, error: "forbidden_origin" });
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return json(413, { ok: false, error: "too_large" });
  }

  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return json(400, { ok: false, error: "invalid_json" });
  }

  const { intake, error } = validateSprintIntake(body);
  if (error === "spam") return json(200, { ok: true });
  if (error) return json(400, { ok: false, error });

  if (!env.CHECKUP_LEADS) {
    console.error("sprint-intake: CHECKUP_LEADS KV binding is missing");
    return json(503, { ok: false, error: "storage_unavailable" });
  }

  const submittedAt = new Date().toISOString();
  const id = crypto.randomUUID();
  const record = {
    id,
    submittedAt,
    source: SPRINT_INTAKE_PATH,
    ...intake,
  };
  const key = `sprint-intake:${submittedAt}:${id}`;
  await env.CHECKUP_LEADS.put(key, JSON.stringify(record), {
    metadata: {
      type: "sprint_intake",
      name: intake.name,
      email: intake.email,
      business: intake.business,
      sessionId: intake.sessionId,
      submittedAt,
    },
  });

  let emailSent = false;
  if (env.INTAKE_EMAIL && typeof env.INTAKE_EMAIL.send === "function") {
    const subject = `Sprint Intake: ${sanitizeHeaderValue(intake.business || intake.name)}`;
    const text = buildIntakeEmailText(intake, submittedAt, id);
    const html = buildIntakeEmailHtml(intake, submittedAt, id);
    try {
      await env.INTAKE_EMAIL.send({
        from: SPRINT_INTAKE_FROM,
        to: SPRINT_INTAKE_TO,
        replyTo: intake.email,
        subject,
        text,
        html,
      });
      emailSent = true;
    } catch (firstErr) {
      console.error("sprint-intake: structured send failed, trying raw EmailMessage", firstErr?.message || String(firstErr));
      try {
        const { EmailMessage } = await import("cloudflare:email");
        const rawMime = buildRawMimeMessage({
          from: SPRINT_INTAKE_FROM,
          to: SPRINT_INTAKE_TO,
          replyTo: intake.email,
          subject,
          text,
          id,
        });
        await env.INTAKE_EMAIL.send(new EmailMessage(SPRINT_INTAKE_FROM, SPRINT_INTAKE_TO, rawMime));
        emailSent = true;
      } catch (fallbackErr) {
        console.error("sprint-intake: raw EmailMessage fallback failed", fallbackErr?.message || String(fallbackErr));
      }
    }
  }

  console.log(
    JSON.stringify({
      event: "sprint_intake_submitted",
      id,
      hasSessionId: Boolean(intake.sessionId),
      emailSent,
    }),
  );

  return json(201, { ok: true, id, submittedAt, emailSent });
}
