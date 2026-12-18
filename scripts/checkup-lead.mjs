// Saves Systems and AI Readiness Checkup results (email + score) to KV.
// Imported by worker.js; scripts/ is excluded from public assets.

export const CHECKUP_PATH = "/api/checkup";
export const CHECKUP_BUCKETS = ["leads", "handoffs", "owner", "carryover", "ai"];
const BUCKET_MAX = 6;
const MAX_BODY_BYTES = 4096;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function cleanText(value, max) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
}

// Returns { lead } on success or { error } with a short reason.
export function validateLead(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "invalid_body" };
  }
  // Honeypot: real visitors never see or fill this field.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return { error: "spam" };
  }

  const email = cleanText(body.email, 254).toLowerCase();
  if (!EMAIL_RE.test(email)) return { error: "invalid_email" };

  const scores = {};
  let total = 0;
  for (const bucket of CHECKUP_BUCKETS) {
    const value = body.scores ? body.scores[bucket] : undefined;
    if (!Number.isInteger(value) || value < 0 || value > BUCKET_MAX) {
      return { error: "invalid_scores" };
    }
    scores[bucket] = value;
    total += value;
  }

  // Recompute the score server-side so stored results match the answers.
  const score = Math.round((total / (CHECKUP_BUCKETS.length * BUCKET_MAX)) * 100);
  let bottleneck = CHECKUP_BUCKETS[0];
  for (const bucket of CHECKUP_BUCKETS) {
    if (scores[bucket] < scores[bottleneck]) bottleneck = bucket;
  }

  return {
    lead: {
      email,
      business: cleanText(body.business, 120),
      score,
      bottleneck,
      scores,
    },
  };
}

function json(status, payload) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}

export async function handleCheckupLead(request, env) {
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

  const { lead, error } = validateLead(body);
  if (error === "spam") return json(200, { ok: true });
  if (error) return json(400, { ok: false, error });

  if (!env.CHECKUP_LEADS) {
    console.error("checkup: CHECKUP_LEADS KV binding is missing");
    return json(503, { ok: false, error: "storage_unavailable" });
  }

  const submittedAt = new Date().toISOString();
  const record = { ...lead, submittedAt, source: CHECKUP_PATH };
  const key = `lead:${submittedAt}:${crypto.randomUUID()}`;
  await env.CHECKUP_LEADS.put(key, JSON.stringify(record), {
    metadata: { email: lead.email, score: lead.score, bottleneck: lead.bottleneck },
  });
  console.log(
    JSON.stringify({ event: "checkup_lead", score: lead.score, bottleneck: lead.bottleneck }),
  );

  return json(201, { ok: true, score: lead.score, bottleneck: lead.bottleneck });
}
