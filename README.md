# christopherdlynn.com

Personal brand site for [christopherdlynn.com](https://christopherdlynn.com).

Next.js (App Router) + TypeScript. Two paths: `/systems` and `/dads`.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm test         # token and type-pairing checks
npm run lint
npm run build    # production build
```

## Locked design

- **Type:** Libre Baskerville on headings; Geist on body and UI
- **Theme:** `html[data-theme="light"|"dark"]` swaps the CSS custom properties in `app/globals.css`
- **Layout:** primary text blocks max 720px; section gap 80px on desktop
- **Focus:** `:focus-visible` uses `--border-focus`
- **Paths:** 4px left border — Systems `--accent-primary` (pine), Dads `--accent-secondary` (brass)

## Domain

Production target: `christopherdlynn.com` (HTTPS). Deploy wiring is tracked in Linear CHR-80.
