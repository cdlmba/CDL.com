import { redirectIfNeeded, withHsts } from "./scripts/canonical-host.mjs";
import { CHECKUP_PATH, handleCheckupLead } from "./scripts/checkup-lead.mjs";
import {
  SPRINT_INTAKE_PAGE_PREFIX,
  SPRINT_INTAKE_PATH,
  handleSprintIntake,
} from "./scripts/sprint-intake.mjs";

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
    contentType.includes("text/xml") ||
    contentType.includes("application/json")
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

export default {
  async fetch(request, env, ctx) {
    const redirected = redirectIfNeeded(request);
    if (redirected) return redirected;

    const { pathname } = new URL(request.url);

    if (pathname === CHECKUP_PATH) {
      return withHsts(request, withSecurityHeaders(await handleCheckupLead(request, env)));
    }

    if (pathname === SPRINT_INTAKE_PATH) {
      return withHsts(request, withSecurityHeaders(await handleSprintIntake(request, env)));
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
    let response = withHsts(
      request,
      withSecurityHeaders(withCacheControl(request, assetResponse)),
    );

    if (
      pathname === SPRINT_INTAKE_PAGE_PREFIX ||
      pathname.startsWith(SPRINT_INTAKE_PAGE_PREFIX + "/")
    ) {
      const headers = new Headers(response.headers);
      headers.set("X-Robots-Tag", "noindex, nofollow");
      response = new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      });
    }

    if (pathname === "/tools/catalog.json") {
      const headers = new Headers(response.headers);
      headers.set("Access-Control-Allow-Origin", "*");
      response = new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      });
    }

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
