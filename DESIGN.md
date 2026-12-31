---
name: Christopher D. Lynn
description: Personal authority hub and brand router for christopherdlynn.com — warm paper light ground and deep charcoal-pine dark ground, Libre Baskerville + Geist + Geist Mono, with pine (/systems) and brass (/dads) path accents.
version: alpha
domain: christopherdlynn.com
css_hook: html[data-theme="light"|"dark"]

colors:
  # Light theme (default — :root, [data-theme="light"])
  background: "#f6f3ec"
  surface: "#efebe2"
  surface-elevated: "#fffdf8"
  text-primary: "#1b1a17"
  text-secondary: "#5a564c"
  text-muted: "#8a8578"
  accent: "#2f4f3e"                # pine (--accent-primary, /systems path)
  accent-hover: "#2f4f3e"
  accent-soft: "rgba(47, 79, 62, 0.1)"
  gold: "#a67c2d"                  # brass (--accent-secondary, /dads path)
  border: "#d8d2c4"
  border-focus: "#2f4f3e"
  on-accent: "#f6f3ec"
  shadow: "0 1px 0 rgba(27, 26, 23, 0.04)"

  # Dark theme ([data-theme="dark"])
  dark:
    background: "#121411"
    surface: "#1c1f1a"
    surface-elevated: "#262a24"
    text-primary: "#f1ece3"
    text-secondary: "#b7b2a6"
    text-muted: "#8a8578"
    accent: "#a8c4b0"              # pine, lifted for WCAG AA contrast
    accent-soft: "rgba(168, 196, 176, 0.12)"
    gold: "#c9a24a"                # brass, lifted for WCAG AA contrast
    gold-soft: "rgba(201, 162, 74, 0.14)"
    border: "#3a3e36"
    border-focus: "#a8c4b0"
    on-accent: "#121411"
    shadow: "0 1px 0 rgba(0, 0, 0, 0.35)"

typography:
  display:
    fontFamily: "\"Libre Baskerville\", Georgia, \"Times New Roman\", serif"
    fontWeight: 700
    letterSpacing: "-0.015em"
  heading:
    fontFamily: "\"Libre Baskerville\", Georgia, \"Times New Roman\", serif"
    fontWeight: 700
  body:
    fontFamily: "\"Geist\", system-ui, -apple-system, \"Segoe UI\", sans-serif"
    fontWeight: 400
  body-medium:
    fontFamily: "\"Geist\", system-ui, -apple-system, \"Segoe UI\", sans-serif"
    fontWeight: 500
  caption:
    fontFamily: "\"Geist\", system-ui, -apple-system, \"Segoe UI\", sans-serif"
    fontWeight: 400
  mono:
    fontFamily: "\"Geist Mono\", ui-monospace, \"Cascadia Code\", Menlo, Consolas, monospace"

spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
  xxl: 64px
  section: 80px                    # 5rem desktop (48px / 3rem on <768px)

rounded:
  sm: 4px
  md: 4px
  lg: 4px
  pill: 4px                        # UI controls/cards use 4px; portrait & social links use 50%
---

# ChristopherDLynn.com Design System

Shared contract (Krug/Norman, trim bans, load order): `control-tower/infrastructure/design-system.md`.

Brand voice and copy rules live in `control-tower` (`sops/brand-voice-ssot.md`, `identity/personal-voice.md`, `rules/05-ai-writing-tells.md`) and `AGENTS.md`. This file is visual and mirrors the live tokens in `css/styles.css`.

## Overview

`ChristopherDLynn.com` is the unified personal authority hub and brand router for Christopher D. Lynn. It sits above the two operating brands without blending them:

- **`/systems` → Christopher Lynn Systems (CLS):** Process Architecture & AI Acceleration consulting (`--accent-primary`, pine).
- **`/dads` → The Systems Dad (TSD):** Practical household rhythms and the weekly Work Mode; Home Mode newsletter for working fathers (`--accent-secondary`, brass).
- **`/about`:** Personal bio, enterprise program management background, and operating philosophy.

