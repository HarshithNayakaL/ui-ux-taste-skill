# ASCII Wireframing

The wireframe is the cheapest place to be wrong. Everything in this file exists to make being
wrong fast and legible.

## Contents

1. Why ASCII
2. Notation legend
3. Annotation rules
4. The multi-viewport template
5. Worked example — marketing landing
6. Worked example — app dashboard
7. Worked example — mobile flow with fold variant
8. Common layout failures the wireframe should expose
9. Handoff: wireframe → build

---

## 1. Why ASCII

Figma is better at fidelity. ASCII is better at speed, at diffing, at surviving a chat window,
and at forcing the question *what actually goes here* before the question *what color is it*.
A wireframe that takes ninety seconds gets revised five times. A mockup that takes an hour gets
defended.

It also removes the escape hatch. You cannot hide a weak hierarchy behind a gradient in monospace.

## 2. Notation legend

Use these consistently. The point is that a reader who has seen one of your wireframes can read
all of them without a key.

**Content blocks**

| Glyph | Means |
|---|---|
| `▓▓▓▓` | Display / heading text — heaviest weight in the hierarchy |
| `▒▒▒▒` | Media: image, video, illustration, chart, map |
| `░░░░` | Body copy — repeat lines to indicate approximate length |
| `····` | Muted / secondary / caption text |
| `▪ ▪ ▪` | List items or repeated cards |
| `···` | Truncation or "more of the same continues" |

**Controls**

| Glyph | Means |
|---|---|
| `( Label )` | Primary button — filled, one per screen region |
| `[ Label ]` | Secondary button — outlined or ghost |
| `[▾ Label]` | Select / dropdown |
| `[_______]` | Text input |
| `[✓] [ ]` | Checkbox checked / unchecked |
| `(•) ( )` | Radio selected / unselected |
| `[ ●——]` | Toggle, on / off shown by knob position |
| `(○)` | Icon button — always annotate the intended Hugeicons name |
| `▸ ▾` | Collapsed / expanded disclosure |
| `‹ ›` | Carousel or pagination affordance |

**Structure**

| Glyph | Means |
|---|---|
| `┌─┐ │ └─┘` | Viewport or container boundary |
| `├───┤` | Section divider inside a container |
| `╎` | Fold / hinge line on a foldable — nothing interactive crosses this |
| `⌁` | Scroll boundary — content continues past the fold of the screen |
| `▲` `▼` | Sticky-to-top / sticky-to-bottom element |
| `⟨fixed⟩` | Element is position-fixed and needs safe-area handling |
| `⋯⋯⋯` | Overlay / modal / sheet boundary |

## 3. Annotation rules

An unannotated wireframe is a drawing. Annotate every meaningful block to the right of the frame,
or on a numbered legend under it if the frame is dense. Each annotation carries:

```
<what it is> · <type role or size> · <behaviour>
```

Examples:

```
header · 56 · sticky, blurs on scroll
h1 · display · clamp(2rem, 5vw, 3.5rem)
card grid · 3-up ≥1024, 2-up ≥640, 1-up below · container query, not media
CTA · 48 min target · bottom-anchored under 640, inline above
avatar row · 32 · truncates to "+4" past 5 items
```

Three annotations are always worth writing explicitly because they are the ones that get forgotten:

- **What happens when the content is longer than expected** (long names, 40-item lists, no data).
- **What happens at the smallest viewport** for this specific block.
- **Which element is the primary action** — exactly one per screen region.

## 4. The multi-viewport template

Always draw mobile first, left to right in increasing width. Drawing desktop first and shrinking is
the single most common cause of mobile layouts that feel like afterthoughts.

```
┌─ mobile · 390 ─────────────┐   ┌─ tablet · 834 ──────────────────────┐
│                            │   │                                     │
└────────────────────────────┘   └─────────────────────────────────────┘

┌─ desktop · 1440 ──────────────────────────────────────────────────┐
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
```

Add a fourth frame only when it earns its place:

- `fold-open · 690` — consumer mobile products, book-posture foldables.
- `ultrawide · 2560` — anything where a user might realistically maximize on a 34" monitor.
- `compact · 320` — regulated/enterprise contexts, older devices, or when the user says so.

Between frames, state in one line **what changes and why**. That sentence is the responsive spec:

