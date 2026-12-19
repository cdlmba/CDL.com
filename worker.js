import { redirectIfNeeded, withHsts } from "./scripts/canonical-host.mjs";

function cacheControlFor(pathname, contentType) {
  if (pathname.startsWith("/fonts/")) {
    return "public, max-age=31536000, immutable";
  }
  if (
    pathname.startsWith("/css/") ||
    pathname.startsWith("/js/") ||
    pathname.startsWith("/images/")
  ) {
    return "public, max-age=604800, s-maxage=2592000, stale-while-revalidate=2592000";
  }
  if (pathname.startsWith("/downloads/") || contentType.includes("application/pdf")) {
    return "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000";
  }
  if (
    contentType.includes("text/plain") ||
    contentType.includes("application/xml") ||
    contentType.includes("text/xml")
  ) {
    return "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400";
  }
  if (contentType.includes("text/html")) {
    return "public, max-age=0, must-revalidate";
  }
  return null;
}

function withCacheControl(request, response) {
  const { pathname } = new URL(request.url);
  const contentType = response.headers.get("content-type") || "";
  const cacheControl = cacheControlFor(pathname, contentType);

  if (!cacheControl) return response;
  const headers = new Headers(response.headers);
  headers.set("Cache-Control", cacheControl);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function withSecurityHeaders(response) {
  const headers = new Headers(response.headers);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "SAMEORIGIN");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com https://www.googletagmanager.com; connect-src 'self' https://cloudflareinsights.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; frame-src 'self' https://tidycal.com https://*.tidycal.com https://cal.com https://*.cal.com https://calendly.com https://*.calendly.com; object-src 'none'; base-uri 'self'; frame-ancestors 'self'",
  );
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function isCacheableAssetPath(pathname) {
  return (
    pathname.startsWith("/fonts/") ||
    pathname.startsWith("/css/") ||
    pathname.startsWith("/js/") ||
    pathname.startsWith("/images/") ||
    pathname.startsWith("/downloads/")
  );
}

function buildCacheKey(request) {
  const url = new URL(request.url);
  const keepQuery =
    url.pathname.startsWith("/css/") || url.pathname.startsWith("/js/");
  const normalized = keepQuery ? url.origin + url.pathname + url.search : url.origin + url.pathname;
  return new Request(normalized, { method: "GET" });
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const BUCKETS = {
  leads: ["q1", "q2", "q3"],
  handoffs: ["q4", "q5", "q6"],
  owner: ["q7", "q8", "q9"],
  ai: ["q10", "q11", "q12"],
};
const BUCKET_LABELS = {
  leads: "Lead Capture & Quoting",
  handoffs: "Job Handoffs",
  owner: "Owner Dependency & Hours",
  ai: "AI Readiness & Data Boundaries",
};

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function jsonResponse(request, payload, status = 200, extraHeaders = {}) {
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...extraHeaders,
  });
  return withHsts(
    request,
    withSecurityHeaders(
      new Response(JSON.stringify(payload), { status, headers }),
    ),
  );
}

function scoreCheckup(answers) {
  const bucketScores = { leads: 0, handoffs: 0, owner: 0, ai: 0 };
  let total = 0;

  for (const [bucket, keys] of Object.entries(BUCKETS)) {
    for (const key of keys) {
      const val = answers[key];
      bucketScores[bucket] += val;
      total += val;
    }
  }

  const totalScore = Math.round((total / 24) * 100);
  const systemsScore = Math.round(
    ((bucketScores.leads + bucketScores.handoffs + bucketScores.owner) / 18) *
      100,
  );
  const aiScore = Math.round((bucketScores.ai / 6) * 100);

  let tier = "Tight Operation";
  if (totalScore < 40) tier = "Fix Handoffs First";
  else if (totalScore < 70) tier = "Ready for a Focused Pilot";
  else if (totalScore < 90) tier = "Ready to Automate";

  let weakest = "leads";
  let minScore = Infinity;
  for (const key of ["leads", "handoffs", "owner", "ai"]) {
    if (bucketScores[key] < minScore) {
      minScore = bucketScores[key];
      weakest = key;
    }
  }

  return {
    bucketScores,
    totalScore,
    systemsScore,
    aiScore,
    tier,
    weakest,
    bottleneckLabel: BUCKET_LABELS[weakest],
  };
}