The site is static HTML and CSS served via Cloudflare Worker (`wrangler.jsonc`) with self-hosted `woff2` fonts and zero build step.

## Colors

Theme is switched only via `html[data-theme="light"|"dark"]` in `css/styles.css` (persisted by `js/theme.js`).

### Light Theme (Default)

- **Background / Ground:** `#f6f3ec` (warm paper)
- **Surface:** `#efebe2`
- **Surface Elevated:** `#fffdf8`
- **Text:** `#1b1a17` primary, `#5a564c` secondary, `#8a8578` muted
- **Borders:** `#d8d2c4` hairline; `#2f4f3e` for `:focus-visible` (`--border-focus`)
- **Path Accents:** Pine `#2f4f3e` (`--accent-primary`) for `/systems`; Brass `#a67c2d` (`--accent-secondary`) for `/dads`
- **Soft Tints:** `rgba(47, 79, 62, 0.1)` (`--accent-primary-soft`), `rgba(166, 124, 45, 0.12)` (`--accent-secondary-soft`)
- **On-Accent Text:** `#f6f3ec`

### Dark Theme

- **Background / Ground:** `#121411`
- **Surface:** `#1c1f1a`
- **Surface Elevated:** `#262a24`
- **Text:** `#f1ece3` primary, `#b7b2a6` secondary, `#8a8578` muted
- **Borders:** `#3a3e36` hairline; `#a8c4b0` for `:focus-visible` (`--border-focus`)
- **Path Accents:** Pine `#a8c4b0` (`--accent-primary`), Brass `#c9a24a` (`--accent-secondary`) — lifted for WCAG AA contrast
- **Soft Tints:** `rgba(168, 196, 176, 0.12)` (`--accent-primary-soft`), `rgba(201, 162, 74, 0.14)` (`--accent-secondary-soft`)
- **On-Accent Text:** `#121411`

## Typography

All fonts are self-hosted in `/fonts/` (`font-display: swap`) — never load `fonts.googleapis.com` on the critical path:

- **Headings (`--font-heading`):** `Libre Baskerville` (400, 400 italic, 700)
- **Body & UI (`--font-body`):** `Geist` (400, 500), `1.125rem` base body size, `~65ch` prose measure
- **Technical / Metadata (`--font-mono`):** `Geist Mono` (400)

## Layout & Spacing

- **Primary text blocks:** `--content-max: 45rem` (`720px` at 16px root)
- **Wide multi-column bands:** `--layout-max: 62rem` (`992px` at 16px root) via `.wide-block`
- **Section rhythm:** `--section-gap: 5rem` (`80px` desktop, `3rem` / `48px` below `768px`)
- **Page gutter:** `--page-gutter: 1.25rem` (`20px` desktop, `1rem` / `16px` below `768px`)
- **Path accent border:** `--path-border-width: 4px` left border reserved for true path-accent cards and callouts (`--accent-primary` for `/systems`, `--accent-secondary` for `/dads`, plus `.pull-quote` and checkup capture/result)
- **Body ink:** Base `<p>` uses `--text-primary` for high readability; reserve `--text-secondary` for captions, metadata, and secondary labels (never `--text-muted` for text)
- **Reusable primitives:** `.systems-hero`, `.decision-card`, `.step-strip`, `.split-grid`, `.offer-featured`, `.offer-grid`, `.offer-secondary`, `.proof-strip`, `.faq-list` (`<details class="faq-item">`), `.index-list` (full-row clickable links), 2×2 `.method-grid`, `.close-band`, and `.partner-strip`
- **Focus ring:** `--focus-ring-width: 2px` solid `--border-focus` on `:focus-visible`

## Components & Invariants

- **Radius:** `4px` on buttons, cards, inputs, and containers; `50%` on the circular portrait and `.social-icon-link` footer icons.
- **Shared Chrome:** Identical header nav (`About`, `Systems`, `Dads`, theme toggle) and `.site-footer` (copyright, internal/sister links, `.footer-social` SVG icons) across all HTML pages.
- **Theme Toggle:** Zero layout shift on theme toggle (`html[data-theme="light"|"dark"]`).

## Usability Principles (Krug + Norman)

