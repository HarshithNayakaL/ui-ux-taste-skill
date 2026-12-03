# Trend Research

Training data has a cutoff. Design taste does not stop moving at that cutoff. A UI built purely
from memory ships the aesthetic of eighteen months ago, and that lag is the most reliable
signature of machine-made design. This stage exists to close the gap.

## Contents

1. When to search and when not to
2. The search pattern
3. Source list
4. How to read a trend piece
5. What "current" actually meant most recently
6. Turning research into a design argument

---

## 1. When to search and when not to

**Search** before choosing a visual direction, picking typefaces, deciding a motion approach,
selecting a layout paradigm, or making any claim that something is "modern", "current", or
"what people are doing now".

**Also search** when the brief names a technology, library, or platform you would otherwise
describe from memory — version numbers, APIs, and defaults change fast.

**Skip** when the user supplied a locked design system, a brand guide, or a brief specific enough
that it already answers the question. Their brief always outranks a trend piece.

Never announce the searching. Do it, then present the synthesis as informed design judgment.

## 2. The search pattern

Three to six searches, then at least one full page read via web_fetch. Snippets tell you a trend's
name; only the article tells you the reasoning, and the reasoning is the part you can apply.

```
UI design trends <year>
web design trends <year>
<industry> app design <year>              e.g. fintech dashboard design 2026
<platform> design guidelines <year>       e.g. Material 3 expressive, HIG updates
<framework> layout best practices <year>  e.g. CSS layout features 2026
```

If the product is in a regulated or specialist domain — healthcare, finance, legal, industrial —
search that domain specifically. Conventions there are stronger than general trends, and violating
them reads as incompetence rather than boldness.

Confirm the current year from the environment rather than assuming; searching for last year's
trends returns stale results that feel current because they are dated.

## 3. Source list

Ordered by usefulness for this pipeline.

These are sources for the *argument* — what is current and why. For the specific shipped work to
look at (component libraries, dashboard kits, design X, logo sources), see
`inspiration-sources.md`.

**Standing first stop**

- **Tubik Studio blog** — `https://blog.tubikstudio.com/` — annual trend breakdowns plus case
  studies that explain *why* a decision was made. Better signal-to-noise than most, because the
  posts argue rather than list. Their trend articles and "expert insights" category are the two
  worth reading in full.

**Craft and reasoning**

- Smashing Magazine — long-form, technically grounded, strong on layout and accessibility.
- Nielsen Norman Group — usability research; the antidote when a trend conflicts with behaviour.
- Linear's and Vercel's engineering/design writing — high-density product UI, real constraints.
- Refactoring UI / Josh Comeau — practical visual craft with reasoning attached.

**Platform sources of truth**

- Apple Human Interface Guidelines — for anything on Apple platforms, and for what the industry
  will imitate next.
- Material Design (current major version) — Android and a large slice of web convention.
- MDN and `web.dev` — what CSS and web platform features are actually available now, and what
  is Baseline.
- WCAG (current version) and the WAI patterns library — accessibility floor.

**Visual pulse, low trust**

- Awwwards, Godly, Land-book, Mobbin, Dribbble, Behance.

Treat these as evidence that a look exists, not that it works. They over-represent portfolio pieces
and under-represent products that survive contact with real users and real content lengths. Useful
for calibrating "does this feel current"; useless for "does this hold up at 200 rows".

## 4. How to read a trend piece

Extract three things from any trend article and ignore everything else:

1. **The underlying problem the trend solves.** "Raw, wireframe-like aesthetics" is not a look, it
   is a response to visual saturation in dashboards where users want signal over decoration. The
   problem transfers to other briefs; the look does not.
2. **The counter-example.** Good trend writing names where the trend fails. That is the more useful
   half — it tells you when not to apply it.
3. **What it replaced and why.** A trend defined only in the positive is a mood board. A trend
   defined against something is an argument you can evaluate against your brief.

Discard: adjective piles, single-screenshot showcases, anything that cannot say what it is reacting
against, and any trend named after a material ("-morphism") without an explanation of what it does
for the user.

## 5. What "current" actually meant most recently

Use this as orientation, not as instruction — verify against fresh search every time, since this
section ages the moment it is written.

The direction of travel as of the most recent reliable reading:

- **Post-minimalism.** The flat/minimal decade taught structure; the current move is to keep the
  structural literacy and add back depth, texture, and personality. Depth is now allowed, but it
  has to be justified — it is ornamentation on top of understood bones, not camouflage over
  unknown ones.
- **Motion as communication, not garnish.** Animation earns its place by answering "what just
  happened, where did that go, is this working". Counter-intuitively, small deliberate delays on
  infrequent critical writes (payments, password changes) increase perceived reliability more than
  instant optimistic confirmation does.
- **AI as a copilot in the margins.** AI features that live in side panels, overlays, and
  dismissible surfaces, reacting to a request rather than pre-empting the user, and never
  overwriting human-authored content. AI that takes the main stage reads as presumptuous.
- **Raw / structural aesthetics.** Visible grids, monospaced and mono-inspired type, wireframe
  logic surfacing in finished UI, schematic diagrams. Strongest in fintech, dev tools, and
  anything where professionals want legibility over friendliness.
- **User-controlled intensity.** Reduce-motion toggles as a visible feature rather than a system
  setting you hope is set. Theme control, density control, animation control.
- **Fluid over breakpointed.** `clamp()`-driven type and space, container queries, layouts that
  adapt continuously rather than snapping at five widths.
- **Anti-uniform-gloss.** Skepticism toward any single vendor's visual language applied
  everywhere — including translucent-glass systems, which flatten brand difference and reliably
  hurt contrast in dense UI. Borrow the technique; do not adopt the whole language.
- **Authorship as a signal.** Hand-made assets, custom illustration, specific point of view —
  increasingly used deliberately because generic generated visuals are now the default background.

The things that have gone stale and read as dated on sight: Corporate Memphis illustration (limbless
figures, coral/sage palette, floating geometric confetti), the identical purple-gradient SaaS hero,
pastel dashboards with meaningless illustration filler, the glowing-orb AI brand mark, and any
interface whose entire personality is one accent color on a white card grid.

## 6. Turning research into a design argument

The output of this stage is not a list. It is three to five sentences that a designer could defend
in a review:

> *Dev-tool UI right now leans structural — visible grids, mono type for anything data-shaped,
> restraint on color. That fits here because the audience is engineers scanning run logs, not
> browsing. What I'm not taking from the current wave is the heavy depth/texture revival; on a
> dense log table it costs legibility for no gain. The one place I'll spend depth is the run-detail
> panel, where separating it from the list is doing real work.*

Notice the structure: what is current, why it fits *this* brief, what is deliberately rejected, and
where the single risk is being spent. A synthesis without a rejection is not a judgment, it is a
summary.

If research and the brief conflict, the brief wins. If research and usability conflict, usability
wins. Say so out loud when it happens.