async function syncSendFox(env, email, business) {
  if (!env.SENDFOX_ACCESS_TOKEN) return;
  const listId = Number(env.SENDFOX_CLS_LIST_ID || 630660);
  try {
    const res = await fetch("https://sendfox.com/api/contacts", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.SENDFOX_ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        first_name: business || "Checkup Lead",
        lists: Number.isFinite(listId) ? [listId] : [630660],
      }),
    });
    if (!res.ok) {
      console.error(
        JSON.stringify({
          event: "checkup_sendfox_error",
          status: res.status,
        }),
      );
    }
  } catch (err) {
    console.error(
      JSON.stringify({
        event: "checkup_sendfox_error",
        message: err?.message || "unknown",
      }),
    );
  }
}

async function handleCheckupApi(request, env, ctx) {
  if (request.method !== "POST") {
    return jsonResponse(
      request,
      { ok: false, error: "Method not allowed. Use POST." },
      405,
      { Allow: "POST" },
    );
  }

  let body;
  try {
    const raw = await request.text();
    if (raw.length > 16384) {
      return jsonResponse(
        request,
        { ok: false, error: "Request body too large." },
        400,
      );
    }
    body = raw ? JSON.parse(raw) : null;
  } catch {
    return jsonResponse(
      request,
      { ok: false, error: "Invalid JSON request body." },
      400,
    );
  }

  if (!body || typeof body !== "object") {
    return jsonResponse(
      request,
      { ok: false, error: "Request body must be a JSON object." },
      400,
    );
  }

  const honeypot =
    typeof body.website === "string" ? body.website.trim() : "";
  if (honeypot.length > 0) {
    return jsonResponse(request, { ok: true, captured: false }, 200);
  }

  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
    return jsonResponse(
      request,
      { ok: false, error: "Please enter a valid work email address." },
      400,
    );
  }

  const rawBusiness =
    typeof body.business === "string" ? body.business.trim() : "";
  const business = rawBusiness ? rawBusiness.slice(0, 120) : null;

  const rawAnswers = body.answers;
  if (!rawAnswers || typeof rawAnswers !== "object") {
    return jsonResponse(
      request,
      { ok: false, error: "Please answer all 12 checkup questions." },
      400,
    );
  }

  const normalizedAnswers = {};
  for (let i = 1; i <= 12; i += 1) {
    const key = `q${i}`;
    const rawVal = rawAnswers[key];
    const num =
      typeof rawVal === "number"
        ? rawVal
        : typeof rawVal === "string" && rawVal.trim() !== ""
          ? Number(rawVal)
          : NaN;
    if (num !== 0 && num !== 1 && num !== 2) {
      return jsonResponse(
        request,
        { ok: false, error: `Missing or invalid answer for ${key}.` },
        400,
      );
    }
    normalizedAnswers[key] = num;
  }

  const sourcePath =
    typeof body.sourcePath === "string"
      ? body.sourcePath.trim().slice(0, 120)
      : "/systems/checkup/";

  const scored = scoreCheckup(normalizedAnswers);

  let persisted = false;
  if (env.DB) {
    try {
      await env.DB.prepare(
        `INSERT INTO checkup_submissions (
          email, business, total_score, systems_score, ai_score,
          leads_score, handoffs_score, owner_score, ai_bucket_score,
          tier, bottleneck, answers_json, source_path
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
        .bind(
          email,
          business,
          scored.totalScore,
          scored.systemsScore,
          scored.aiScore,
          scored.bucketScores.leads,
          scored.bucketScores.handoffs,
          scored.bucketScores.owner,
          scored.bucketScores.ai,
          scored.tier,
          scored.bottleneckLabel,
          JSON.stringify(normalizedAnswers),
          sourcePath,
        )
        .run();
      persisted = true;
    } catch (err) {
      console.error(
        JSON.stringify({
          event: "checkup_db_error",
          message: err?.message || "unknown",
        }),
      );
    }
  }

  let notified = false;
  if (env.NOTIFY_EMAIL) {
    try {
      const subject = `Checkup: ${scored.totalScore}/100 (${scored.tier}) - ${business || email}`;
      const text = [
        "New Systems & AI Readiness Checkup submission",
        "",
        `Email: ${email}`,
        `Shop / Name: ${business || "(not provided)"}`,
        `Overall Score: ${scored.totalScore} / 100 (${scored.tier})`,
        `Systems Foundation: ${scored.systemsScore}%`,
        `AI Readiness: ${scored.aiScore}%`,
        `#1 Bottleneck: ${scored.bottleneckLabel}`,
        "",
        `Lead Capture & Quoting: ${scored.bucketScores.leads}/6`,
        `Job Handoffs: ${scored.bucketScores.handoffs}/6`,
        `Owner Dependency & Hours: ${scored.bucketScores.owner}/6`,
        `AI Readiness & Data Boundaries: ${scored.bucketScores.ai}/6`,
        "",
        `Answers: ${JSON.stringify(normalizedAnswers)}`,
      ].join("\n");

      const html = `
        <div style="font-family:system-ui,-apple-system,sans-serif;line-height:1.5;color:#1b1a17;">
          <h2 style="margin:0 0 12px;">New Systems &amp; AI Readiness Checkup</h2>
          <p style="margin:0 0 8px;"><strong>Email:</strong> ${escapeHtml(email)}</p>
          <p style="margin:0 0 8px;"><strong>Shop / Name:</strong> ${escapeHtml(business || "(not provided)")}</p>
          <p style="margin:0 0 8px;"><strong>Overall Score:</strong> ${scored.totalScore} / 100 (${escapeHtml(scored.tier)})</p>
          <p style="margin:0 0 8px;"><strong>Systems Foundation:</strong> ${scored.systemsScore}% &middot; <strong>AI Readiness:</strong> ${scored.aiScore}%</p>
          <p style="margin:0 0 12px;"><strong>#1 Bottleneck:</strong> ${escapeHtml(scored.bottleneckLabel)}</p>
          <ul style="margin:0 0 12px;padding-left:20px;">
            <li>Lead Capture &amp; Quoting: ${scored.bucketScores.leads} / 6</li>
            <li>Job Handoffs: ${scored.bucketScores.handoffs} / 6</li>
            <li>Owner Dependency &amp; Hours: ${scored.bucketScores.owner} / 6</li>
            <li>AI Readiness &amp; Data Boundaries: ${scored.bucketScores.ai} / 6</li>
          </ul>
          <p style="margin:0;font-size:12px;color:#5a564c;">Source: ${escapeHtml(sourcePath)}</p>
        </div>
      `;

      await env.NOTIFY_EMAIL.send({
        from: {
          email: "checkup@christopherlynnsystems.com",
          name: "Christopher Lynn Systems",
        },
        to: "christopher.d.lynn@gmail.com",
        replyTo: email,
        subject,
        text,
        html,
      });
      notified = true;
    } catch (err) {
      console.error(
        JSON.stringify({
          event: "checkup_email_error",
          message: err?.message || "unknown",
        }),
      );
    }
  }

  if (env.SENDFOX_ACCESS_TOKEN && ctx && typeof ctx.waitUntil === "function") {
    ctx.waitUntil(syncSendFox(env, email, business));
  }

  console.log(
    JSON.stringify({
      event: "checkup_submission",
      persisted,
      notified,
      totalScore: scored.totalScore,
      systemsScore: scored.systemsScore,
      aiScore: scored.aiScore,
      bottleneck: scored.bottleneckLabel,
    }),
  );

  return jsonResponse(request, {
    ok: true,
    captured: true,
    persisted,
    notified,
    score: scored.totalScore,
    systemsScore: scored.systemsScore,
    aiScore: scored.aiScore,
    tier: scored.tier,
    bottleneck: scored.bottleneckLabel,
    buckets: scored.bucketScores,
  });
}

