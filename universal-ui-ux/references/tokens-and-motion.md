# Tokens and Motion

The token layer is where a design becomes a system. Decide it once, before components, so every
later choice derives from something instead of being invented on the spot. Components built before
tokens end up with fourteen greys and six shadow values.

## Contents

1. Token architecture
2. Color
3. Theming
4. Typography
5. Space, radius, elevation
6. Motion
7. Accessibility floor
8. Naming discipline

---

## 1. Token architecture

Two layers, always. Skipping the second is why themes are painful later.

**Primitives** — raw values with descriptive names. `--blue-600`, `--space-4`, `--radius-md`.
No meaning attached; a palette entry, nothing more.

**Semantic aliases** — meaning, pointing at primitives. `--surface`, `--surface-raised`, `--text`,
`--text-muted`, `--border`, `--accent`, `--accent-text`, `--danger`.

Components reference **only** the semantic layer. When a component says `background: var(--blue-50)`
it has hard-coded a theme; when it says `background: var(--surface-raised)` it works in dark mode,
in a high-contrast mode, and in a rebrand, for free.

A third layer — component tokens (`--button-bg` → `--accent`) — is worth adding only on large
systems with many contributors. On a single product it is ceremony.

## 2. Color

Author in `oklch()`. It is perceptually uniform, which means a lightness ramp actually looks like
an even ramp, and mixing does not pass through muddy grey the way `hsl` and hex interpolation do.

```css
:root {
  --accent-500: oklch(0.62 0.19 258);
  --accent-600: oklch(0.54 0.19 258);   /* same chroma+hue, lower L → predictable */
}
```

Palette shape that works for almost any product:

- **One accent**, used scarcely. Color hierarchy only works through scarcity — one bright CTA on a
  neutral page is a beacon, four are just a page.
- **A neutral ramp**, 8–10 steps, very slightly tinted toward the accent hue so greys feel
  intentional rather than default. `oklch(0.55 0.01 258)` reads as considered; `#808080` does not.
- **Semantic states** — success, warning, danger, info. Never carry meaning by color alone; pair
  with an icon or a word. Colorblind users and greyscale printouts both depend on this.
- **Optional secondary/support hue** only if the product genuinely has two axes of meaning.

Derive rather than hand-pick where you can: `color-mix(in oklch, var(--accent) 12%, var(--surface))`
gives a tinted surface guaranteed to relate to the accent.

Contrast is a constraint on the palette, not a check afterwards. Body text ≥ 4.5:1 against its
surface, large text and UI boundaries ≥ 3:1. If the brand accent fails against white, you need an
accent-on-light variant — not a waiver.

## 3. Theming

Use `light-dark()` so a theme is a property of the system rather than a duplicated stylesheet:

```css
:root {
  color-scheme: light dark;
  --surface:      light-dark(oklch(0.99 0.003 258), oklch(0.18 0.012 258));
  --surface-raised: light-dark(oklch(1 0 0),        oklch(0.22 0.014 258));
  --text:         light-dark(oklch(0.22 0.02 258),  oklch(0.95 0.008 258));
  --text-muted:   light-dark(oklch(0.50 0.02 258),  oklch(0.70 0.012 258));
  --border:       light-dark(oklch(0.90 0.008 258), oklch(0.30 0.014 258));
}
[data-theme="light"] { color-scheme: light; }
[data-theme="dark"]  { color-scheme: dark; }
```

Dark mode is not an inversion. Two rules that matter more than the rest:

- **Do not use pure black or pure white.** Near-black `oklch(0.18 …)` and near-white reduce halation
  and eye strain. Pure `#000` surfaces make elevation impossible to express.
- **Elevation flips.** In light mode, raised surfaces get shadows. In dark mode, raised surfaces
  get *lighter*, because shadow is invisible on dark. Build both into the semantic tokens.

Saturated accents usually need to be lightened and slightly desaturated in dark mode to stay
readable — hence the `light-dark()` pairs rather than one value.

## 4. Typography

Three roles, at most: a **display** face with personality used with restraint, a **body** face
chosen for reading, and a **utility/mono** face if the product shows data, code, IDs, or numbers.
Two faces is often the right answer; four is always the wrong one.

Pairing that works: high-contrast or characterful display + neutral humanist body. Pairing that
signals defaults: the same geometric sans at two weights for everything.

Each role gets its own fluid curve. Display shrinks aggressively; body barely moves. See
`responsive-matrix.md` §9 for the scale and the reasoning.

Other things that carry as much hierarchy as size does:

```css
--leading-tight: 1.1;    /* display */
--leading-body:  1.6;    /* body — 1.5 minimum for accessibility */
--tracking-display: -0.02em;   /* large type needs negative tracking */
--tracking-caps: 0.08em;       /* small caps/eyebrows need positive */
--measure: 68ch;               /* reading column cap */
```

Weight contrast between hierarchy levels usually does more than size contrast. A 24px bold subhead
can outrank a 40px light headline — check the actual perceived weight, not the number.

