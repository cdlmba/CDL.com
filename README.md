# christopherdlynn.com

Personal brand site for [christopherdlynn.com](https://christopherdlynn.com).

Static HTML and CSS. Two paths: `/systems` and `/dads`. Served as a folder — no Node runtime, no compile step.

## Run locally

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Or `npm run dev`. Open [http://127.0.0.1:8080](http://127.0.0.1:8080).

```bash
npm test         # token, page, stack, and availability checks (Node only; no install)
npm run test:live  # DNS, TLS, www→apex, HTTPS, and sister-domain link probes
npm run build    # same checks; the script Cloudflare Workers Builds runs
```

## Deploy with Tailscale

`index.html` is at the repository root so GitHub and GitHub Pages can find it. Production is the Cloudflare Worker `cdl-com` (christopherdlynn.com), configured in `wrangler.jsonc`.

From the repo root, on a machine already on your tailnet:

```bash
# Tailnet only (HTTPS on your machine.ts.net)
sudo tailscale serve .

# Public internet (same URL, Funnel)
sudo tailscale funnel .
```

Add `--bg` to keep the share running after the command exits:

```bash
sudo tailscale funnel --bg .
```

`tailscale serve status` / `tailscale funnel status` shows the hostname. Funnel requires MagicDNS, HTTPS certs, and a funnel node attribute in the tailnet policy.

## Checkup leads

`/systems/checkup/` asks for an email before it shows the score, then posts the email, optional business name, and area scores to `/api/checkup`. `worker.js` saves each submission to the `CHECKUP_LEADS` KV namespace (Wrangler creates it on the first deploy).

```bash
npx wrangler kv key list --binding CHECKUP_LEADS --remote          # list leads (email, score, bottleneck in metadata)
npx wrangler kv key get --binding CHECKUP_LEADS --remote "<key>"   # full record
```

## Locked design

- **Type:** Libre Baskerville on headings; Geist on body and UI
- **Theme:** `html[data-theme="light"|"dark"]` swaps the CSS custom properties in `css/styles.css`
- **Layout:** primary text blocks max 720px; section gap 80px on desktop
- **Focus:** `:focus-visible` uses `--border-focus`
- **Paths:** 4px left border — Systems `--accent-primary` (pine), Dads `--accent-secondary` (brass)

## Domain

Production is `christopherdlynn.com` over HTTPS. `worker.js` 301s `www.christopherdlynn.com` and `http://` to the apex. Workers Builds attaches both hostnames as custom domains from `wrangler.jsonc`. Sister sites `christopherlynnsystems.com` and `thesystemsdad.com` stay on their own zones; this site links out to both.
