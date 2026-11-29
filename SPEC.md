# Component spec — read this before writing anything

You are adding components to **Panelwright**, a gallery of self-contained React
components. The repo root is the current working directory.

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
    bg: "#ffffff", panel: "#f7f6f3", ink: "#141312", ink2: "#4a4741",
    muted: "#8a857c", line: "#e4e0d8", accent: "#4b5bd6", ok: "#1f8a5b",
    warn: "#b8791a", bad: "#c0453a",
  },
  dark: {
    bg: "#171716", panel: "#201f1e", ink: "#f4f2ed", ink2: "#c4c0b8",
    muted: "#8a857c", line: "#2e2c29", accent: "#8b95ff", ok: "#4ecf9a",
    warn: "#e0ac54", bad: "#f07d70",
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
   colors in SVG chart series (those can be fixed hues like `#4b5bd6`).
4. **Root width 300–380px.** `boxSizing: "border-box"`. Rounded 12–14px,
   `1px solid ${t.line}` border, `padding: 16`. It must look correct sitting on
   a card at that width — no overflow, no clipped text.
5. **Font stacks** — copy these exactly:
   - sans: `'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif'`
   - mono: `"ui-monospace, monospace"`
6. **Every number gets `fontVariantNumeric: "tabular-nums"`** in mono readouts.
7. **Labels:** uppercase micro-labels use `fontSize: 10, letterSpacing: "0.12em",
   textTransform: "uppercase", fontFamily: "ui-monospace, monospace", color: t.muted`.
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
sparingly), consistent 8px-ish rhythm, and no visual clutter. If a component
needs to be simple, make it crisp, not empty.
