# christopherdlynn.com

Personal brand site for [christopherdlynn.com](https://christopherdlynn.com).

Static HTML and CSS. Two paths: `/systems` and `/dads`. Served as a folder — no Node runtime, no compile step.

## Run locally

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Or `npm run dev`. Open [http://127.0.0.1:8080](http://127.0.0.1:8080).

```bash
npm test         # token, page, and stack checks (Node only; no install)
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

`tailscale serve status` / `tailscale funnel status` shows the hostname. Funnel requires MagicDNS, HTTPS certs, and a funnel node attribute in the tailnet policy. Custom domain wiring for christopherdlynn.com is tracked in Linear CHR-80.

## Locked design

- **Type:** Libre Baskerville on headings; Geist on body and UI
- **Theme:** `html[data-theme="light"|"dark"]` swaps the CSS custom properties in `css/styles.css`
- **Layout:** primary text blocks max 720px; section gap 80px on desktop
- **Focus:** `:focus-visible` uses `--border-focus`
- **Paths:** 4px left border — Systems `--accent-primary` (pine), Dads `--accent-secondary` (brass)

## Domain

Production target: `christopherdlynn.com` (HTTPS). Deploy wiring is tracked in Linear CHR-80.
