# Device Verification

How to prove a built UI actually works, rather than believing it does.

The governing idea: **a screenshot shows you what you expected to see.** You render the page, it
looks like the thing in your head, and you move on. Every bug in `failure-catalog.md` passed that
check. They died when someone read a number off the element instead.

This file is the practical half of Stage 7. `failure-catalog.md` is *what* goes wrong; this is
*how to catch it*.

## Contents

1. The floor — run the bundled audit first
2. Device profiles that matter
3. Recipes — the checks worth writing by hand
4. How verification lies to you
5. Reporting a fix
6. The review loop

---

## 1. The floor — run the bundled audit first

Most of the mechanical checks are the same on every project, so they are bundled rather than
rewritten each time:

```bash
node scripts/ui-audit.mjs http://localhost:3000
node scripts/ui-audit.mjs http://localhost:3000 --json report.json   # machine-readable
```

It sweeps widths for horizontal overflow, finds interactive elements that are invisible without
hover, measures tap targets, checks contrast in both themes, simulates a keyboard and looks for
overlap, and reports console and page errors.

Requires `playwright-core` and a Chromium binary. If the environment has one preinstalled
(commonly at `/opt/pw-browsers/`), point at it with `CHROMIUM_PATH`; otherwise `npx playwright
install chromium`.

**What the audit cannot do:** it does not know your product. It cannot tell you the routing badge
is showing the wrong lane, that the empty state reads badly, or that two elements which *should*
relate visually do not. It clears the mechanical floor so your attention goes to judgment. Treat a
clean audit as permission to start looking, not as a pass.

## 2. Device profiles that matter

Testing "mobile" as a 390px-wide desktop browser is the single most common false negative. A real
phone differs in input modality, viewport behavior under the keyboard, and device pixel ratio.

```js
const phone = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  hasTouch: true,      // makes (hover: none) and (pointer: coarse) match
  isMobile: true,      // enables mobile viewport semantics
};
```

`hasTouch` is the one that matters most — without it, `matchMedia('(hover: none)').matches` is
`false` and every touch-only bug stays invisible. Verify it took effect:

```js
await page.evaluate(() => matchMedia('(hover: none)').matches);   // must be true
```

Minimum set: 320 (nothing may overflow), 390 (the real target), 768 (where designs break), 1440.
Add 2560 if the layout has no max-width, and a short-landscape profile (`844×390`) if there are
any tall hero sections.

## 3. Recipes — the checks worth writing by hand

### 3.1 Is this control actually reachable?

Visible is not the same as reachable. Something with `opacity: 1` can still sit under an overlay.

```js
// Does the element the user would tap actually belong to the thing they aimed at?
const hit = await page.evaluate(() => {
  const r = document.querySelector('#target').getBoundingClientRect();
  const el = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
  return el?.closest('#target') ? 'reachable' : `blocked by ${el?.className}`;
});
```

This is how you distinguish "the panel is dimmed because of a z-index bug" from "the panel is
dimmed because that is the design."

### 3.2 Simulating the on-screen keyboard

No automation driver opens a real OS keyboard. The closest honest approximation is shrinking the
viewport, which is what a browser honoring `interactive-widget=resizes-content` does:

```js
await page.locator('#input').click();              // focus first — this is what triggers it
await page.setViewportSize({ width: 390, height: 380 });  // ~460px of keyboard
```

Order matters. Focus fires first on a real device, and the viewport change follows a few hundred
milliseconds later. Testing the resize alone skips whatever your focus handler does.

**What this does not reproduce:** visual-viewport *panning* (§2.2 of the catalog), and the
keyboard's own slide-in animation. For those, read `visualViewport.offsetTop` handling by
inspection and verify on hardware.

### 3.3 Measuring overlap between two elements

The check that catches "content hidden behind a fixed bar":

```js
const overlap = await page.evaluate(() => {
  const a = document.querySelector('.last-message .actions').getBoundingClientRect();
  const b = document.querySelector('.composer').getBoundingClientRect();
  return { gap: Math.round(b.top - a.bottom), overlapping: a.bottom > b.top };
});
```

A positive `gap` is the evidence that a fix worked. "Looks fine now" is not.

### 3.4 Sweep a timeline, not a moment

Anything involving animation, reflow, or a deferred correction has a *settling curve*. One
measurement catches one arbitrary point on it.