> *834 → 1440: sidebar becomes permanent instead of a drawer, because at 1440 the nav costs 240px
> of a 1440px canvas rather than 240 of 834, and persistent nav beats a click for repeat-visit tools.*

## 5. Worked example — marketing landing

```
┌─ mobile · 390 ────────────────────┐
│ ⟨fixed⟩ Meridian        (○ menu)  │  ① header · 56 · sticky, translucent
├───────────────────────────────────┤
│                                   │
│  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓                │  ② h1 · clamp(2.25rem, 8vw, 4rem)
│  ▓▓▓▓▓▓▓▓▓                        │     two lines by design, balanced wrap
│                                   │
│  ░░░░░░░░░░░░░░░░░░░░░░░░         │  ③ subhead · 17/1.55 · max 38ch
│  ░░░░░░░░░░░░░░                   │
│                                   │
│  ( Start free )                   │  ④ primary · full-width under 480
│  [ See how it works ]             │     secondary stacks below, not beside
│                                   │
│  ▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒          │  ⑤ product shot · 4:3 · lazy, no CLS
│  ▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒          │
│                             ⌁     │
└───────────────────────────────────┘

┌─ desktop · 1440 ──────────────────────────────────────────────────────┐
│ Meridian    Product  Pricing  Docs              [Sign in] ( Start )   │  ① nav expands, no menu icon
├───────────────────────────────────────────────────────────────────────┤
│                                        │                              │
│  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓                │   ▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒   │  ②③⑤ two-column
│  ▓▓▓▓▓▓▓▓▓▓▓                          │   ▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒   │  copy 46ch max
│                                        │   ▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒   │  media 55% of grid
│  ░░░░░░░░░░░░░░░░░░░░░░░░░░           │   ▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒   │
│                                        │                              │
│  ( Start free )  [ See how it works ] │                              │  ④ inline pair, auto width
│                                        │                              │
└───────────────────────────────────────────────────────────────────────┘
```

> *390 → 1440: hero goes single-column stacked to two-column split, because the product shot is
> the proof and at 390 it competes with the CTA for the first screenful, while at 1440 it can sit
> beside the copy without pushing the CTA below the fold.*

## 6. Worked example — app dashboard

```
┌─ desktop · 1440 ──────────────────────────────────────────────────────────┐
│ ⟨fixed⟩ ▲ Ledger    [_____ search ____]        (○ bell) (○ avatar)       │ ① topbar · 56
├──────────┬────────────────────────────────────────────────────────────────┤
│ ○ Home   │  ▓▓▓▓▓▓▓▓▓▓▓            [▾ Last 30 days]   [ Export ]         │ ② page head
│ ○ Flows  │                                                                │
│ ○ Runs   │  ┌────────────┐ ┌────────────┐ ┌────────────┐                 │ ③ stat cards · container
│ ○ Logs   │  │ ····       │ │ ····       │ │ ····       │                 │    query, 3-up ≥900px
│ ○ Keys   │  │ ▓▓▓▓       │ │ ▓▓▓▓       │ │ ▓▓▓▓       │                 │    of the CONTENT area
│          │  │ ····  ▒▒▒▒ │ │ ····  ▒▒▒▒ │ │ ····  ▒▒▒▒ │                 │    not the viewport
│ ────────  │  └────────────┘ └────────────┘ └────────────┘                 │
│ ○ Settings│                                                                │
│           │  ▓▓▓▓▓▓▓                                    [▾ All statuses]  │ ④ table head
│ ⟨fixed⟩▼  │  ├──────────────────────────────────────────────────────────┤ │
│ ○ Help    │  │ ▪ ░░░░░░░░░░   ····     ● ok      ····        ▸          │ │ ⑤ row · 52 · whole row
│           │  │ ▪ ░░░░░░░░░░   ····     ● failed  ····        ▸          │ │    is the click target
│           │  │ ▪ ░░░░░░░░░░   ····     ● ok      ····        ▸          │ │    status = dot + word,
│           │  │ ···                                                      │ │    never color alone
│  240      │  └──────────────────────────────────────────────────────────┘ │
└──────────┴────────────────────────────────────────────────────────────────┘

┌─ mobile · 390 ────────────────────┐
│ ⟨fixed⟩▲ Ledger      (○) (○)      │ ① topbar, search → icon
├───────────────────────────────────┤
│ ▓▓▓▓▓▓▓▓▓▓                        │ ② head, filters collapse
│ [▾ 30 days] [▾ All]               │
│                                   │
│ ┌───────────────────────────────┐ │ ③ stat cards → 1-up,
│ │ ····                          │ │    horizontal scroll is a
│ │ ▓▓▓▓                    ▒▒▒▒  │ │    trap on touch; stack
│ └───────────────────────────────┘ │
│ ┌───────────────────────────────┐ │
│ │ ····                          │ │
│ └───────────────────────────────┘ │
│                                   │
│ ▪ ░░░░░░░░░░░  ● ok           ▸  │ ⑤ table → card list.
│ ▪ ░░░░░░░░░░░  ● failed       ▸  │    Tables do not shrink,
│ ▪ ░░░░░░░░░░░  ● ok           ▸  │    they become lists.
│                             ⌁     │
├───────────────────────────────────┤
│ ⟨fixed⟩▼ ○Home ○Flows ○Runs ○More │ ⑥ sidebar → bottom bar,
└───────────────────────────────────┘    safe-area padded
```

