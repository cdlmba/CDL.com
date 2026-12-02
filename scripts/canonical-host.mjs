export const CANONICAL_HOST = "christopherdlynn.com";
export const WWW_HOST = `www.${CANONICAL_HOST}`;
export const HSTS = "max-age=63072000; includeSubDomains; preload";

function isProductionHost(hostname) {
  const host = hostname.toLowerCase();
  return host === CANONICAL_HOST || host === WWW_HOST;
}

export function redirectIfNeeded(request) {
  const url = new URL(request.url);
  if (!isProductionHost(url.hostname)) return null;

  let changed = false;
  if (url.hostname.toLowerCase() === WWW_HOST) {
    url.hostname = CANONICAL_HOST;
    changed = true;
  }
  if (url.protocol === "http:") {
    url.protocol = "https:";
    changed = true;
  }
  if (!changed) return null;

  return new Response(null, {
    status: 301,
    headers: {
      Location: url.href,
      "Strict-Transport-Security": HSTS,
    },
  });
}

export function withHsts(request, response) {
  if (new URL(request.url).hostname.toLowerCase() !== CANONICAL_HOST) {
    return response;
  }
  const headers = new Headers(response.headers);
  headers.set("Strict-Transport-Security", HSTS);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
