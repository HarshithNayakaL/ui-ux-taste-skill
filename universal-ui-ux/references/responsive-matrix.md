# Responsive Matrix

Everything needed to make one interface hold up from a 320px feature phone to a 3440px ultrawide,
across folds, notches, keyboards, mice, and touch.

## Contents

1. The form-factor table
2. Breakpoints — and why they are the wrong primary tool
3. Container queries
4. Viewport units on mobile
5. Safe areas, notches, and home indicators
6. Foldables and viewport segments
7. Input modality, not device class
8. Ultrawide and the upper bound
9. Fluid typography
10. Touch targets and thumb zones
11. Native platforms (iOS / Android / React Native / Flutter)
12. The pre-ship responsive checklist

---

## 1. The form-factor table

| Class | CSS width | Design notes |
|---|---|---|
| Compact phone | 320–389 | Older/small devices. Nothing may horizontally scroll here. |
| Standard phone | 390–430 | The real design target. One-thumb reach. |
| Phone landscape | 640–930, short | Height is the constraint. Kill tall heroes; `100dvh` heroes become unusable. |
| Foldable, folded | 320–400 | Behaves as a compact phone. |
| Foldable, unfolded | 600–840 | Nearly a tablet. Do not serve the phone layout here. |
| Foldable, spanned | varies | Two segments + hinge. See §6. |
| Tablet portrait | 768–834 | The width most designs break at. Test it explicitly. |
| Tablet landscape | 1024–1280 | Often wants the desktop layout, but with touch targets. |
| Laptop | 1280–1512 | The most common desktop viewport in practice. |
| Desktop | 1440–1920 | Design ceiling for most layouts. |
| Ultrawide | 2560–3440+ | Content must be capped; chrome may expand. See §8. |
| TV / 10-foot | 1920+, far | Larger type, focus-ring navigation, no hover. Rare — ask before assuming. |

## 2. Breakpoints — and why they are the wrong primary tool

Pick breakpoints from where *your content* breaks, not from a device list. Devices change; a line
of text becoming unreadably long does not.

A workable default set, if you have no better information:

```css
/* mobile-first: unprefixed styles are the phone layout */
@media (width >= 40rem)  { /* 640 — phone landscape / large phone */ }
@media (width >= 48rem)  { /* 768 — tablet portrait */ }
@media (width >= 64rem)  { /* 1024 — tablet landscape / small laptop */ }
@media (width >= 80rem)  { /* 1280 — desktop */ }
@media (width >= 96rem)  { /* 1536 — wide desktop */ }
```

Use `rem` so the layout respects the user's root font size. Use range syntax (`width >= 40rem`) —
it is Baseline and it reads correctly.

The important discipline: **breakpoints are for page-level layout shifts only.** A component that
changes shape because of its own available space should use a container query, not a page-width
media query. A card in a sidebar and the same card in a main column are at the same viewport width
and need different layouts — media queries cannot express that.

## 3. Container queries

The default tool for component responsiveness.

```css
.card-grid { container-type: inline-size; container-name: grid; }

.card { display: grid; gap: var(--space-3); }

@container grid (width >= 32rem) {
  .card { grid-template-columns: 8rem 1fr; }
}
@container grid (width >= 52rem) {
  .card { grid-template-columns: 12rem 1fr auto; }
}
```

Container query units — `cqw`, `cqi`, `cqb` — let padding and type scale to the component rather
than the page. `padding: clamp(1rem, 4cqi, 2rem)` on a card gives you a card that is comfortable
in a narrow sidebar and in a wide main column without a single breakpoint.

Also worth reaching for:

- `grid-template-columns: repeat(auto-fit, minmax(min(18rem, 100%), 1fr))` — a responsive grid with
  zero queries. The `min(…, 100%)` is what stops it overflowing at 320px.
- `flex-wrap: wrap` with `flex: 1 1 18rem` — the same idea for flex rows.
- `style()` container queries for variant-driven components, where supported.

## 4. Viewport units on mobile

`100vh` is wrong on mobile. It ignores the collapsing browser chrome, so a `100vh` hero is taller
than the visible screen and pushes the CTA off.

| Unit | Meaning | Use for |
|---|---|---|
| `svh` | Small viewport — chrome expanded | Guaranteeing something fits without scrolling |
| `lvh` | Large viewport — chrome collapsed | Background fills that must never show a gap |
| `dvh` | Dynamic — changes as chrome moves | Default for full-height layouts |

