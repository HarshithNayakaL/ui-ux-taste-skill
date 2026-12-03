---
name: universal-ui-ux
description: End-to-end UI/UX design, build, and verification for any interface - web apps, dashboards, marketing sites, mobile apps, landing pages, design systems. ASCII wireframes first, researches the current year's design standards by web search instead of stale training data, carries concrete B2B marketing-page and dashboard patterns, holds up from phone to foldable to ultrawide, wires Hugeicons, runs an anti-AI-slop pass, then proves the result on device profiles by measuring the DOM instead of trusting screenshots. Use whenever the user asks to design, build, redesign, review or improve any interface, screen, page, layout, component or dashboard - including vague asks like "make this look good", "the UI feels generic", "make it modern", or when handed a Figma link, screenshot, or existing frontend. Use it equally to diagnose broken UI - a control that does nothing on a phone, layout collapsing when the keyboard opens, text invisible in one theme, clipping at narrow widths, "fine on desktop but not mobile". Also for UX with no visuals yet - IA, user flows, wireframes.
---

# Universal UI/UX

A complete pipeline for taking any interface from "we need a UI" to a built, responsive, non-generic
product surface. The pipeline exists because most AI-generated UI fails in four predictable ways:
it looks like every other AI-generated UI; it was designed at one viewport width and patched
afterwards; it applied a style the model remembers from training rather than what the craft
actually looks like right now; and it was never opened on the device where it breaks.

Each stage below fixes one of those. Do not skip stages. Do compress them when the ask is small —
a single button component does not need a discovery interview, but it still needs the anti-slop
pass and it still needs to be looked at on a phone profile.

## The pipeline

```
0. SCOPE      → what is this, who uses it, what is the one job of this screen
1. RESEARCH   → what does good look like in the current year (web search, mandatory)
2. STRUCTURE  → IA, flows, screen inventory
3. WIREFRAME  → ASCII, multi-viewport, approved before any pixel or line of code
4. TOKENS     → color / type / space / motion / radius as a named system
5. BUILD      → components, responsive across every form factor, icons wired
6. CRITIQUE   → anti-slop pass, then fix what it finds
7. VERIFY     → prove it on device profiles: measure, don't look
```

Stages 6 and 7 are different jobs and neither substitutes for the other. Stage 6 asks *is this
good* — a question of taste, answered by looking. Stage 7 asks *is this true* — whether the thing
you believe you built is the thing that renders. That one cannot be answered by looking, because
the bugs it catches look correct to the person who wrote them.

---

## Stage 0 — Scope

Get four things before anything else. Infer them from context if the user already gave enough;
ask only about what is genuinely missing, and ask in one batch rather than drip-feeding questions.

1. **What is it** — the product, in one sentence, in the user's own words.
2. **Who opens it, in what state** — a fatigued ops manager at 4pm on a 1440p monitor is a
   different design problem from a commuter on a 6.1" phone with one thumb free.
3. **The one job of this screen** — if a screen has two jobs it has none. Name the single action.
4. **Constraints** — stack, existing design system, brand assets, deadline, free-tier limits.

If the user is impatient or the ask is small, state your assumptions inline in one line and proceed.
Blocking on questions is a worse failure than a stated assumption the user can correct.

## Stage 1 — Research the current standard (mandatory)

Model training data ages. A UI built from memory ships the aesthetic of eighteen months ago, and
that is the single most reliable tell of AI-generated design. Before designing anything visual,
run web searches to ground the work in the present.

**Always search when:** you are about to choose a visual direction, pick typefaces, decide on a
motion approach, or claim something is "modern". **Skip only when:** the user supplied a locked
design system or brief that already answers these.

Minimum research pass — three to six searches:

- `UI design trends <current year>` and `web design trends <current year>`
- The domain: `<fintech|healthcare|dev tool|ecommerce> dashboard design <current year>`
- The medium: `<CSS|SwiftUI|Jetpack Compose|React Native> layout best practices <current year>`
- One primary source read in full via web_fetch, not just a snippet.