> *The sidebar does not become a hamburger drawer. For a tool people open twenty times a day,
> a bottom bar keeps the four most-used destinations at one tap and in thumb reach; a drawer
> makes every navigation two taps and hides the app's own shape.*

## 7. Worked example — mobile flow with fold variant

```
┌─ mobile · 390 ────────────┐   ┌─ fold-open · 690 ──────────────────────┐
│ ‹ Back        Checkout    │   │ ‹ Back              Checkout           │
├───────────────────────────┤   ├──────────────────────╎─────────────────┤
│ ▪ ▒▒  ░░░░░░░░    ····    │   │ ▪ ▒▒ ░░░░░░  ····    ╎ ▓▓▓▓▓▓▓         │
│ ▪ ▒▒  ░░░░░░░░    ····    │   │ ▪ ▒▒ ░░░░░░  ····    ╎ ░░░░░  ····     │
│                           │   │ ▪ ▒▒ ░░░░░░  ····    ╎ ░░░░░  ····     │
│ ────────────────────────  │   │                      ╎ ──────────────  │
│ ░░░░░░░░           ····   │   │                      ╎ ▓▓▓▓    ▓▓▓▓    │
│ ▓▓▓▓▓▓             ▓▓▓▓   │   │                      ╎                 │
│                           │   │                      ╎ ( Pay now )     │
│ ⟨fixed⟩▼ ( Pay now )      │   │                      ╎                 │
└───────────────────────────┘   └──────────────────────╎─────────────────┘
        safe-area-inset-bottom            summary column sits entirely
        added to the CTA padding          right of the hinge — the CTA
                                          never straddles `╎`
```

The hinge rule is simple and absolute: **no interactive element and no single line of running text
crosses the `╎`.** Split content along the segment boundary, or keep it entirely in one segment.

## 8. Common layout failures the wireframe should expose

If your wireframe does not answer these, it is not finished:

- **The 40-character name.** Every place a user-supplied string appears, what happens when it is
  long? Truncate, wrap, or scale — pick one and draw it.
- **The empty list.** Draw the zero-state frame. It needs a reason and an action, not a shrug.
- **The 200-item list.** Pagination, virtualization, or infinite scroll — decide in the wireframe.
- **The second primary button.** If two `( )` buttons appear in one region, one of them is lying.
- **The table on a phone.** Tables do not scale down. Decide now: card list, horizontal scroll with
  a pinned first column, or a reduced column set.
- **The fixed bottom bar plus keyboard.** On mobile, when the keyboard opens, where does the CTA go?
- **The modal on a 390 screen.** Most modals should be full-screen sheets below 640.
- **The 2560px monitor.** What is capped and what keeps growing?

## 9. Handoff: wireframe → build

Once approved, the wireframe becomes the contract for the build. Carry these across literally:

1. Each annotated block becomes a component with the stated size role.
2. Each "what changes and why" line becomes a specific media or container query.
3. Each `⟨fixed⟩` becomes a safe-area-aware fixed element.
4. Each `⌁` becomes a deliberate scroll-boundary treatment (fade, sticky header shrink, nothing).
5. Each `(○)` becomes a named Hugeicons import — confirm the exact name, do not guess it.

When the build diverges from the approved wireframe, say so and say why. Silent divergence is how
an approved design becomes an unapproved one.
