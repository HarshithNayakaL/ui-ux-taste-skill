# ui-ux skills

Two skills that cover an interface from "I don't know what it should look like" to "here's the
measured proof it works on a phone." They're designed to hand off to each other, and they're in one
repo because using either alone leaves half the problem open.

| Skill | Answers | Output |
|---|---|---|
| [`ui-ux-taste`](#ui-ux-taste) | What should this look like, and what should it be built with? | A visual direction, one opinionated stack, an ASCII wireframe |
| [`universal-ui-ux`](#universal-ui-ux) | How do I actually build it without it looking AI-generated or breaking on a real device? | Tokens, responsive components, an anti-slop critique, a device audit |

The handoff is deliberate. `ui-ux-taste` stops at the approved wireframe — taste and stack are its
whole deliverable. `universal-ui-ux` picks up from there and doesn't re-litigate the direction.

---

## ui-ux-taste

**Figures out what your app should look like — by showing you, not asking you.**

Most people can't describe the UI they want. Ask someone "what style are you going for?" and you'll
get *modern*, *clean*, *minimal but not boring* — adjectives that mean nothing and lead to a generic
build. But show them six real interfaces and they'll point at one in two seconds.

This skill exploits that gap. It shows real shipped design work across distinct directions, reads
your reaction, and turns it into two concrete things: one opinionated frontend stack and an ASCII
wireframe of your key screen.

```
1. SCOPE      → what's the app, who's it for, web or mobile
2. MOODBOARDS → 4–6 real reference directions, you react
3. STACK      → one opinionated frontend stack, derived from what you picked
4. WIREFRAME  → ASCII wireframe of the key screen, in that direction's spirit
```

Stage 2 never gets skipped. Recommending a stack from a text description is exactly the failure mode
the skill exists to prevent.

**A stack, not a menu.** Five parts, all covered: framework, styling approach, component baseline,
motion, icons and type. A menu of five viable frameworks makes you do the work the skill was
supposed to save you.

**A stack that matches the look.** A brutalist direction gets unstyled Radix primitives to skin from
scratch and CSS Modules over Tailwind — because Tailwind's defaults fight deliberate rawness. A
clean SaaS direction gets shadcn/ui and Framer Motion for state transitions only. The visual
direction drives the technical choice, not the other way around.

**Portfolio-aware picks.** If you're building to show employers, it checks the stack against what's
already in your portfolio. Next.js across four projects reads as a coherent engineer with a real
stack; a different framework in every project reads as untested breadth. It only breaks consistency
when the direction genuinely demands it — and says so when it does.

**Triggers on:** "I don't know what style I want" · "what should my app's UI look like" · "help me
pick a design direction" · "what stack should I use for the frontend" · or a vague "make me an app"
with no visual brief attached.

**Skip it when** you already have a locked design system or explicit style brief. There's no taste
to discover — go straight to `universal-ui-ux`.

| File | Purpose |
|---|---|
| `SKILL.md` | The four-stage flow and the rules for each stage |
| `references/style-directions.md` | Direction catalog with tuned image-search queries, by product type |
| `references/stack-picks.md` | Worked stack recommendations per direction |

---

## universal-ui-ux

**The build pipeline, with a verification stage that measures instead of looking.**

It exists because AI-generated UI fails in four predictable ways: it looks like every other
AI-generated UI; it was designed at one viewport and patched afterwards; it applies a style the
model remembers from training rather than what the craft looks like right now; and it was never
opened on the device where it breaks. Each stage fixes one of those.

```
0. SCOPE      → what is this, who uses it, what is the one job of this screen
1. RESEARCH   → what does good look like this year (web search, mandatory)
2. STRUCTURE  → IA, flows, screen inventory, empty and error states
3. WIREFRAME  → ASCII, multi-viewport, approved before any code
4. TOKENS     → color / type / space / motion / radius as a named system
5. BUILD      → components, responsive across every form factor, icons wired
6. CRITIQUE   → anti-slop pass, then fix what it finds
7. VERIFY     → prove it on device profiles: measure, don't look
```

**Research is mandatory, not optional.** Training data ages, and a UI built from memory ships the
aesthetic of eighteen months ago — the single most reliable tell of AI-generated design. Stage 1
runs real web searches and reads at least one primary source in full before any visual decision
gets made.

**The wireframe is a gate.** Nothing gets built before an approved ASCII wireframe at three
viewports minimum — 390, 834, 1440, plus a 690 fold-open frame for consumer mobile. Iterating on
ASCII costs seconds; iterating on built components costs an afternoon.

**It carries real B2B and dashboard patterns, not just principles.** One container width held
across nav, sections and footer. Container queries for app chrome, because a sidebar makes the
viewport lie about available width. Tint rhythm instead of twelve white sections. Multi-step demos
as a vertical timeline rather than a grid that shrinks each one below legibility. Secondary text at
or above `#52525b`, because washed-out grey is the complaint that comes back every time. Never a
native `<select>`. Hover-revealed row actions always given a touch path. A combined
closing-CTA-and-footer block, because a plain link list reads as unfinished.

**Stages 6 and 7 are different jobs.** Stage 6 asks *is this good* — a question of taste, answered
by looking. Stage 7 asks *is this true* — whether the thing you believe you built is the thing that
renders. The second can't be answered by looking, because those bugs look correct to whoever wrote
them: the control that doesn't exist on touch, the layout that collapses under a keyboard, the label
that resolves to a different color than the token you wrote.

The bundled audit clears the mechanical floor:

```bash
node universal-ui-ux/scripts/ui-audit.mjs http://localhost:3000
```

It sweeps widths for overflow, emulates touch to find hover-gated controls, measures tap targets,
checks contrast in both themes, simulates a keyboard, and blocks the CDN to confirm the page
degrades instead of dying.

**The non-negotiable floor for anything it builds:** no horizontal scroll at 320px · no body text
under 16px on mobile · touch targets ≥ 44×44 · `100dvh` not `100vh` · safe-area insets respected ·
nothing interactive on a fold hinge · line length capped on ultrawide · visible focus, reduced
motion honored, contrast ≥ 4.5:1.

**Triggers on:** "make this look good" · "the UI feels generic" · "make it modern" · a Figma link, a
screenshot, or an existing frontend handed over. Also on diagnosis — "a control that does nothing on
a phone", "fine on desktop but not mobile", "text is invisible in dark mode".

| File | Purpose |
|---|---|
| `SKILL.md` | The eight-stage pipeline and the rules per stage |
| `references/ascii-wireframing.md` | Notation, templates, worked multi-viewport examples |
| `references/responsive-matrix.md` | Breakpoints, foldables, safe areas, `dvh`, container queries |
| `references/trend-research.md` | Source list and how to read a trend piece for its argument |
| `references/inspiration-sources.md` | Component libraries, dashboard kits, design X search terms, logo sourcing, and what not to take |
| `references/tokens-and-motion.md` | Token architecture, fluid type, motion, theming |
| `references/icons-and-assets.md` | Hugeicons setup per framework, MCP usage, icon discipline |
| `references/b2b-and-dashboard.md` | Concrete layout, spacing, type, control, footer and agentic-UI rules for B2B pages and dashboards |
| `references/anti-slop.md` | The tell-list and the kill-list |
| `references/failure-catalog.md` | Bug classes that survive visual review, and why each hides |
| `references/device-verification.md` | How to prove it — and how verification itself lies to you |
| `scripts/ui-audit.mjs` | Runnable floor check |
| `assets/tokens.css` | Copy-paste starting point for the token layer |

---

## Installation

**Claude Code / Claude Desktop**

```bash
git clone https://github.com/HarshithNayakaL/ui-ux-taste-skill.git
cp -r ui-ux-taste-skill/ui-ux-taste      ~/.claude/skills/
cp -r ui-ux-taste-skill/universal-ui-ux  ~/.claude/skills/
```

Or scope them to a single project by copying into that repo's `.claude/skills/` instead. Install
both — `ui-ux-taste` hands off to `universal-ui-ux` by name, and the handoff is dead weight if the
other half isn't there.

**Other agents (Codex, OpenCode, Cursor, Cline, and friends)**

These are written as Claude skills, but they're plain Markdown with no Claude-specific runtime. Each
`SKILL.md` is the instruction set; the files in `references/` are lookup tables read on demand. Any
agent that can follow a Markdown playbook can run them:

- **Codex** — drop `SKILL.md` into `AGENTS.md`, or reference it from there by path.
- **OpenCode** — add it as a custom instruction file or a command in your config.
- **Cursor / Cline / Windsurf** — paste into a rule file (`.cursorrules`, `.clinerules`) or attach
  as project context.
- **Anything else** — feed `SKILL.md` as a system prompt and keep `references/` reachable.

Two tool names in `ui-ux-taste` assume a Claude-ish environment: `image_search` (Stage 2) and
`ask_user_input_v0` (the reaction prompt). Swap them for your agent's equivalents — any web-image
search and any user-prompt mechanism work. If your agent has no image search at all, that skill
loses most of its value, since showing real work *is* the method.

`universal-ui-ux` needs a web search tool for Stage 1 and Node for the Stage 7 audit script.
Hugeicons' MCP server (`npx -y @hugeicons/mcp-server`) is optional but worth connecting — it
confirms exact icon names, and inventing plausible-sounding ones is a common failure.

---

## Author

**Harshith Nayaka L** — [harshith-nayaka-l-portfolio.vercel.app](https://harshith-nayaka-l-portfolio.vercel.app/)

## License

MIT — see [LICENSE](LICENSE).