```js
for (const t of [0, 50, 100, 150, 250, 400]) {
  await page.waitForTimeout(t - prev); prev = t;
  const { overlapping } = await measure();
  console.log(t + 'ms', overlapping);
}
```

If it is clean at 400ms but broken at 100ms, you have a visible glitch, not a fixed bug. This is
how you tell a real fix from one that merely arrives eventually.

### 3.5 Both themes, every state

Theme bugs hide in states you are not currently looking at (`:hover`, `aria-pressed="true"`,
`:disabled`, empty, error).

```js
for (const colorScheme of ['dark', 'light']) {
  const ctx = await browser.newContext({ ...phone, colorScheme });
  // ... assert contrast for each interactive state
}
```

### 3.6 Degrade, don't die

```js
await page.route(/cdn\.|unpkg|jsdelivr|googleapis/, route => route.abort());
await page.goto(url);
const errors = [];
page.on('pageerror', e => errors.push(e.message));
// The app should still render and respond. A ReferenceError here means one blocked
// request takes the whole page down.
```

### 3.7 Always collect errors

Attach before navigating, or you miss everything during load:

```js
const errors = [];
page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
page.on('console', m => m.type() === 'error' && errors.push(m.text()));
```

## 4. How verification lies to you

This is the part that costs the most time, because a bad measurement is indistinguishable from a
bad implementation until you check. **When a result surprises you, suspect the measurement first.**

Real examples, each of which sent a debugging session down the wrong path:

- **The fixture didn't vary.** A mock server returned the same long response regardless of input,
  so a test labelled "short reply" exercised a long one. The layout question being tested was never
  actually asked. *Check that your fixture responds to the input you are varying.*

- **The driver's convenience method didn't do the thing.** `page.hover()` failed to trigger a CSS
  `:hover` state; a real `page.mouse.move(x, y, { steps: 5 })` did. A "regression" appeared that did
  not exist. *When a state won't engage, reproduce it the way a user would before believing the
  element is broken.*

- **Reading a value mid-animation.** `scroll-behavior: smooth` meant `scrollTop` returned
  `1717 → 945 → 435 → 400` across successive reads. It looked like something was fighting the
  write. It was just an animation in flight. *Read twice with a pause; if the value is moving, wait
  for it to settle before drawing conclusions.*

- **A rendering artifact that looked like a bug.** Faint duplicated text appeared in a screenshot
  at coordinates where `document.elementFromPoint()` reported nothing but an empty container. It
  was a headless rasterization artifact. *Confirm a visual anomaly exists in the DOM before
  chasing it.*

- **Measuring after your own mutation.** Covered in `failure-catalog.md` §7.1 — the single most
  expensive class, because the code is correct and the assumption is not.

- **Asserting against rendered text when CSS transforms it.** `text-transform: uppercase` means
  `innerText` returns `"PINNED L1"`, so `includes('Pinned L1')` fails on a working feature. Compare
  case-insensitively, and allow for `innerText` inserting newlines between flex children.

**The habit that catches all of these:** when something fails, before changing the product code,
ask whether the test could be wrong. Prove the test is measuring what you think — then trust it.

## 5. Reporting a fix

State the number that moved. "The action row's bottom edge was 39px below the composer's top edge;
it is now 66px above it, checked at 0/50/100/150/250/400ms" is a fix. "Fixed the overlap" is a
claim.

When a fix required several attempts, say what the earlier attempt got wrong. It tells the reviewer
which assumption was faulty, which is the part that generalizes.

And when a bug turns out to predate the change you are making, say so — with when it was introduced
and why it was invisible until now. That tells them where else to look.

---

## 6. The review loop

Verification is not a stage you reach once. It is a loop you run after every meaningful change,
and it is cheap enough to run often.

1. **Screenshot everything first**, before any change, at desktop 1440, laptop 1024 and 1280,
   tablet 768 and phone 390. Review at 2× zoom — half of what matters is invisible at 100%.
2. **Run the automated audit per page and per width.** Horizontal overflow, elements past the
   right edge, clipped text, JS errors. Fix what it finds, then rerun until clean. Screenshots
   alone miss every one of these, because an overflowing element looks fine in a viewport-clipped
   capture.
3. **Review each section close up after every change**, not just the full page. Full-page captures
   hide exactly the spacing and alignment problems that close review catches.
4. **Commit only when the build passes, the tests pass and the audit is clean.** All three, not
   two of three.

The order matters: screenshots before changes give you the before-and-after pair that §5 requires
for a fix report.
