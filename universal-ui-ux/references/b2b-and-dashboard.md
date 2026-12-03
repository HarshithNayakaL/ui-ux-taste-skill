# B2B and Dashboard Patterns

Rules for the two surfaces most products actually ship: a B2B marketing page that has to convert,
and an app dashboard that has to survive daily use. Most were learned by getting them wrong first
and being corrected in review — where that happened, the mistake is named, because the mistake is
the part that generalizes.

These are specific and opinionated by design. `anti-slop.md` tells you what to avoid;
this file tells you what to do instead, at the level of an actual measurement.

## Contents

1. [Layout and alignment](#1-layout-and-alignment)
2. [Spacing and rhythm](#2-spacing-and-rhythm)
3. [Typography and contrast](#3-typography-and-contrast)
4. [Controls](#4-controls)
5. [Depth and motion](#5-depth-and-motion)
6. [The closing CTA and footer](#6-the-closing-cta-and-footer)
7. [Agentic UI patterns](#7-agentic-ui-patterns)
8. [Marketing data vs app data](#8-marketing-data-vs-app-data)

---

## 1. Layout and alignment

**Run edge to edge.** No rounded "page card" floating inside a grey margin. The page and the app
content go full-bleed and the sidebar sits flush against the edge. The framed-card look costs
horizontal space on every screen and buys nothing.

**One container width, held everywhere.** Pick it once — `max-w-6xl` plus a fixed side gutter is a
good default — and make the nav, every section, and the footer share it. Misaligned section edges
are one of the most visible signs of a page assembled rather than designed. Check by eye at the
left edge: nav logo, section heading and footer column should form one vertical line.

**Use container queries for app chrome, not viewport breakpoints.** The sidebar takes width, so
the viewport lies about how much room the content has. A header that looks right at 1440 with the
sidebar collapsed breaks at 1440 with it open. Base app layout on `@container`, and see
`responsive-matrix.md` §3.

**Every multi-column grid needs an explicit mobile column count.** A bare `grid` with only
`md:grid-cols-*` does not stack on phones — it overflows them. Always start from `grid-cols-1`.

**Keep reading order on mobile in interleaved layouts.** A two-column flow that alternates
image/text down the page will scramble its numbered steps when it stacks. Use `order-*`, or
`display: contents` on the wrappers, and then actually read steps 1→5 top to bottom at 390 to
confirm.

**Align icons to text, not to the top of the block.** A chevron beside two lines of FAQ text
centres against the text. Top-aligned icons beside multi-line text look like a bug.

**Table checkbox columns need identical fixed-width cells.** The header checkbox and every row
checkbox sit in the same fixed width and are vertically centred. Anything else gives a column that
visibly wobbles as you scan it.

**Hide dividers when pills wrap.** A row of pills separated by `·` or `|` leaves stray dividers
dangling at the end of a wrapped line. Hide the dividers below `sm`.

**Connectors must actually meet their nodes.** Lines, ropes, strings, arrows between cards — measure
the geometry, do not eyeball it. A connector that stops 3px short reads as broken even when the
viewer cannot say why. This is a `getBoundingClientRect()` check, not a screenshot check.

## 2. Spacing and rhythm

**Give sections a tint rhythm.** Keep most sections white, then tint a few to break the page up —
violet-50, slate-50 with a dot texture, sky-50, stone-50. An all-white page of a dozen sections
reads as one undifferentiated scroll; tinting every other one reads as a stripe. Tint two or three
out of ten, placed where the content genuinely changes mode.

**Lay multi-step demos out as a vertical timeline, not a grid.** Packing five busy demo blocks into
a grid makes them compete and shrinks each below legibility. Instead: a number dot on a vertical
line, a heading, one sentence, then the demo — alternating sides on desktop, 64–80px between
steps. The timeline gives each step the full width it needs and makes the sequence explicit.

**Sibling cards get uniform heights.** Fixed row heights (`h-14`) for repeated internal rows and
`mt-auto` on the footer area, so a row of cards has one flat bottom edge instead of a ragged one.
Ragged card bottoms are the most common spacing failure in a features section.

## 3. Typography and contrast

**Grey text is the number one complaint, every time.** Secondary text stays at or above roughly
`oklch(0.41)` / `#52525b`. Lighter than that and the page reads as AI slop regardless of how good
the layout is. This is stricter than the WCAG floor in `tokens-and-motion.md` §7, deliberately —
passing 4.5:1 and still looking washed out are entirely compatible.

**Never `text-white/70` on a busy background.** Over a photo, gradient, dither or animation, body
text is **solid white, medium weight, with a soft text shadow**. Translucent white over texture
fails at exactly the places the texture is lightest, and it fails differently on every viewport.

**Eyebrows are pills, not tiny grey brackets.** `[ FEATURES ]` in 11px grey is a tell. Use a pill:
white background, violet border, a leading dot, then bold uppercase violet text at `text-xs` with
letter spacing. It reads as a deliberate label rather than leftover metadata.

**Footer column titles are dark and semibold**, and the links under them are dark grey, turning to
the accent on hover. Uniformly grey footer text makes the whole block look like fine print.

**Numbers use the body font with tabular figures.** And an animated counter must render in the same
font, at the same size, on the same baseline as the static number it settles into — otherwise the
number visibly jumps at the end of the animation. Check the final frame against a static render.

## 4. Controls

**Never ship a native `<select>` or a native checkbox.** They are unstyleable across platforms and
instantly betray the design system. Always use the system's Select and Checkbox, wrapped in one
shared `Dropdown` so every menu in the product opens the same way.

**Hover and active must differ obviously.** Hover gets a faint tint; active gets a white tile with
a shadow. If hover and active differ only in a few percent of lightness, users cannot tell what is
selected — which is a correctness bug, not a polish one.

**Preset pickers need a Custom escape hatch.** A 5/10/25/50 row gets a Custom option that reveals
a `−` / input / `+` stepper, clamped to whatever the backend actually allows. Presets without an
escape hatch guarantee the one user who needs 30 cannot have it.

**Hover-revealed row actions must be reachable on touch.** Edit and delete that appear on row hover
do not exist on a phone. Give them a touch path — inside the expandable row details is the usual
answer. This is the single most common serious bug in dashboard UI; see `failure-catalog.md` §1.1.

## 5. Depth and motion

**App cards get a soft resting shadow**, deepening slightly on hover with a 1px lift. Resting
shadow is what separates a card from a rectangle; the hover delta is what makes it feel clickable.

**The micro-animation set that earns its place:** staggered rise-in on load, progress rings drawing
in, bars growing to value, counters counting up, buttons pressing in slightly on click. Each one
communicates something — arrival, progress, magnitude, acknowledgement.

**All of it off under `prefers-reduced-motion`.** Non-negotiable, and built in from the start
rather than retrofitted; see `tokens-and-motion.md` §6.

**Dialogs fade and pop in**, and their inputs and buttons use the same sizes as the rest of the
app. A dialog with its own control sizing reads as a different product.

## 6. The closing CTA and footer

**A plain link-list footer looks unfinished.** Combine the final call to action and the footer into
one full-width block:

```
┌─ closing block · full-bleed ──────────────────────────────┐
│   soft blurred colour glows · faint dot texture           │
│                                                           │
│          Large headline, two lines max                    │
│        ( Primary action )  [ Secondary ]                  │
│                                                           │
│   Product     Company     Resources     Legal             │  link columns
│   · · ·       · · ·       · · ·         · · ·             │
│ ───────────────────────────────────────────────────────── │
│   © name · socials                          bottom bar    │
│▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀│  pixel/dither band
└───────────────────────────────────────────────────────────┘
```

The glow, the texture and the closing band are what make it read as the end of the page rather
than as a list that stopped.

**Match the site's theme.** On a light site the footer is light. A dark footer under a light site
was tried and rejected — it reads as a different page bolted on, not as a deliberate contrast.

## 7. Agentic UI patterns

Original builds for agent-shaped products. Study how existing agent components move, then build
your own — see `inspiration-sources.md` §1.

- **Agent cursors** — several agents moving at once: drifting while "reading", selecting text, then
  typing with the caret following. Each carries a label with its status and running cost.
- **Agent graph** — agents and tools as a network, a dot travelling along each link per call, and
  an amber glow on any node waiting for a human.
- **Flame graph of a run** — zoomable by time or by cost, with a "where the money went" breakdown.
- **Fleet view** — run cards, each expanding to its sub-agent tree.
- **Plan before run** — the plan is reorderable, renameable and prunable before anything executes.
- **Approval card** — with a countdown that pauses on hover. A countdown that keeps running while
  the user is reading it is a trap.
- **Research progress** — show sources being consulted and results forming, not a spinner.
- **Fan-out grid** — parallel lookups as a grid that fills in as each returns.
- **Inline diffs** — accepted one at a time with Y/N, not as one all-or-nothing block.

## 8. Marketing data vs app data

**Build every component from data props.** Then the same component serves both surfaces.

- **On marketing pages:** labelled example data. Clearly example, never implying it is real usage.
- **In the app: only real data.** No placeholder metrics, no lorem rows, no invented numbers
  standing in for an empty state. If there is nothing to show, that is an empty state — design it
  (see `SKILL.md` Stage 2).

What belongs in the app because it is real and useful: a header status pill (`3 need you`), a
"Since you last looked" card, a call timeline per run, and a cost breakdown per provider. Each one
answers a question the user actually arrived with.