export default {
  async fetch(request, env, ctx) {
    const redirected = redirectIfNeeded(request);
    if (redirected) return redirected;

    const { pathname } = new URL(request.url);
    if (pathname === "/api/checkup") {
      return handleCheckupApi(request, env, ctx);
    }

    const isCacheableMethod =
      request.method === "GET" || request.method === "HEAD";
    const useEdgeCache = isCacheableMethod && isCacheableAssetPath(pathname);
    const cache = useEdgeCache ? caches.default : null;
    const cacheKey = cache ? buildCacheKey(request) : null;

    if (cache && cacheKey) {
      const cached = await cache.match(cacheKey);
      if (cached) {
        if (request.method === "HEAD") {
          return new Response(null, {
            status: cached.status,
            statusText: cached.statusText,
            headers: cached.headers,
          });
        }
        return cached;
      }
    }

    const assetResponse = await env.ASSETS.fetch(request);
    const response = withHsts(
      request,
      withSecurityHeaders(withCacheControl(request, assetResponse)),
    );

    if (
      cache &&
      cacheKey &&
      request.method === "GET" &&
      response.status === 200 &&
      response.headers.has("Cache-Control")
    ) {
      ctx.waitUntil(cache.put(cacheKey, response.clone()));
    }

    return response;
  },
};
