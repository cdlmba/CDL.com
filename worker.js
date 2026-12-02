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

export default {
  async fetch(request, env) {
    const redirected = redirectIfNeeded(request);
    if (redirected) return redirected;
    const assetResponse = await env.ASSETS.fetch(request);
    return withHsts(request, withCacheControl(request, assetResponse));
  },
};