Inherited from `control-tower/infrastructure/design-system.md`:

1. **Don't Make Me Think.** Hero must communicate purpose in under 5 seconds. One primary action per section.
2. **Scanning first.** Strong visual hierarchy, short paragraphs (1–3 sentences max), high contrast, clear section breaks.
3. **Affordances and signifiers.** Buttons look clickable. Links have a clear destination. Concepts are visualized, not only described.
4. **Mindless choices.** Persistent simple nav. Obvious next step. No mystery meat.
5. **Feedback.** Immediate visual response on hover/focus (`:focus-visible` uses `--border-focus`).
6. **Mobile-first.** Touch targets at least `44px`. No horizontal scroll. Body text never smaller than `16px` on mobile.
7. **Whitespace is confidence.** Generous section padding (`5rem` / `80px` desktop). Density signals anxiety.

## Cross-Brand Web Invariants (Trim Bans)

New work follows these invariants from `control-tower/infrastructure/design-system.md` even if older stylesheets elsewhere contain legacy classes:

- **No badges or decorative trim:** No pill chips, ribbons, `.badge`, `.step-tag`, `.pivot-icon`, `.mr-emergency-badge`, `.featured-ribbon`, `.pillar-tag`, or numbered tags (`01`, `02`).
- **No extra eyebrows, taglines, or banners:** Ban `.hero-eyebrow`, `.promo-banner`, `.brand-banner`, all-caps tracked kickers above headlines, and taglines or category labels stacked over a title. Lead with the headline itself. Card headings are the plain name, never dual-stacked with a tagline.
- **No glow or overlay chrome:** Use `1px` soft `--border` surfaces (`--shadow` subtle hairline only). No neon glow, no ambient radial-gradient glows, and no `backdrop-blur` overlays.
- **Prose & CTA discipline:** Lead with the headline. Keep paragraphs to 1–3 sentences with `1.6`–`1.75` line-height. One clear primary CTA per viewport.
- **Never copy legacy trim:** Do not copy `.hero-eyebrow`, `.brand-banner`, `.pillar-tag`, or tagline-over-title patterns into new pages or sections.

## Never Blend Brands

`ChristopherDLynn.com` routes between two distinct operating brands without commingling them:

- **Keep paths quarantined:** `/systems` (pine `--accent-primary`) routes to `ChristopherLynnSystems.com` (B2B process architecture and AI acceleration); `/dads` (brass `--accent-secondary`) routes to `TheSystemsDad.com` (practical household rhythms and the weekly Work Mode; Home Mode newsletter for working fathers).
- **TSD-to-`/dads/` Redirect Scope (Option A):** `thesystemsdad.com/` (root) and `www.thesystemsdad.com/` 301-redirect to `https://christopherdlynn.com/dads/`, while deep TSD routes (`/field-notes`, `/blog/*`, `/automation-blueprints`, `/carryover-audit`, `/intro-brief`, `/referral-brief`) remain `200 OK` on `thesystemsdad.com`. `/dads/` remains mission-only with nothing for sale.
- **CLS-to-`/systems/` Redirect Scope (Option A):** `christopherlynnsystems.com/` (root) and `www.christopherlynnsystems.com/` 301-redirect to `https://christopherdlynn.com/systems/`, while deep CLS routes (`/whitepapers/*`, `/downloads/*`, `/api/*`, `/booking`) remain `200 OK` on `christopherlynnsystems.com`.
- **No cross-brand chrome or copy leakage:** Do not blend B2B pitch copy into dad/mission content, and do not bring TSD porch/family framing into `/systems` consulting blocks.

## Coffee Test

Would Christopher say this to a tired friend across a desk? If the layout needs a kicker, a badge, or a stacked benefit grid to make sense, the page failed. Fix hierarchy, not decoration.

## Verification

Run `npm test` after any visual, token, or page edit. The suite verifies token parity, layout rules, page metadata, zero placeholders, static stack constraints, WCAG AA contrast/accessibility, and outbound/redirect invariants.

---

*Tokens synced with `css/styles.css` (`html[data-theme="light"|"dark"]`).*