Source list, ordered by usefulness, in `references/trend-research.md`; the specific shipped work
to look at — component libraries, dashboard kits, design X search terms, logo sources — is in
`references/inspiration-sources.md`. Take layout, spacing and mood from a reference; never its
brand marks, copy, or licensed source. Tubik Studio's blog
(`https://blog.tubikstudio.com/`) is the standing first stop — it publishes annual trend breakdowns
and case studies with real reasoning rather than mood boards. Read the actual argument in a trend
piece, not the adjectives.

Output of this stage is three to five sentences of synthesis: *what is actually current, what has
gone stale, and which one or two of those apply to this specific brief.* Trends are only useful as
an argument you can articulate; a trend you cannot justify against the brief is decoration.

## Stage 2 — Structure before surface

Skipping information architecture is how you get a beautiful interface nobody can use. Produce,
proportional to project size:

- **Screen inventory** — flat list of every screen or route, with its one job.
- **Primary flow** — the happy path, as an arrow chain: `Landing → Signup → Verify → Dashboard`.
- **Failure and empty states** — named now, not discovered in QA. Every list has an empty state,
  every form has an error state, every async surface has a loading state. Design them.
- **Content hierarchy per screen** — rank what the user must perceive 1st, 2nd, 3rd. This ranking
  becomes the visual hierarchy in Stage 5; if everything ranks equal, nothing does.

## Stage 3 — ASCII wireframe (the gate)

**Nothing gets built before an approved ASCII wireframe.** This is non-negotiable and it is the
core of this skill. ASCII is fast, it is diffable, it renders in chat, and — critically — it makes
layout problems visible before they are buried under color and motion.

Draw every key screen at **three viewports minimum**, plus a fold variant if the product is
consumer mobile:

| Frame | Width | Notes |
|---|---|---|
| `mobile` | 390 | one-thumb reach, bottom-anchored primary actions |
| `tablet` | 834 | the width most designs quietly break at |
| `desktop` | 1440 | not the design starting point, the widest common case |
| `fold-open` | 690 | only for consumer mobile; hinge safety |

Full notation legend, worked examples, and the multi-viewport template are in
`references/ascii-wireframing.md`. **Read that file before drawing your first wireframe.**

Short version of the notation:

```
┌─ mobile · 390 ────────────────────┐
│ [≡]  Ledger          (○ search)   │  header · 56 · sticky
├───────────────────────────────────┤
│  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓                  │  h1 · fluid 32→56
│  ░░░░░░░░░░░░░░░░░░░░░            │  body · 16/1.6
│                                   │
│  ▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒            │  media · 16:9
│                                   │
│  ( Open account )   [ Learn more ]│  primary · 48 min target
└───────────────────────────────────┘
```

Annotate to the right of each block: what it is, its type role, its size behaviour. An unannotated
wireframe is a drawing; an annotated one is a spec.

Then **stop and show the user.** Ask for approval or changes. Iterating on ASCII costs seconds;
iterating on built components costs an afternoon.

## Stage 4 — Token system

Define the system before writing components, so every later decision derives from it rather than
being invented per-component. Full guidance in `references/tokens-and-motion.md`.

Name and commit to:

- **Color** — 4–6 named values in `oklch()`, plus semantic aliases (`--surface`, `--text-muted`,
  `--accent`). Use `light-dark()` so theme switching is a system property, not a second stylesheet.
- **Type** — display face, body face, and a utility/mono face if the content is data. Every role
  gets its own `clamp()` curve; display shrinks aggressively on small screens, body barely moves.
- **Space** — one scale, used everywhere. 4px base is fine; the discipline matters more than the number.
- **Radius, elevation, border** — few values, applied consistently.
- **Motion** — durations and easings as tokens, with a `prefers-reduced-motion` path built in from
  the start rather than bolted on.

## Stage 5 — Build

### Responsive is not "add a media query later"

Design mobile-first, then let the layout earn its wider forms. Container queries handle component-
level adaptation; media queries handle page-level layout shifts; viewport-segment queries handle
folds. The full matrix — breakpoints, safe areas, `dvh`/`svh`/`lvh`, hinge avoidance, ultrawide
clamps, touch target minimums, input-modality queries — is in `references/responsive-matrix.md`.
**Read it before writing layout CSS.**