Use tabular figures (`font-variant-numeric: tabular-nums`) anywhere numbers align in columns or
update in place. Without it, changing numbers jitter.

## 5. Space, radius, elevation

**Space** — one scale, used for everything, no exceptions:

```css
--space-1: 0.25rem;  --space-2: 0.5rem;   --space-3: 0.75rem;
--space-4: 1rem;     --space-5: 1.5rem;   --space-6: 2rem;
--space-7: 3rem;     --space-8: 4rem;     --space-9: 6rem;
```

Space is structural, not leftover. Generous space around an element communicates importance
independently of size, and the relationship between clutter and cognitive load is multiplicative —
the brain pays to parse each element *and* to resolve the relationships between them. Removing
elements and adding space improves both at once.

The related discipline is **proximity**: elements that belong together must be closer to each other
than to anything else. A label 16px from its input and 12px from the next field is actively lying
about the structure. Gaps between groups should be clearly larger than gaps within groups.

**Radius** — three values maximum (`sm`, `md`, `lg`) plus `full` for pills. Radius should stay
consistent across the product; mixed radii read as unfinished. Nested radii need the inner value to
be smaller than the outer by roughly the padding, or the curves look wrong.

**Elevation** — four levels at most, each a named token pairing shadow (light mode) with surface
lightness (dark mode). Layered soft shadows read as real; a single hard `0 2px 4px` reads as 2014.

## 6. Motion

Motion communicates. Anything that does not communicate is noise, and noise costs performance and
alienates motion-sensitive users.

```css
:root {
  --dur-fast:   120ms;   /* state change: hover, toggle, focus */
  --dur-base:   200ms;   /* element enter/exit, dropdown, tooltip */
  --dur-slow:   320ms;   /* layout change, sheet, page transition */
  --ease-out:   cubic-bezier(0.2, 0, 0, 1);      /* things arriving */
  --ease-in:    cubic-bezier(0.6, 0, 1, 1);      /* things leaving */
  --ease-spring: linear(0, 0.4 20%, 1.02 60%, 1);/* playful emphasis, sparingly */
}
```

What motion is for:

- **Orientation** — where did this come from, where did it go. A sheet that slides up from the
  button that opened it builds a spatial model; one that fades in from nowhere does not.
- **Continuity** — View Transitions API for route and state changes, so an element that persists
  across two states visibly persists rather than being destroyed and recreated.
- **Feedback** — confirming an action registered. This is the one place a deliberate small delay
  helps: on infrequent critical writes (payment, password change, destructive confirm), an explicit
  processing state reads as more trustworthy than an instant success flash, because instant success
  looks like nothing happened.
- **Attention** — one element, one moment, when something genuinely needs to be noticed.

What motion is not for: making a static page feel busy, animating every element on scroll, hover
effects on non-interactive elements, or decorative parallax.

Speed guidance: interactions the user does constantly should be fast (≤150ms) or the product feels
sluggish; transitions that carry information can be slower. Anything over 400ms needs a reason.

**Reduced motion is built in from the start, not bolted on:**

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

Prefer replacing motion with a cross-fade rather than removing feedback entirely — the user still
needs to know something changed. For products with significant ambient motion, expose a visible
reduce-motion toggle rather than relying on the OS setting being correct.

Modern platform features worth using where support allows: `@starting-style` for enter animations
without JS, `transition-behavior: allow-discrete` for animating `display`, scroll-driven animations
via `animation-timeline`, `interpolate-size: allow-keywords` for animating to `height: auto`, and
`popover` + CSS anchor positioning for overlays without a positioning library.

## 7. Accessibility floor

Not a stage, a constraint on every stage. The non-negotiables:

- Contrast ratios met (§2). Verify, do not estimate.
- Visible keyboard focus on every interactive element. `:focus-visible` with a real, high-contrast
  ring — never `outline: none` without a replacement.
- Tab order matches visual order. Test by tabbing through the whole screen.
- Touch targets ≥ 44px, ≥ 8px apart.
- Semantic HTML before ARIA. A `<button>` beats a `<div role="button">` every time.
- All state conveyed by more than color.
- Form inputs have persistent visible labels — placeholder-only labelling fails as soon as the user
  types, and fails harder for screen readers.
- Errors say what went wrong and how to fix it, adjacent to the field, and are announced.
- Body line-height ≥ 1.5, paragraph spacing ≥ 2× font size.
- The page survives 200% zoom and a 320px viewport without loss of function.
- Images have meaningful alt text, or empty alt if genuinely decorative.
- Motion respects `prefers-reduced-motion`.

## 8. Naming discipline

Name by role, not by appearance. `--surface-raised` survives a redesign; `--light-grey-card` does
not. `--danger` survives; `--red` breaks the moment the danger color becomes orange.

Keep names short and predictable enough that a contributor can guess one correctly without opening
the file. If the token list needs a lookup table to use, it is too clever.

Cap the total count. A design system with 200 tokens has 190 that nobody uses and three that
everybody misuses. Ruthless scarcity in the token layer is what makes the product feel coherent.