```css
.hero { min-height: 100dvh; }          /* not 100vh */
.sheet { max-height: 90svh; }          /* guaranteed to fit */
.bg    { height: 100lvh; }             /* never leaves a gap */
```

Watch the reflow: `dvh` animates as the user scrolls and the URL bar moves. For anything that must
not jump — a fixed sidebar, a sticky toolbar — prefer `svh` or a JS-set custom property.

## 5. Safe areas, notches, and home indicators

Any fixed or edge-anchored element needs inset padding, or it sits under a notch or a home bar.

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
```

```css
.bottom-bar {
  padding-block-end: calc(var(--space-3) + env(safe-area-inset-bottom, 0px));
  padding-inline: calc(var(--space-4) + env(safe-area-inset-left, 0px))
                  calc(var(--space-4) + env(safe-area-inset-right, 0px));
}
.topbar { padding-block-start: calc(var(--space-2) + env(safe-area-inset-top, 0px)); }
```

Always supply the `0px` fallback — without it the `calc()` is invalid on browsers that do not
support the variable.

Also handle the on-screen keyboard. `interactive-widget=resizes-content` in the viewport meta, or
the VirtualKeyboard API where available, prevents a fixed bottom CTA from being hidden behind the
keyboard. At minimum, decide what happens: does the CTA rise with the keyboard, or become inline?

## 6. Foldables and viewport segments

Two separate problems: **unfolded width** and **spanned across a hinge**.

**Unfolded** is just a width — a Fold-class device opens to roughly 600–840px. If your layout jumps
straight from phone to desktop with nothing at 768, unfolded devices get a stretched phone layout.
Design the tablet frame.

**Spanned** means the viewport is divided by a physical hinge. Detect it with viewport-segment
media features and lay out along the segments:

```css
/* two segments side by side — book posture */
@media (horizontal-viewport-segments: 2) {
  .layout { display: flex; }
  .pane-a { width: env(viewport-segment-width 0 0); }
  .hinge  { width: calc(env(viewport-segment-left 1 0) - env(viewport-segment-right 0 0)); }
  .pane-b { width: env(viewport-segment-width 1 0); }
}