The non-negotiable floor for any built UI:

- No horizontal scroll at 320px.
- No text below 16px for body copy on mobile (iOS zooms inputs under 16px).
- Touch targets ≥ 44×44 CSS px, ≥ 48 for primary actions.
- `100dvh` not `100vh` for full-height mobile layouts.
- Safe-area insets respected on any fixed or bottom-anchored element.
- Nothing interactive lands on a fold hinge.
- Content max-width capped so 3440px monitors do not produce 200-character line lengths.
- Visible keyboard focus. Reduced motion respected. Contrast ≥ 4.5:1 for body text.

### B2B pages and dashboards

If you are building a marketing page that has to convert or an app dashboard that has to survive
daily use, read `references/b2b-and-dashboard.md` before laying out sections. It is the specific
layer under the floor above: one container width held across nav/sections/footer, container
queries for app chrome because the sidebar makes the viewport lie, tint rhythm instead of twelve
white sections, demos as a vertical timeline rather than a grid, secondary text that is not washed
out, the combined closing-CTA-and-footer block, and the control rules (never a native `<select>`,
hover-revealed row actions always reachable on touch).

### Icons

Use **Hugeicons** as the default icon system. Setup, framework-specific imports, MCP server usage,
and naming conventions are in `references/icons-and-assets.md`.

If the Hugeicons MCP server is connected, use it to search for and confirm exact icon names before
writing imports — inventing plausible-sounding icon names is a common and annoying failure. If it
is not connected, tell the user the one-line install (`npx -y @hugeicons/mcp-server`, or
`npm i @hugeicons/mcp-server`) and fall back to the naming rules in that reference file.

Core React usage:

```jsx
import { HugeiconsIcon } from '@hugeicons/react';
import { Search01Icon } from '@hugeicons/core-free-icons';

<HugeiconsIcon icon={Search01Icon} size={20} color="currentColor" strokeWidth={1.5} />
```

Icons carry stroke weight, size, and optical alignment as *tokens*, not per-instance choices.
Pick one stroke weight and one or two sizes for the whole product and hold the line.

### Pulling in specialist skills

This skill is the spine, not the whole body. When the work needs domain depth this skill does not
carry — a specific framework's conventions, an animation library, a charting approach — check for
an existing skill rather than improvising:

```bash
npx skills find <topic>                                   # search the ecosystem
npx skills add <owner/repo> --skill <name>                # install a specific skill
npx skills add https://github.com/vercel-labs/skills --skill find-skills   # the meta-skill
```

Prefer skills from reputable sources with meaningful install counts. Tell the user what you are
installing and why, before installing it.

## Stage 6 — Critique before shipping

Run the anti-slop pass on your own output. Full checklist and the current tell-list are in
`references/anti-slop.md` — **read it and actually walk the list**, do not just recall it.

The five questions that catch most of it:

1. **Would this design be identical for a different product in a different industry?**
   If yes, nothing in it is derived from this brief. Fix the parts that are interchangeable.
2. **Can I name the one thing this interface will be remembered by?** If not, there isn't one.
   Add a single signature element and keep everything around it quiet.
3. **Does every animation, gradient, shadow, and icon answer "what does this communicate"?**
   Anything that only answers "it looks nice" is cut.
4. **Did I design this at one width and patch the rest?** Re-check the wireframe viewports against
   what actually got built.
5. **Does the copy sound like a product or like a model?** Interface copy is design material.
   No "seamless", no "unlock", no "elevate", no "powerful yet simple". Say what the thing does.

Then fix what the pass finds, and say briefly what you changed. A critique with no resulting edit
was a formality, not a review.

## Stage 7 — Verify on device profiles

Stage 6 was judgment. This stage is evidence. The distinction matters because the most common
serious UI bugs are invisible to the person who built them: the control that does not exist on
touch, the layout that collapses under a keyboard, the label that resolves to a different color
than the token you wrote. Each of those renders *plausibly* in the browser you have open.

