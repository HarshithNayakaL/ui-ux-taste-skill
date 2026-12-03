# Failure Catalog

Bugs that survive visual review. Every entry here shipped in real work, passed a screenshot check,
and was only caught by measuring the DOM or testing on a physical device.

They are collected because they share a property: **the build looks correct to the person who built
it.** You cannot find these by looking harder. You find them by emulating the right input modality,
shrinking the right viewport, or reading a number off the element.

Use this two ways: scan it before building (so you don't write them), and walk it during Stage 7
(so you don't ship them).

## Contents

1. Input modality — desktop assumptions on touch hardware
2. Mobile viewport and the on-screen keyboard
3. Stacking, overlays, and z-index
4. Layout primitives that silently no-op
5. Theme and color
6. Dependencies and environment
7. Reasoning failures — bugs in the fix, not the code
8. Build and integration traps

---

## 1. Input modality — desktop assumptions on touch hardware

### 1.1 Hover-only reveal — controls that do not exist on touch

**Symptom:** A user on a phone reports a control is "missing." It works fine for you.

**Cause:** `opacity: 0` (or `visibility: hidden`, or `display: none`) with a `:hover` rule to reveal
it. Touchscreens have no hover state to enter, so the reveal never fires. The control is in the DOM,
is focusable, has correct dimensions — and is permanently invisible.

```css
.row-action { opacity: 0; }
.row:hover .row-action { opacity: 1; }   /* never true on touch */
```

**Detect:** Launch with touch emulation (`hasTouch: true, isMobile: true`), then read
`getComputedStyle(el).opacity` **without any interaction**. Anything interactive reading `0` is
unreachable. Grep your CSS for `:hover` paired with `opacity: 0` / `visibility` / `display`.

**Fix:** Gate on capability, not width — a touch laptop and a tablet in landscape need this too:

```css
@media (hover: none) {
  .row-action { opacity: 1; }
}
```

**Why width-based breakpoints are wrong here:** `max-width: 768px` misses touch laptops and
large tablets, and wrongly catches a mouse user with a narrow window who *does* have hover.

### 1.2 Autofocus on load — keyboard ambush and scroll displacement

**Symptom:** Page opens on mobile already scrolled somewhere strange, or the keyboard covers the
content before the user has tapped anything.

**Cause:** `element.focus()` at boot. Focus scrolls ancestors to reveal the element — including the
body, which some engines will shift even under `overflow: hidden` — and on touch it opens the OS
keyboard uninvited.

**Detect:** Load at a phone profile, then read `document.body.scrollTop` and the bounding box of
your header. Both should be at origin.

**Fix:** Skip autofocus where there is no hover (`window.innerWidth`/`matchMedia('(hover: none)')`),
and use `focus({ preventScroll: true })` everywhere else.

---

## 2. Mobile viewport and the on-screen keyboard

This cluster produces the worst-looking failures — content floating in a blank void — and is the
single most common gap in AI-built mobile layouts.

### 2.1 Percentage/viewport height collapses when the keyboard opens

**Symptom:** Keyboard opens; the composer floats mid-screen with a large empty gap where the
content used to be. Header stays pinned.

**Cause:** `html, body { height: 100%; overflow: hidden; }`. The keyboard shrinks the *visual*
viewport but not necessarily the *layout* viewport, so `100%`/`100vh` keeps its old value. The page
now has nothing scrollable to reveal the focused input, so the browser pans the entire visual
viewport instead — dragging your fixed layout out of frame.

**Fix — layered, because no single tier is universally supported:**

```css
body {
  position: fixed;            /* no page to pan; forces a real resize */
  left: 0; right: 0;
  top: var(--app-top, 0px);   /* see 2.2 */
  height: 100%;               /* ancient fallback */
  height: 100dvh;             /* spec-level dynamic viewport */
  height: var(--app-h, 100dvh); /* JS-driven, most reliable */
  overflow: hidden;
}
```

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
```

`interactive-widget=resizes-content` asks the browser to shrink the layout viewport rather than
overlay or pan. Support is not universal, which is why the JS tier exists.

### 2.2 The viewport *pans* rather than resizes

**Symptom:** Height is correct, but the whole app sits shifted — top cut off, bottom floating.

**Cause:** `--app-h` fixes a *size*. Some engines keep the layout viewport full-height and scroll
the visual viewport to reveal the input, which is a *position* change. A `position: fixed` element
anchored to `top: 0` is anchored to the layout viewport, not to what is visible.

**Fix:** Track `visualViewport.offsetTop` too:

```js
function syncViewport() {
  const vv = window.visualViewport;
  const root = document.documentElement.style;
  root.setProperty('--app-h',   `${vv ? vv.height    : innerHeight}px`);
  root.setProperty('--app-top', `${vv ? vv.offsetTop : 0}px`);
}
syncViewport();
visualViewport?.addEventListener('resize', syncViewport);
visualViewport?.addEventListener('scroll', syncViewport);
addEventListener('resize', syncViewport);
addEventListener('orientationchange', syncViewport);
```

### 2.3 Scroll position goes stale when the viewport shrinks

**Symptom:** The last item in a scrolling list — often the action row under the newest message —
sits behind the fixed composer after the keyboard opens.

**Cause:** Shrinking the scroll container changes `clientHeight`. It does **not** move `scrollTop`.
Content that was flush with the bottom is now underneath whatever is pinned below.

**Fix:** Decide *before* the mutation, act *after* it. See §7.1 — this is where the subtle version
of this bug lives.

```js
const wasAtBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 48;  // before
setViewportVars();                                                          // mutate
if (wasAtBottom) requestAnimationFrame(pinBottom);                          // after
```

Also pin on the `focus` event of the input itself. Focus is what *causes* the keyboard; waiting for
a viewport event means reacting several hundred milliseconds late.

### 2.4 `scroll-behavior: smooth` sabotages programmatic correction

**Symptom:** A scroll correction "works" but visibly lags, or measurements of `scrollTop` return
drifting values that never match what you set.

**Cause:** `scroll-behavior: smooth` on the container applies to `element.scrollTop = x` too, not
just user scrolling. Your correction animates over several hundred ms — stacking on top of the
keyboard's own animation, and extending the exact window you were trying to close.

**Detect:** Set `scrollTop`, read it back over several intervals. Drifting values (`1717 → 945 →
435 → 400`) mean an animation is in flight, not that something is fighting you.

**Fix:** Opt out per call where the scroll is a correction rather than a nicety:

```js
el.scrollTo({ top: el.scrollHeight, behavior: 'instant' });
```

Keep `smooth` for user-facing flows; use `instant` when closing a layout gap.

---

## 3. Stacking, overlays, and z-index

### 3.1 A panel rendered beneath its own backdrop

**Symptom:** Open the menu; the menu itself appears dimmed or blurred.

**Cause:** The scrim/backdrop has a higher `z-index` than the panel it is supposed to sit behind.
Easy to introduce when the scrim and the panel are styled in different sections of a stylesheet.

**Detect:** With the overlay open, `document.elementFromPoint(x, y)` at the panel's center. It must
return panel content, not the scrim.

**Fix:** Write the stack down as an ordered scale and keep it in one place:

```css
:root { --z-panel: 65; --z-scrim: 60; --z-modal: 70; --z-toast: 90; }
```

### 3.2 An overlay that covers its own dismiss control

**Symptom:** Opening a panel on mobile traps the user — the button that opened it is now underneath
it, and there is no visible close.

**Cause:** A full-height side panel that overlays the header on small screens, where the toggle
lives. Fine on desktop where the panel is a grid column.

**Detect:** Open each overlay at 390px and confirm a visible, tappable dismiss exists *inside* the
overlay — then actually tap it in the test.

**Fix:** Every overlay that can cover its own trigger needs its own close affordance at that
breakpoint. Scrim-tap alone is not enough when the scrim is a sliver.

### 3.3 Header control overflow at narrow widths

**Symptom:** The rightmost icon is clipped off-screen on a phone.

**Detect:** `documentElement.scrollWidth <= innerWidth` at 320/360/390/430, **and** check the
bounding box of the last control: `rect.right <= innerWidth`. The overflow check alone can pass
while a control is clipped by a parent.

**Fix:** Drop controls that have another route on mobile (a command palette is a keyboard
affordance — hide it), then tighten padding. Do not shrink tap targets below 44px to make room.

---

## 4. Layout primitives that silently no-op

These produce no error. The CSS is simply ignored.

### 4.1 Inline elements ignore width and height

**Symptom:** A meter, bar, or fill renders at zero size regardless of the value you set.

**Cause:** `<span>` is `display: inline`. Inline boxes ignore `width` and `height` entirely. The
element exists, has the right background, and paints nothing.

```html
<span class="track"><span class="fill" style="width: 74%"></span></span>
```

A flex or grid *item* is blockified automatically — which is why the outer track works and the
inner fill does not, making this genuinely confusing to spot.

**Detect:** Read back the rendered size: `el.getBoundingClientRect().width` ≈ 0 while the style
says `74%`.

**Fix:** `display: block` on the fill.

### 4.2 Flex direction defaults to row — stacked children end up side by side

**Symptom:** A message bubble and its action buttons sit on one line; the bubble looks pushed toward
the middle instead of hugging its edge.

**Cause:** `display: flex; justify-content: flex-end;` with no `flex-direction`. Two children are
laid out as a **row**, right-aligned as a group. A `margin-top` on the second child shifts it a few
pixels down, which makes it look *almost* stacked and disguises the real cause.

**Detect:** Compare boxes: stacked means `second.y >= first.y + first.height`. Also compare right
edges — genuinely stacked, right-aligned children share a right edge.

**Fix:** `flex-direction: column; align-items: flex-end;`

**Note how this one hid:** the action row was `opacity: 0` until hover (§1.1), so on touch it was
invisible, and so was its broken position. Fixing the hover bug exposed it. Expect this — see §7.2.

---

## 5. Theme and color

### 5.1 A `var()` fallback chain that breaks in one theme

**Symptom:** A control is invisible — black text on a black fill — in exactly one theme.

**Cause:** A shared rule where the background comes from a variable with a fallback, but the
foreground is hard-coded for the *other* branch:

```css
.pill[aria-pressed="true"] {
  background: var(--lane, var(--fg));  /* lane hue, else --fg (near-black in light) */
  color: var(--on-lane);               /* always near-black → black on black */
}
```

**Detect:** Compute contrast between resolved `color` and `background-color` in **both** themes for
every state, not just the default one.

**Fix:** Make the foreground travel with the background — set both from JS alongside each other, or
give the fallback branch its own rule.

### 5.2 "Unlit" states that read as lit in the other theme

**Symptom:** An empty meter looks full. A disabled segment looks active.

**Cause:** The unlit track uses a surface token that is near-white in light mode, sitting on a pale
panel. In dark mode it reads as a recessed groove; in light mode it reads as a filled bar.

**Fix:** Give tracks a dedicated token defined per theme (`--track`), rather than reusing a surface
color chosen for dark mode.

### 5.3 Per-item contrast passes; the set is inconsistent

**Symptom:** One color in a family looks weak next to the others. Every one passes AA.

**Cause:** Threshold checks are per-item. A palette can have members at 12.5:1, 12.0:1, and 5.6:1 —
all passing 4.5:1, all visibly inconsistent when adjacent.

**Detect:** Compute the ratio for every member of a set and **compare them to each other**, not just
to the threshold:

```js
const lin = c => (c/=255) <= 0.03928 ? c/12.92 : ((c+0.055)/1.055)**2.4;
const L = h => { const [r,g,b] = [1,3,5].map(i => parseInt(h.slice(i,i+2),16));
                 return 0.2126*lin(r) + 0.7152*lin(g) + 0.0722*lin(b); };
const ratio = (a,b) => { const [x,y] = [L(a),L(b)].sort((p,q)=>q-p); return (x+0.05)/(y+0.05); };
```

**Fix:** Lighten or darken the outlier until the spread is tight. Passing the floor is not the goal;
looking like one system is.

---

## 6. Dependencies and environment

### 6.1 A blocked CDN takes the whole app down

**Symptom:** Blank page or unstyled content in a restricted network, a corporate proxy, a region
that blocks the host, or simply a slow connection.

**Cause:** Top-level code calls into a CDN global (`marked.parse`, `hljs.highlightElement`) with no
guard. One failed `<script>` throws a `ReferenceError` and every listener after it never binds.

**Detect:** Block the CDN host and load the page. In Playwright: `page.route(/cdn\./, r => r.abort())`.
The app should degrade, not die.

**Fix:** Feature-detect and provide a reduced path:

```js
if (window.marked) marked.setOptions({ gfm: true });
const render = md => window.marked ? marked.parse(md) : escapeAndWrap(md);
```

The fallback does not need to be good. It needs to keep the product usable.

---

## 7. Reasoning failures — bugs in the fix, not the code

The hardest ones. The code does what you wrote; what you wrote encodes a wrong assumption.

### 7.1 Self-invalidating measurement

**The pattern:** You check a condition *after* the event that changes that condition, then act on
the result.

Concretely: "is the user scrolled to the bottom?" measured as
`scrollHeight - scrollTop - clientHeight < 48`, evaluated *after* the keyboard shrank the container.
Shrinking `clientHeight` reveals overflow that was previously hidden, so the distance balloons. The
check is now guaranteed to answer "no" **precisely in the situation it exists to catch.**

It gets worse when one function serves as both the decision and the action, because the action
re-derives the decision from post-mutation state:

```js
// Broken: re-checks the threshold at execution time, after the shrink
function pinIfNear() {
  if (el.scrollHeight - el.scrollTop - el.clientHeight < 48) el.scrollTop = el.scrollHeight;
}
```

**Fix — separate decision from action:**

```js
function pinBottom() { el.scrollTo({ top: el.scrollHeight, behavior: 'instant' }); }  // no guard

const wasAtBottom = /* measured BEFORE the mutation */;
mutate();
if (wasAtBottom) requestAnimationFrame(pinBottom);
```

**Generalize it:** any time a fix reads state to decide whether to apply itself, ask *what changed
between the read and the act, and did my own change invalidate the reading.* Capture before,
apply after, and never let the action re-litigate the decision.

### 7.2 A fix exposes the bug it was hiding

Invisible controls hide their own broken layout. Making them visible reveals it, and the new bug
looks like a regression you just introduced.

**Do not assume you caused it.** Check whether the newly visible thing was always wrong. Say so
plainly when reporting — "this has been broken since the redesign; it only became visible when the
hover gate was removed" is more useful than silently fixing it, because it tells the reviewer where
else to look.

**Expect layers.** Budget for a second pass after any fix that makes previously hidden UI visible.

### 7.3 Trusting the claim instead of the deployment

Before treating a bug report as a new bug, confirm what is actually deployed:

```bash
curl -sS https://app.example.com/ | grep -o '<meta name="viewport"[^>]*>'
```

A report against a stale build and a real regression look identical in a screenshot. Checking takes
ten seconds and decides whether you are debugging or waiting for a deploy.

---

## 8. Build and integration traps

Not rendering bugs — these break at build, mount or commit time. They cost an afternoon each the
first time you meet them and five minutes every time after.

### 8.1 A strict CSP blocks components that inject `<style>`

A `style-src 'self'` policy silently kills any library that writes a `<style>` tag at runtime — the
component mounts, renders unstyled, and throws nothing useful. The page looks like a CSS build
failure rather than a policy refusal.

Check the console for CSP violation reports, then extract the library's CSS to a real file and
import it. Do not widen the policy to `'unsafe-inline'` to make a component work.

### 8.2 Old global CSS overrides Tailwind

Legacy global stylesheets load at the same specificity as utility classes and win on source order,
so utilities appear to do nothing on exactly the elements the old CSS touched. Wrap the legacy
sheet in `@layer base` — layered styles lose to unlayered utilities regardless of source order:

```css
@layer base {
  /* legacy global stylesheet here */
}
```

This is also the fix when a utility works on a new component and not on an old one.

### 8.3 Base UI's `data-orientation` needs custom variants

Base UI components express orientation as `data-orientation="horizontal|vertical"`, which Tailwind
has no built-in variant for. Register them once rather than writing arbitrary-variant selectors at
every call site:

```js
matchVariant('orientation', (v) => `&[data-orientation="${v}"]`)
```

### 8.4 A React root mounted from a click handler crashes on unmount

Creating a root inside a click handler and swapping it synchronously throws `removeChild` — React
is unmounting a node the handler is still inside. Two fixes, both needed:

- Defer the swap with `setTimeout(..., 0)` so the handler finishes first.
- Give each view its own host element rather than reusing one container.

### 8.5 Pushing over remote commits

Merge remote commits on `main` before pushing — never force-push a shared branch. After the merge,
**rebuild generated assets**: a merge resolves source files, not build output, and a stale bundle
committed over a merged source tree produces a deployment that matches neither side.
