# Component spec — read this before writing anything

You are adding components to **Supply Open**, a gallery of self-contained React
components. The repo root is the current working directory.

**Read [`DESIGN.md`](DESIGN.md) too.** It is the design checklist: banned stock
styles (cream backgrounds, pill buttons, "01/02/03" labels, left-edge accent
bars, purple/indigo gradients, emoji icons, glassmorphism, uniform card grids),
the palette, and the review you do before finishing. A component that breaks
it is not done.

## Non-negotiable contract

Every component is **one file** at `components/library/<slug>.tsx` and follows
this exact shape:

```tsx
"use client";

// <Title> — single file, no dependencies besides React 18+.
// Copy this file into your app as components/<slug>.tsx and render <<PascalName> />.

import { useState } from "react"; // only if you need it

const THEME = {
  light: {
    bg: "#ffffff", panel: "#f2f5f6", ink: "#0d1417", ink2: "#39474d",
    muted: "#5f6d73", line: "#dbe2e5", accent: "#0a6c86", ok: "#1b7f4c",
    warn: "#9a6200", bad: "#b8322a",
  },
  dark: {
    bg: "#111517", panel: "#182023", ink: "#ecf1f3", ink2: "#b6c3c8",
    muted: "#869399", line: "#263136", accent: "#56c3dc", ok: "#4fcf95",
    warn: "#e3ae4c", bad: "#f07a6c",
  },
};

export default function <PascalName>({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  // ...
}
```

Rules:

1. **No imports beyond React.** No libraries, no icon packages, no CSS files.
   Hand-roll SVG for icons.
2. **Inline styles only.** No Tailwind classes, no `className` except inside a
   scoped `<style>` tag for `@keyframes`.
3. **Both palettes.** Use `t.bg`, `t.panel`, `t.ink`, `t.ink2`, `t.muted`,
   `t.line`, `t.accent`, `t.ok`, `t.warn`, `t.bad` for everything. Never
   hardcode a light-mode hex outside `THEME` except for intentional brand
   colors in SVG chart series (those can be fixed hues like `#0a6c86` or `#c2611f` — never violet or indigo; see `DESIGN.md`).
4. **Root width 300–380px.** `boxSizing: "border-box"`. Rounded 12–14px,
   `1px solid ${t.line}` border, `padding: 16`. It must look correct sitting on
   a card at that width — no overflow, no clipped text.
5. **Font stacks** — copy these exactly:
   - sans: `'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif'`
   - mono: `'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace'`
     (bare `ui-monospace` only works in Safari; Chrome and Firefox fall back to
     Courier without the named faces)
6. **Every number gets `fontVariantNumeric: "tabular-nums"`** in mono readouts.
7. **Labels:** when you need an uppercase micro-label (column headers, axis
   labels, at most one tier per component — see `DESIGN.md`), use
   `fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase",
   fontFamily: <the mono stack>, color: t.muted`. Everything else is
   sentence case.
8. **Realistic inline data.** Names, numbers, units, timestamps that look like a
   running product. Never `Lorem ipsum`, never `Foo`/`Bar`, never `0`/`NaN`.
9. **Interactivity where named.** If the component is a control, it must
   actually respond (state, drag, click). If it is a data display, hover
   emphasis or a toggle is enough. Nothing should throw on first render — guard
   divisions with `|| 1`.
10. **Accessibility.** Buttons are real `<button>` with `aria-label`. Switches use
    `role="switch"` + `aria-checked`. Sliders get `aria-label`.
11. **No `as const` on arrays you then `.map` into JSX with narrowing problems.**
    Prefer explicit types.
12. **TypeScript strict.** The build runs `tsc --noEmit`. No `any` unless truly
    necessary, no unused imports or variables, no implicit `any` on callbacks.
13. **Radius scale.** Root 12–14px, controls and inner panels 6–8px. A full
   radius (`999`) only for round things: avatars, dots, switch thumbs, knobs.
   No pill buttons.

## Verify before you finish

```bash
npx tsc --noEmit          # must be silent
npm run sources           # must report the new count
```

Do **not** edit `lib/registry.ts`, `lib/generated/*`, or any file outside
`components/library/`. The parent agent wires up the registry. Do not edit
files another agent might be writing — only create the files in your list.

## Quality bar

These get shown in a live preview next to commercial components. Each one should
look polished enough that a designer would screenshot it. That means: deliberate
hierarchy, one clear focal number or visual, restrained color (accent used
sparingly), consistent 8px-ish rhythm, and no visual clutter. Then run the
"Review before you finish" steps in `DESIGN.md`. If a component
needs to be simple, make it crisp, not empty.
