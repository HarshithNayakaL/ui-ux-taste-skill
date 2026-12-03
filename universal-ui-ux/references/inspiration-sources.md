# Inspiration Sources

Where to look before designing, and how to take from a reference without copying it.

Stage 1 (`trend-research.md`) establishes *what is current*. This file answers a narrower question:
*what specific work should I be looking at right now*. Trend articles tell you the argument;
these sources show you the execution.

**The rule that governs all of it:** take layout, spacing, rhythm and mood. Never take brand
marks, art, copy, or source you are not licensed to use. A reference is a measurement, not a
template.

## Contents

1. [Component libraries and blocks](#1-component-libraries-and-blocks)
2. [Visual inspiration and MCP tools](#2-visual-inspiration-and-mcp-tools)
3. [X/Twitter — the best source for current taste](#3-xtwitter--the-best-source-for-current-taste)
4. [Brand logos for "works with" rows](#4-brand-logos-for-works-with-rows)
5. [What not to take](#5-what-not-to-take)

---

## 1. Component libraries and blocks

Explore the whole site, not just the page you were linked to. Most of these have far more behind
the nav than the landing page suggests — the dashboard kits in particular hide a dozen app
templates and several layout modes behind query params.

**Dashboard and app shells**

- **shadcn dashboard kit** (MIT) — `https://shadcndashboard.dev/` · demos
  `https://demos.shadcndashboard.dev/` · source `https://github.com/shadcndashboard/shadcndashboard`
  - Dashboards: `/dashboards/saas-ai`, `/modern`, `/ecommerce`, `/logistics`, `/health`,
    `/school`, `/restaurant`
  - Try the layout modes on any of them: `?layout=horizontal`, `?layout=mini-sidebar`, `?mode=dark`
  - Apps: `/apps/email`, `/kanban`, `/chats`, `/calendar`, `/contacts`, `/invoice/list`, `/notes`,
    `/tickets`, `/user-profile/profile`
  - Auth: `/auth/auth1/login`, `/register`, `/forgot-password`
- **Intent UI** — `https://design.intentui.com` — design blocks; app shell at
  `/blocks/applications/app-shell`.

**Components and primitives**

- **BoardUI** — `https://www.boardui.com/components` (e.g. `/components/radio`)
- **Spectrum UI** — `https://ui.spectrumhq.in/docs` — beam search at `/docs/beam-search`, charts at
  `/blocks/charts`; installable registry JSON at `/r/<name>.json`
- **Evil Charts** — `https://evilcharts.com/docs` — e.g. radar at `/docs/echarts/radar-chart/static`;
  registry at `/r/`
- **loading.dev** — `https://loading.dev` — loaders and spinners
- **libraries.dev** — `https://libraries.dev/bots` for avatar bots · source
  `https://github.com/Jakubantalik/Libraries.dev`
- **ogimagecn** — Open Graph image templates

**Agentic components**

- **Affect UI** — `https://www.affectui.com/components/agent-cursors` — roughly 165 components.
  A few dozen are free and install from `https://www.affectui.com/r/<name>.json`.

  Most agent components are Pro, and that endpoint returns 401 for them. **Study how they move and
  build an original version. Never copy Pro source.** The motion idea — what moves, in what order,
  on what trigger — is the part worth learning, and it is the part you can rebuild legitimately.

## 2. Visual inspiration and MCP tools

- **Inspora** — `https://www.inspora.design/?category=Web` — also Product, Branding, Motion, 3D,
  Illustration, Print.

**MCP tools, when connected** — faster and better-targeted than browsing:

- `inspos` — real production sites, with `recommend` (give it the brief), `search_screens`, and
  `get_screen` for detail. Start with `recommend`, then `get_screen` on the three to five you keep.
- `21st_dev` — components, plus `search_logo` for brand SVGs.
- `hugeicons` — icon search; see `icons-and-assets.md`.

If a project already has a design system or established patterns, those win over anything these
return. Inspiration is for the undecided axes, not for overriding decisions already made.

## 3. X/Twitter — the best source for current taste

Design X is months ahead of the aggregator sites, and well ahead of training data. It is the single
highest-signal source for what shipped work looks like right now.

- **Ask the user to share references or to log into their X account in the browser.** Never ask for
  a password in chat.
- **Search terms that work:** `footer design` · `homepage design` · `landing page hero` ·
  `SaaS dashboard` · `bento grid` · `pricing section` · `empty state` · `agent UI`
- Scroll the results and screenshot what is worth keeping. Take the layout, spacing and mood.

A collected reference set worth looking up by name: Makefolk, Keyline, goop, Ailix, FlowPilot,
stickysocialproof, Carrow, Tessera dashboard, C17 lab, Ironclad Labs (footer with pixel mountains),
Sōra (dark footer with blurred colour glow).

## 4. Brand logos for "works with" rows

Official logos are fine for an integrations or "connects with" section. Keep the original colours
and proportions, and don't imply a partnership that doesn't exist.

Sources, in order:

1. **svgl.app** — `https://api.svgl.app?search=<name>` — current coloured marks, best first stop.
2. **The brand's own site** — favicon, or a `/media`, `/brand` or `/press` page. This is how marks
   missing from the aggregators get found.
3. **simple-icons** — monochrome only, and has real gaps (no OpenAI, no Outlook).

**Web-search each brand's current logo before you ship it.** Logos change, and a stale mark is a
visible tell — Gemini's rounded four-colour mark and the Microsoft 365 icons both changed in 2025.

**Check every downloaded SVG before committing it.** Look for `<script>`, `on*=` event handlers,
and external `href`s. An SVG is executable markup, and these land straight in your DOM:

```bash
grep -nEi '<script|on[a-z]+=|href=["'"'"']https?:' path/to/logo.svg
```

Nothing should match. If something does, rebuild the mark rather than patching it.

## 5. What not to take

- **Pro or licensed source** you have not paid for. Rebuild the behaviour.
- **Brand assets** outside a legitimate "works with" context.
- **Copy.** Someone else's headline is their positioning, not yours.
- **Art and illustration** with its own authorship.
- **The whole composition.** If a reviewer could name the site you took it from, you copied rather
  than referenced. One borrowed idea per reference, recombined, is the working ratio.