/* two segments stacked — laptop posture */
@media (vertical-viewport-segments: 2) {
  .layout { display: flex; flex-direction: column; }
  .pane-a { height: env(viewport-segment-height 0 0); }
  .pane-b { height: env(viewport-segment-height 0 1); }
}
```

The value is `1` for a normal phone, tablet, or an unfolded/continuous foldable; `2` when the device
is in a folded posture with two logical segments; higher for multi-fold devices.

Support is still limited and not Baseline — treat segment queries as progressive enhancement. The
layout must be correct without them. `foldable-devices/viewportsegments-css-polyfill` exists if the
product genuinely targets these devices.

**The design rule that matters more than the API:** never place an interactive control, a line of
running text, or a critical image subject across the hinge. Natural split points — list/detail,
content/summary, canvas/inspector — map onto segments well. A centered hero does not.

## 7. Input modality, not device class

Screen width does not tell you whether there is a mouse. A 1024px tablet is touch; a 1024px browser
window on a desktop is not.

```css
@media (hover: hover) and (pointer: fine) {
  .row:hover { background: var(--surface-2); }   /* hover states only where hover exists */
}
@media (pointer: coarse) {
  .control { min-block-size: 44px; }             /* bigger targets on touch */
}
```

Rules that follow from this:

- Never hide a required action behind hover only. Touch users cannot reach it.
- Never rely on a tooltip to convey necessary information.
- On coarse pointers, increase target size and spacing rather than shrinking the layout.
- Keyboard focus styles are not optional on any device class.

## 8. Ultrawide and the upper bound

Above roughly 1600px, growing the layout stops helping. Line length becomes unreadable and the eye
travels too far between related elements.

```css
.prose     { max-inline-size: 68ch; }                    /* reading column */
.container { max-inline-size: 90rem; margin-inline: auto; }
```

What may keep growing: full-bleed media, data tables, canvases, timelines, and app chrome
(sidebars, inspectors) — these genuinely benefit from more room. What must be capped: any column of
running text, form fields, and centered hero content.

A common good pattern for ultrawide app shells: fix the sidebar and inspector widths, let the
center pane absorb all extra space, and cap the content inside the center pane.

## 9. Fluid typography

Stop writing per-breakpoint font sizes. Give each type role its own curve.

```css
:root {
  --step--1: clamp(0.833rem, 0.80rem + 0.16vw, 0.938rem);
  --step-0:  clamp(1rem,     0.96rem + 0.22vw, 1.125rem);   /* body barely moves */
  --step-1:  clamp(1.25rem,  1.16rem + 0.45vw, 1.5rem);
  --step-2:  clamp(1.563rem, 1.39rem + 0.86vw, 2rem);
  --step-3:  clamp(1.953rem, 1.65rem + 1.51vw, 2.75rem);
  --step-4:  clamp(2.441rem, 1.93rem + 2.56vw, 4rem);       /* display moves a lot */
}
```

The principle: **display type shrinks aggressively, body type barely moves.** A 16px body at 390px
and an 18px body at 1440px is the right amount of change. A hero going 32px → 64px is also right.
Using the same scaling curve for both is what makes fluid type feel wrong.

Always use `rem` in the min and max so a user's browser zoom or accessibility font size still works.
Never use a bare `vw` without a `rem` component in the middle term — it breaks zoom.

Supporting properties worth using: `text-wrap: balance` on headings (stops orphaned last words),
`text-wrap: pretty` on body copy, and `hyphens: auto` for narrow columns in languages that support it.

## 10. Touch targets and thumb zones

- 44×44 CSS px minimum for any touch target (WCAG 2.2 target size, and Apple's HIG floor).
- 48×48 for primary actions and anything used repeatedly.
- 8px minimum gap between adjacent targets — adjacency causes more mis-taps than size does.
- The comfortable one-thumb zone on a 390×844 phone is roughly the bottom 60% and the inner 80%
  horizontally. Primary actions belong there; destructive actions do not.
- Top-corner placement is fine for infrequent, non-destructive actions (close, settings).
- Bottom-anchored primary CTAs need `env(safe-area-inset-bottom)` and a keyboard plan.

## 11. Native platforms

The same principles, different vocabulary.

**iOS / SwiftUI** — size classes (`compact` / `regular`) rather than pixel widths. `Dynamic Type`
is the fluid-type equivalent and must be supported; test at the largest accessibility size.
`safeAreaInsets` handles notch and home indicator. `NavigationSplitView` gives you the
list/detail behaviour that adapts across iPhone, iPad, and iPad multitasking for free.

**Android / Jetpack Compose** — window size classes (`Compact` / `Medium` / `Expanded`) as the
breakpoint system. `WindowInfo` and the Jetpack `WindowManager` library expose fold posture and
hinge bounds — the native equivalent of viewport segments. `NavigationSuiteScaffold` swaps bottom
bar / rail / drawer by size class. Respect `fontScale` and `displayScale`.

**React Native** — `useWindowDimensions()` over `Dimensions.get()` (it updates on rotation and
fold). `SafeAreaView` / `react-native-safe-area-context` for insets. Test on a foldable emulator if
the product targets Android seriously.

**Flutter** — `LayoutBuilder` and `MediaQuery.sizeOf(context)`. `display_features` in `MediaQuery`
exposes hinges and cutouts.

Whichever platform: the layout decisions from the wireframe carry across unchanged. Only the
syntax changes.

## 12. The pre-ship responsive checklist

Walk this before declaring a UI done.

- [ ] No horizontal scrollbar at 320px width.
- [ ] Tablet portrait (768–834) has a deliberate layout, not a stretched phone or squeezed desktop.
- [ ] Phone landscape (short viewport) does not trap content behind a full-height hero.
- [ ] `dvh`/`svh` used instead of `vh` for anything full-height.
- [ ] Safe-area insets applied to every fixed/edge element.
- [ ] Nothing interactive or text-critical crosses a fold hinge.
- [ ] Touch targets ≥ 44px, primary ≥ 48px, ≥ 8px apart.
- [ ] Hover-only affordances have a non-hover equivalent.
- [ ] Reading columns capped (~68ch); layout capped at ultrawide.
- [ ] Body text ≥ 16px on mobile — including form inputs, or iOS will zoom on focus.
- [ ] Fluid type uses `rem`-anchored `clamp()`, and the page survives 200% browser zoom.
- [ ] Tables have an explicit mobile treatment.
- [ ] Images have intrinsic dimensions set — no layout shift.
- [ ] `prefers-reduced-motion` respected; `prefers-color-scheme` handled.
- [ ] Visible keyboard focus on every interactive element, and tab order matches visual order.
- [ ] Contrast ≥ 4.5:1 body, ≥ 3:1 large text and UI boundaries.
- [ ] Status and state never conveyed by color alone.
