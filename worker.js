import { redirectIfNeeded, withHsts } from "./scripts/canonical-host.mjs";

export default {
  async fetch(request, env) {
    const redirected = redirectIfNeeded(request);
    if (redirected) return redirected;
    return withHsts(request, await env.ASSETS.fetch(request));
  },
};
