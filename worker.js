import { redirectIfNeeded, withHsts } from "./scripts/canonical-host.mjs";

function withCacheControl(request, response) {
  const { pathname } = new URL(request.url);
  let cacheControl = null;

  if (pathname.startsWith("/fonts/")) {
    cacheControl = "public, max-age=31536000, immutable";
  } else if (
    pathname.startsWith("/css/") ||
    pathname.startsWith("/js/") ||
    pathname.startsWith("/images/")
  ) {
    cacheControl = "public, max-age=604800, stale-while-revalidate=2592000";
  } else if (response.headers.get("content-type")?.includes("text/html")) {
    cacheControl = "public, max-age=300, stale-while-revalidate=86400";
  }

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
    "Content-Security-Policy-Report-Only",
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; frame-src 'self' https://tidycal.com https://*.tidycal.com https://cal.com https://*.cal.com https://calendly.com https://*.calendly.com; object-src 'none'; base-uri 'self'; frame-ancestors 'self'",
  );
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async fetch(request, env) {
    const redirected = redirectIfNeeded(request);
    if (redirected) return redirected;
    const assetResponse = await env.ASSETS.fetch(request);
    return withHsts(
      request,
      withSecurityHeaders(withCacheControl(request, assetResponse)),
    );
  },
};
