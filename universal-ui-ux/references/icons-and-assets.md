# Icons and Assets

Hugeicons is the default icon system for this pipeline. It is broad enough that you will not need
to mix libraries, it ships a free tier that covers most products, and it has an MCP server so icon
names can be verified instead of guessed.

## Contents

1. The MCP server
2. Installation per framework
3. Naming and how to avoid inventing icons
4. Icon discipline
5. When Hugeicons is not available
6. Other assets: images, illustration, logos

---

## 1. The MCP server

Guessing icon export names is a reliable way to ship a build error. The MCP server exists to stop
that — it exposes the full icon catalogue for search, plus per-platform usage docs.

```bash
npx -y @hugeicons/mcp-server     # run directly, no install
npm i @hugeicons/mcp-server      # or install it
```

Client config (Claude Desktop and any MCP-compatible client use the same shape):

```json
{
  "mcpServers": {
    "hugeicons": {
      "command": "npx",
      "args": ["-y", "@hugeicons/mcp-server"]
    }
  }
}
```

Tools it provides: listing and searching icons, per-platform integration docs, component props
documentation, and glyph lookups for icon-font use. It needs no API key and holds no state.

**Use it whenever it is connected.** Search for the concept, confirm the exact export name, then
write the import. If it is not connected, tell the user the one-line setup above — it takes them
ten seconds and removes a whole class of error — and fall back to §3.

## 2. Installation per framework

Two packages: a renderer for your framework, and an icon pack. The free pack is
`@hugeicons/core-free-icons` (Stroke Rounded style only, several thousand icons); Pro packs add
further styles via a private registry.

```bash
# React (incl. Next.js, Vite)
npm i @hugeicons/react @hugeicons/core-free-icons

# React Native / Expo
npm i @hugeicons/react-native @hugeicons/core-free-icons

# Vue / Angular / Svelte
npm i @hugeicons/vue      @hugeicons/core-free-icons
npm i @hugeicons/angular  @hugeicons/core-free-icons
npm i @hugeicons/svelte   @hugeicons/core-free-icons
```

**React:**

```jsx
import { HugeiconsIcon } from '@hugeicons/react';
import { Search01Icon, Notification03Icon } from '@hugeicons/core-free-icons';

<HugeiconsIcon icon={Search01Icon} size={20} color="currentColor" strokeWidth={1.5} />
<HugeiconsIcon icon={Notification03Icon} size={20} />
```

**React Native** is identical apart from the renderer import:

```jsx
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Search01Icon } from '@hugeicons/core-free-icons';
```

Expo's TypeScript config uses `moduleResolution: "bundler"`, which needs explicit type hints for
large packages. If types do not resolve, add to `tsconfig.json`:

```json
{ "compilerOptions": { "types": ["@hugeicons/core-free-icons", "@hugeicons/react-native"] } }
```

**Note:** the older standalone `hugeicons-react` package (with per-icon components like
`<Search01Icon />`) is deprecated. If you find it in an existing codebase, the migration is to
`@hugeicons/react` + `@hugeicons/core-free-icons` and the `<HugeiconsIcon icon={...} />` shape.

For a handful of icons with no build step, importing individual icons keeps the bundle tiny — the
core package is tree-shakeable, and a single dynamic import pulls in under a kilobyte rather than
the whole pack.

## 3. Naming and how to avoid inventing icons

Names follow a consistent shape: `PascalCaseConcept` + optional two-digit variant + `Icon`.
`Search01Icon`, `Home01Icon`, `Notification03Icon`, `UserIcon`, `Settings01Icon`,
`ArrowRight01Icon`, `Delete02Icon`.

The numeric suffix is a *design variant*, not a version. `Home01Icon` and `Home05Icon` are different
drawings of a house. This is the main source of guessing errors: the concept name is usually right,
the variant number is usually wrong.

Rules that avoid broken builds:

1. **Verify via MCP when available.** Search the concept, take the exact string.
2. **When it is not available**, prefer plain-concept names with no suffix, or `01` — the lowest
   variant nearly always exists. Do not invent high numbers.
3. **Do not invent concepts.** If you are unsure an icon exists for "quantum ledger reconciliation",
   it does not. Fall back to a generic concept the library certainly has.
4. **Say so.** If names were not verified, tell the user which imports to double-check rather than
   letting them discover it at build time.

In an ASCII wireframe, every `(○)` should carry its intended icon concept in the annotation so
Stage 5 has a list to verify rather than a set of decisions to re-make.

## 4. Icon discipline

Icons are tokens, not per-instance choices. Decide once, product-wide:

- **One stroke weight.** `strokeWidth={1.5}` is the usual sweet spot; 2 for small sizes or dense
  dark UI. Mixed weights are the fastest way to make an interface look assembled from three
  libraries.
- **Two sizes at most.** 20 for inline/UI, 24 for navigation and primary actions. 16 only if the
  product is genuinely dense. Sizes should sit on the space scale.
- **`color="currentColor"`** always, so icons inherit text color and theme automatically. Hard-coded
  icon colors break dark mode.
- **Optical alignment.** Icons beside text align to the text's cap height, not its bounding box. A
  vertically centered icon usually looks 1px low next to uppercase-heavy labels.
- **Never mix libraries.** One Lucide icon among forty Hugeicons is visible immediately.
- **Icon-only buttons need accessible names.** `aria-label` on the button, and `aria-hidden` on the
  icon. An unlabelled icon button is invisible to screen readers.
- **Icon-only navigation needs labels** unless the icon is universally understood (search, close,
  back). Recognition rates for everything else are worse than designers assume; if in doubt, label it.
- **Do not animate icons by default.** An icon that moves on hover is a decision, not a freebie.

## 5. When Hugeicons is not available

If the project already has an icon system, use it — mixing is worse than any library preference.
If the environment cannot install packages (a sandboxed artifact, a single HTML file), inline
hand-written SVGs with a consistent 24×24 viewBox, `stroke="currentColor"`, `stroke-width="1.5"`,
`fill="none"`, and round caps and joins. Keep the same discipline rules from §4.

For React artifacts where `lucide-react` is the available library, that is a fine substitute — it
shares the same stroke-based visual language. State which library you used and why.

## 6. Other assets: images, illustration, logos

- **Never use generic stock photography of people at laptops.** It reads as filler and it dates the
  page instantly. Product screenshots, real artifacts from the subject's world, abstract structural
  graphics, or nothing at all all beat it.
- **Illustration should have a point of view.** Corporate Memphis — limbless figures, coral and
  sage, floating geometric confetti — is now the visual signature of a company that wanted to look
  human without having a personality. If the product needs illustration, it needs a specific style
  with consistent line weight, palette, and perspective, applied as a system.
- **Every image needs intrinsic dimensions** (`width`/`height` or `aspect-ratio`) so it reserves
  layout space and does not cause shift. Use `loading="lazy"` below the fold, and modern formats
  with fallbacks.
- **Logos need a clear-space rule and a minimum size**, and a monochrome variant for dark mode and
  small placements.
- **Empty states deserve real design.** A zero-state screen is an invitation to act: say what will
  appear here, and give the one action that makes it appear. A shrug illustration and "Nothing here
  yet" is a wasted screen.
