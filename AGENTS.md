# AGENTS.md — ChristopherDLynn.com

Guidance for AI agents working in the `christopherdlynn.com` repository.

## Site Overview

Static HTML and CSS personal brand site with two primary paths:
- `/systems` — Lead at Work (Enterprise Program Governance & AI Systems, Christopher Lynn Systems)
- `/dads` — Win at Home (The Systems Dad Life OS, Products & Book)
- `/about` — Bio & background

No Node runtime or build step for serving; Cloudflare Worker (`wrangler.jsonc`) serves static assets.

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

---

## Verification

Before finishing any edit, run the repo verification suite:

```bash
npm test
```

This runs all `scripts/check-*.mjs` checks (`check-tokens.mjs`, `check-home.mjs`, `check-pages.mjs`, `check-placeholders.mjs`, `check-stack.mjs`, `check-a11y.mjs`).
