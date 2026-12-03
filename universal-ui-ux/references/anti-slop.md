# Anti-Slop

Run this before shipping any UI. Not as a recollection — actually walk the list against the thing
you built.

"Slop" here means output that is competent, plausible, and interchangeable. It is not ugly. That is
what makes it hard to catch: nothing in it is *wrong*, and nothing in it is *chosen*.

## Contents

1. The five questions
2. Visual tells
3. Copy tells
4. Structural tells
5. Motion tells
6. The originality test
7. What to do when the pass fails
8. What this is not

---

## 1. The five questions

Answer honestly. Each "yes" to the wrong answer is a specific edit, not a feeling.

1. **Would this exact design work, unchanged, for a different product in a different industry?**
   If yes, nothing in it came from this brief. Find the three most interchangeable elements and
   derive replacements from the actual subject matter.
2. **Can you name the one thing this interface will be remembered by?** If you cannot name it in a
   sentence, there is not one. Add a single signature element — and keep everything around it quiet,
   because a page with four signature elements has none.
3. **Does every gradient, shadow, animation, illustration, and icon answer "what does this
   communicate"?** Anything whose only answer is "it looks nice" gets cut. Chanel's rule applies:
   before leaving, remove one accessory.
4. **Was this designed at one width and patched afterwards?** Compare what got built against the
   approved wireframe at each viewport. Patched layouts show up as a mobile view that is clearly
   the desktop view with things stacked.
5. **Does the copy sound like a product or like a language model?** See §3.

## 2. Visual tells

The current cluster of AI-generated design defaults. None of these is banned — each is legitimate
for *some* brief. The problem is that they appear regardless of brief, which means they are the
absence of a decision.

- **The warm-cream + high-contrast-serif + terracotta-accent look.** Cream near `#F4F1EA`, a big
  serif display, a warm clay accent near `#D97757`. Extremely common right now; on a user's brief
  it reads as a tell.
- **Near-black background + one acid-green or vermilion accent.** The "AI startup" default.
- **The purple-to-blue gradient hero.** With a floating glassmorphic card and a glow behind it.
- **The glowing orb.** Any AI product whose brand mark is a luminous sphere. Put it in the bin.
- **Broadsheet cosplay.** Hairline rules, zero border-radius, dense newspaper columns, applied to a
  product that is not editorial.
- **Corporate Memphis.** Limbless figures with mitten hands, coral and sage, floating geometric
  confetti. Dated and meaningless.
- **The bento grid applied to non-bento content.** Uneven card sizes that encode nothing about
  importance.
- **Uniform pastel dashboard.** Rounded everything, one pastel per metric, illustration filler in
  the empty space.
- **Emoji as iconography.** 🚀 in a hero, ✨ next to "AI-powered", emoji bullet points.
- **Blur-heavy translucent glass everywhere.** Borrow the technique for one surface if it does
  navigational work; adopting it wholesale flattens brand difference and reliably costs contrast in
  dense UI.
- **Five equal cards in a row, each with an icon, a bold three-word heading, and two lines of grey
  body copy.** The universal "features" section. If the features genuinely differ in importance,
  the layout should say so.
- **Decorative dot grids, floating orbs, animated gradient meshes** with nothing behind them.
- **Washed-out grey secondary text.** The single most common complaint on AI-built pages, and the
  easiest to fix. Secondary text at or above `oklch(0.41)` / `#52525b`; never `text-white/70` over
  a busy background. See `b2b-and-dashboard.md` §3.

**The calibration question for each:** did the brief ask for this, or did it arrive by default? A
brief that names a direction always wins — follow it exactly, including when it asks for one of the
above. Where the brief leaves an axis free, do not spend that freedom on a default.

## 3. Copy tells

Interface copy is design material. Slop copy undoes good visual work instantly.

**Kill list** — words and constructions that mark machine-written product copy:

`seamless` · `unlock` · `elevate` · `leverage` · `robust` · `delve` · `harness` · `empower` ·
`revolutionize` · `game-changer` · `cutting-edge` · `best-in-class` · `effortlessly` ·
`supercharge` · `transform your workflow` · `powerful yet simple` · `built for the modern X` ·
`say goodbye to X` · `it's not just X, it's Y` · `X, reimagined` · `the future of X, today`

