# AGENTS.md — ChristopherDLynn.com

Guidance for AI agents working in the `christopherdlynn.com` repository.

## Site Overview

Static HTML and CSS personal brand site with a three-item primary nav (**Work · Home · About**; the CDL wordmark links to `/`, so do not add a separate `/` nav item):

- `/` — Balanced authority hub: unified systems thesis, equal lane choice (`/systems/` and `/dads/`), and **The Margin Method** (written for both work and home). Do not stack CLS sales sections or `$250` pitches onto `/`.
- `/systems/` (**Work**) — Christopher Lynn Systems (CLS, LLC): process architecture and intelligent AI for 5-20 person service and trade shops in Springfield and Southwest Missouri. Lead with 15+ years regulated banking and enterprise delivery authority; keep CTA buttons clean (`Book a Strategy Session`, not discount copy); include `Right fit` / `Not a fit` qualification and a quiet `chris@christopherlynnsystems.com` email fallback; keep the `$1,000` Launch Kit secondary (founding rate for the first two engagements).
- `/dads/` (**Home**) — The Systems Dad (**COO for Families**): 100% free mission and community space solving the pain of not being able to shut off work at home via **The 4:50 Choice**, **Sabbath** (faith-rooted, open to any busy dad regardless of belief), and **936 Saturdays**, with a 3-minute Friday Field Notes CTA. **Never promote the book (*Pick Up Until You Find It*) on the website** — book promotion lives strictly in the newsletter.
- `/about/` (**About**) — Personal story leading into **Integration, Not Balance** (systems + rules enable staying ambitious while remaining a dependable husband, father, and executive) plus Speaking & Workshops. Use `<h1 class="sr-only">About Christopher D. Lynn</h1>` (no visible H1 above the story) and keep CLS pricing pitches out of the story body.
- `/writing/` — Evergreen essays index and `/writing/<slug>/` essay pages (migrated 1:1 from legacy CLS `/blog/<slug>` posts, same slugs). Not in the primary nav; reach it through quiet links on `/systems/`, `/dads/`, `/about/`, and the essay footers. Weekly TSD letters still publish first on Substack Field Notes. Images must be self-hosted (CSP `img-src 'self'`), and Substack share/subscribe chrome stays out. Add every new essay to `sitemap.xml`, `DIRECTORY_PAGES` in `scripts/canonical-host.mjs`, and the `/writing/` index.

No Node runtime or build step for serving; Cloudflare Worker (`wrangler.jsonc`) serves static assets. Analytics runs zero-code via Cloudflare Web Analytics (Automatic Setup).

---

## Brand Voice — Single Source of Truth (`control-tower`)

`cdlmba/control-tower` is the **canonical source of truth** for all Christopher D. Lynn brand voice, tone, and writing rules. **Do not invent a second or parallel banned-word list here.**

For any copy work in this repo, follow the routing map in `control-tower/sops/brand-voice-ssot.md`:

- **Static web copy (this site):**
  1. `identity/personal-voice.md`
  2. `infrastructure/web-and-checkout.md`
  3. Brand `brand-voice.md` (`businesses/cls/brand-voice.md` for `/systems`, `businesses/tsd/brand-voice.md` for `/dads`)
  4. `rules/05-ai-writing-tells.md`
- **Social / channel copy (X, LinkedIn, DadOps):**
  1. `identity/personal-voice.md`
  2. `.agents/AGENTS.md` (platform persona + NO-BS gate)
  3. `.agents/skills/social-copy-filter/SKILL.md`
  4. `.agents/skills/humanize/SKILL.md`
  5. `rules/05-ai-writing-tells.md`

Defer to `control-tower/rules/05-ai-writing-tells.md` and `.agents/AGENTS.md` for AI-tell checks and channel-specific deltas.

---

## Writing Guardrails (Ported from `control-tower/.cursor/rules/00-global-guardrails.mdc`)

- **No throat-clearing:** Cut "In today's fast-paced world," "Let's dive in," "Here's the thing," and generic "Imagine this" openers that are not the DadOps bookend.
- **DadOps exception:** The "Imagine this / Imagine that" bookend (DadOps Rule 19) is allowed when used as that deliberate frame. Do not ban it as throat-clearing.
- **Concrete over abstract:** Prefer numbers, tools, timestamps, and physical objects over vague adjectives.
- **No fabricated stories:** Never invent personal anecdotes, client quotes, or statistics. If a proof point is missing, insert `[INSERT EXAMPLE: brief description of what's needed]` or `[NEEDED FROM AUTHOR]`.
- **Short paragraphs:** Keep web and email prose to **1–3 sentences max** per paragraph.
- **Declarative over hedging:** Write with direct commitment ("The system works," not "may help you achieve").
- **Preserve author-supplied examples:** When running AI-tell audits (`05-ai-writing-tells.md`), keep user-authored stories and analogies intact (e.g., the Mountain Dew / 37-page brief example); only strip unprompted AI tells (negative parallelisms, rule-of-three triads, em-dashes, consultant buzzwords).
- **Audience-matched proof:** Write proof for nontechnical owners of 5–20 person local businesses (jobs not falling through texts, hours reclaimed), not developer changelogs (`Linear`, `Cursor`, or monospace `Outcome:` rows).

---

## Design & Technical Guardrails

- **Typography:** `Libre Baskerville` on headings; `Geist` on body and UI.
- **Theme:** `html[data-theme="light"|"dark"]` swaps CSS custom properties in `css/styles.css`.
- **Layout:** Primary text blocks max `720px`; section gap `80px` on desktop.
- **Path accents:** `4px` left border — `/systems` uses `--accent-primary` (pine), `/dads` uses `--accent-secondary` (brass).
- **Focus:** `:focus-visible` uses `--border-focus`.
- **Visual SSOT (`DESIGN.md`):** Follow `DESIGN.md` (no dual-stacked card labels/eyebrows, no pill badges or numbered `01`/`02` chips, `1–3` sentence paragraphs, `3.25rem` desktop wordmark, pine `#2f4f3e` primary buttons in both light and dark modes).
- **Sister-domain redirects (Option A):** `thesystemsdad.com/` → `/dads/` and `christopherlynnsystems.com/` → `/systems/` (`301` at root only); deep routes on both sister domains remain `200 OK`.
- **Header CLS & CSS cache parity:** Keep inline critical `.site-wordmark` sizing (`height: 3.25rem; max-width: min(19rem, 100%)`) and the `/css/styles.css?v=...` cache-busting query identical across the HTML files that carry the shared header (`index.html`, `systems/`, `systems/booking/`, `systems/checkup/`, `systems/map-the-handoff/`, `dads/`, `about/`, `for-ai/`, `writing/`, `404.html`).
- **Agent discovery (`robots.txt` & `llms.txt`):** Keep root `robots.txt` and `llms.txt` updated when adding or changing pages or offers (never include book links in `llms.txt`).

---

## Verification

Before finishing any edit, run the repo verification suite:

```bash
npm test
```

This runs all `scripts/check-*.mjs` checks (`check-tokens.mjs`, `check-home.mjs`, `check-pages.mjs`, `check-placeholders.mjs`, `check-stack.mjs`, `check-a11y.mjs`, `check-availability.mjs`, `check-checkup.mjs`, `check-writing.mjs`), including `llms.txt` presence.

After `npm test` passes:
- Deploy static updates with `npx wrangler deploy` (requires network access outside the sandbox on Windows).
- Log meaningful site updates in Linear under project `ChristopherDLynn.com` (`P-CHR-9`, team `CHR`).