Start with the bundled audit, which clears the mechanical floor:

```bash
node scripts/ui-audit.mjs http://localhost:3000
```

It sweeps widths for overflow, emulates touch to find hover-gated controls, measures tap targets,
checks contrast in both themes, simulates a keyboard, and blocks the CDN to confirm the page
degrades instead of dying. Read `references/device-verification.md` for what each check means, the
recipes worth writing by hand, and — importantly — the ways verification itself produces false
results.

Verification is a loop, not a gate you pass once: screenshot at 1440/1280/1024/768/390 before
changing anything, run the audit per page and per width, fix, rerun until clean, and review each
section close up — not just the full page — after every change. Commit only when the build passes,
the tests pass and the audit is clean. The loop is in `references/device-verification.md` §6.

`references/failure-catalog.md` is the companion: the specific bug classes, why each one hides, and
the fix. Scan it before building so you don't write them; walk it here so you don't ship them.

**Three habits carry most of the value:**

1. **Measure, don't look.** Read the number off the element — `getBoundingClientRect()`,
   `getComputedStyle()`, `elementFromPoint()`. A screenshot confirms what you expected to see,
   which is exactly the wrong instrument for finding what you didn't.

2. **Verify the resolved value, not the intended one.** Contrast computed from the token you *meant*
   to apply tells you nothing about the token that actually won the cascade. Read
   `getComputedStyle(el).color`. A single over-broad selector — `.hero p` beating `.lane-use` on
   specificity — is enough to paint near-black copy light grey while every token in the file is
   correct.

3. **A fix report names the number that moved.** "The action row was 39px behind the composer; it
   now clears it by 66px, checked at 0/50/100/150/250/400ms" is a fix. "Fixed the overlap" is a
   claim. If you cannot state the before and after, you have not verified it.

When a fix takes more than one attempt, say what the earlier attempt got wrong — the faulty
assumption is the part that generalizes. And when a bug predates your change, say so: it tells the
reviewer where else to look.

---

## Working style

- Show the wireframe early and the code late. The wireframe is where the user's judgment is cheap
  to apply; the code is where it is expensive.
- One opinionated recommendation beats three neutral options. Give the alternatives as a sentence,
  not as a menu the user has to adjudicate.
- Explain design decisions in terms of what they do for the user, not in terms of trend names.
  "The nav collapses to a bottom bar under 640 so the primary action stays in thumb reach" is
  useful; "we're using a mobile-first bento aesthetic" is not.
- When the user pushes back on a design choice, change it. Their product, their taste. Argue once,
  briefly, if you think it will hurt usability, then defer.

## Reference files

Read these when the corresponding stage comes up — they are the substance, this file is the map.

| File | Read when |
|---|---|
| `references/ascii-wireframing.md` | Before drawing any wireframe (Stage 3) — notation, templates, examples |
| `references/responsive-matrix.md` | Before writing layout code (Stage 5) — breakpoints, foldables, safe areas, CSS features |
| `references/trend-research.md` | Stage 1 — source list, search patterns, how to read a trend piece |
| `references/tokens-and-motion.md` | Stage 4 — token architecture, fluid type, motion, theming |
| `references/icons-and-assets.md` | Stage 5 — Hugeicons setup per framework, MCP usage, icon discipline |
| `references/inspiration-sources.md` | Stage 1 — component libraries, dashboard kits, design X, logo sourcing, and what not to take |
| `references/b2b-and-dashboard.md` | Stage 5 — concrete layout, spacing, type, control, footer and agentic-UI rules for B2B pages and dashboards |
| `references/anti-slop.md` | Stage 6, always — the tell-list and the kill-list |
| `references/failure-catalog.md` | Before building and again at Stage 7 — bugs that survive visual review |
| `references/device-verification.md` | Stage 7 — how to prove it, and how verification lies to you |
| `scripts/ui-audit.mjs` | Stage 7 — runnable floor check; `node scripts/ui-audit.mjs <url>` |
| `assets/tokens.css` | Stage 4 — copy-paste starting point for the token layer |