Also kill: em-dash-heavy rhythm, three-item lists where two items would do, sentences that open
with a rhetorical question, and headings that are complete sentences ending in a period.

**Write instead:**

- Say what the thing does, concretely. "Turns your Figma file into React components" beats
  "streamline your design-to-code workflow".
- Active voice, and a button label that names the outcome: "Save changes", not "Submit". An action
  keeps the same name across the whole flow — a "Publish" button produces a "Published" toast.
- Name things by what people control and recognize, never by how the system is built. A person
  manages notifications, not webhook config.
- Errors say what happened and how to fix it, in the interface's voice, without apologizing and
  without vagueness. "That email is already registered — sign in instead?" not "An error occurred."
- Empty states give a reason and an action, not a shrug.
- Each element does one job. A label labels; an example demonstrates; nothing does both quietly.
- Sentence case. Real numbers instead of "10x". No filler.

## 4. Structural tells

- **Two primary buttons in one region.** One of them is lying about its importance.
- **A hierarchy where everything is medium.** If nothing is emphatically first, the eye gives up.
  Rank the content, then make the ranking visible.
- **Section spacing that is uniform everywhere.** Related things should be closer to each other than
  to unrelated things; even spacing destroys grouping.
- **Placeholder content that only exists in the ideal length.** Names are 40 characters. Lists have
  zero items. Numbers have seven digits. If the design only works with the demo data, it does not work.
- **No empty, loading, or error states designed.** These are most of the real experience for new users.
- **A table that was not redesigned for mobile.** Tables do not shrink.
- **Nav that hides the product's own shape** — everything behind a hamburger on a tool people open
  daily.
- **Ornament preceding structure.** If depth, texture, and gloss are covering an IA that was never
  worked out, the fix is upstream, not visual. A redesign never rescues a product whose core
  doesn't work; it just makes the sinking ship look nicer.

## 5. Motion tells

- Everything fades in on scroll, staggered, for no reason.
- Hover effects on non-interactive elements.
- Parallax with nothing behind it.
- Animations longer than 400ms on frequent interactions.
- Motion that runs identically for users who asked for less of it.
- A loading spinner where a skeleton, an optimistic update, or an actual instant response belongs —
  and, inversely, an instant success flash on an infrequent critical write, where an explicit
  processing beat would read as more trustworthy.

## 6. The originality test

A concrete procedure, not a vibe check:

1. Write down the brief as you understood it.
2. Now imagine a similar brief for a completely different subject — same shape, different domain.
3. Ask what you would have produced for that one.
4. If the answer is "roughly this, with different words in it", the design is not derived from the
   subject. Go back to Stage 1 and pull specifics out of the subject's own world: its materials,
   instruments, artifacts, vernacular, and constraints.

The productive place to look is always the subject itself. A payments product routing money between
banks has a real topology — a total, a routing engine, a split into obligations. Drawing *that*
gives you a schematic hero nobody else has. Reaching for a gradient and a laptop photo gives you
everyone's hero.

## 7. What to do when the pass fails

Fix it, then say briefly what changed. A critique with no resulting edit was a formality.

Prioritize in this order, because effort spent lower down is wasted if the higher item is broken:

1. Structural failures (§4) — hierarchy, states, mobile treatment.
2. Copy (§3) — cheapest thing to fix, largest perceived gain.
3. Visual defaults (§2) — replace the interchangeable elements with derived ones.
4. Motion (§5) — usually subtraction.

Spend boldness in exactly one place. The signature element is the one memorable thing; everything
around it stays disciplined. Not taking a risk is itself a risk — a design with no risk in it is
the definition of interchangeable — but taking four risks produces noise, not personality.

## 8. What this is not

This is not an argument for austerity. The minimal decade taught structure; it was a constraint that
teaches, not a permanent destination. Depth, texture, ornament, whimsy, and delight are all
legitimate — emotional response is a real design objective, and an interface that feels like
something is one people return to.

The distinction is whether ornament sits on top of understood structure or covers for the absence
of it. Whimsy that tells you something true about how the product thinks earns its place. Whimsy
that exists because the page felt empty does not.

And none of this overrides the user. If they ask for a purple gradient hero, build them the best
purple gradient hero on the internet. Their product, their taste. Push back once, briefly, only if
a choice will hurt usability — then defer.
