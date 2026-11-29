# Panelwright — visual spec (read before writing any component)

This is the taste contract. It describes how the reference looks. Follow it
literally; do not invent a different aesthetic.

## The reference

The reference product shows one component per card, on a dark page, in a dark
card. It looks like a high-end analytics product: dark glass panels, one vivid
accent per component, dense data, generous corner radius.

## Non-negotiable visual rules

### 1. Dark is the default
The default theme is `"dark"`. Light is a correct but secondary variant. Always
design the dark version first, then derive light from the same code path.

### 2. Backgrounds are neutral graphite, never warm
- dark page: `#101010`
- dark card: `#181818`
- dark raised (chips, tracks): `#202020`
- dark sunken (wells, inset): `#141414`
- light card: `#ffffff`, light page `#f6f6f5`

Never use cream, beige, parchment or warm off-white. Gray must be neutral
(equal R/G/B) or very slightly cool.

### 3. One accent per component, passed in as a prop
Components receive `accent?: Accent` where `Accent = { h: number; s: number; v: number }`
(hue in degrees, saturation and value 0–1). Default it in the signature to the
component's own hue. Derive every accent colour from `accent.h`:

```ts
const A = (l: number, s = accent.s * 100) => `hsl(${accent.h} ${s}% ${l}%)`;
```

- dark accent fill: `A(66)`
- dark accent soft background: `A(22)`
- dark accent glow: `0 0 20px ${A(62)}55`
- light accent: `A(46)`
- light accent soft: `A(92)`

Do **not** hardcode `#4b5bd6` or any single hue for all components. The accent
varies per component; that variation is the point.

Semantic colours are separate from the accent and stay fixed:
dark `ok #3ddc97`, `warn #f0b354`, `bad #f2705f`.

### 4. Ink scale
- primary text `#f5f5f4` dark / `#101010` light
- secondary `#a3a3a1` / `#4a4a48`
- muted labels `#6f6f6d` / `#8a8a86`

Muted micro-labels are uppercase, `fontSize: 9-10`, `letterSpacing: "0.1em"`,
monospace.

### 5. Surfaces have depth
Cards are not flat rectangles. Use:
- `borderRadius: 18-20`
- `border: 1px solid rgba(255,255,255,0.075)` in dark, `rgba(0,0,0,0.085)` in light
- inner top highlight: `boxShadow: "inset 0 1px 0 rgba(255,255,255,0.05)"`
- a soft outer shadow
- optional radial accent wash behind the header:
  `radial-gradient(120% 80% at 50% -20%, ${A(66)}14, transparent 60%)`

### 6. Header pattern
Almost every component has the same header: a small accent-coloured line icon
(inline SVG, `stroke={accent}`, `strokeWidth 2`), then the title at
`fontSize: 12.5`, `fontWeight: 590`, `letterSpacing: "-0.01em"`. Optional
segmented control on the right.

Segmented controls: container is `padding: 2`, `borderRadius: 7`,
`background: rgba(255,255,255,0.05)`, inner buttons `borderRadius: 5`,
`fontSize: 9.5`, active button gets `background: #202020` plus
`boxShadow: 0 1px 0 rgba(255,255,255,0.14)`.

### 7. Data density
The reference is dense, not airy. A typical card shows: a big number, a delta,
a chart, a legend and a footer, all within ~360px wide and ~260px tall.
Fill the card. An empty-looking card is wrong.

### 8. Typography
- sans: `'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'`
- mono: `'ui-monospace, "SF Mono", Menlo, Consolas, monospace'`
- All numeric readouts use the mono stack and `fontVariantNumeric: "tabular-nums"`.
- Big headline numbers: `fontSize: 24-28`, `fontWeight: 600`, `letterSpacing: "-0.03em"`.

### 9. Accent glow on the important thing
The single most important element (peak bar, current value, active row) gets the
full accent plus a soft glow. Everything else gets the accent at 35–45% opacity.
That contrast is what makes the reference read as designed rather than busy.

### 10. No banned treatments
No purple/indigo gradient as a generic decoration, no pill buttons for controls
(6–8px radius for controls; full radius only for avatars, dots, switch thumbs),
no emoji as icons (draw SVG), no left-edge accent bars on cards, no emoji
characters in text.

## File contract

```tsx
"use client";

// <Title> — single file, no dependencies besides React 18+.
// Copy this file into your app as components/<slug>.tsx and render <<Pascal> />.

import { useState } from "react"; // only if needed

type Accent = { h: number; s: number; v: number };

function kit(theme: "light" | "dark", a: Accent) {
  const A = (l: number, s = a.s * 100) => `hsl(${a.h} ${s}% ${l}%)`;
  const dark = theme === "dark";
  return {
    dark,
    bg: dark ? "#181818" : "#ffffff",
    raised: dark ? "#202020" : "#f6f6f5",
    sunken: dark ? "#141414" : "#fafafa",
    ink: dark ? "#f5f5f4" : "#101010",
    ink2: dark ? "#a3a3a1" : "#4a4a48",
    muted: dark ? "#6f6f6d" : "#8a8a86",
    line: dark ? "rgba(255,255,255,0.075)" : "rgba(0,0,0,0.085)",
    lineStrong: dark ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.16)",
    accent: A(dark ? 66 : 46),
    accentSoft: A(dark ? 22 : 92),
    accentGlow: `0 0 20px ${A(62)}55`,
    ok: dark ? "#3ddc97" : "#12855a",
    warn: dark ? "#f0b354" : "#a86a10",
    bad: dark ? "#f2705f" : "#bf4132",
  };
}

export default function <Pascal>({
  theme = "dark",
  accent = { h: 259, s: 0.61, v: 0.97 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  // ...
}
```

Rules:
- One file, no imports beyond React.
- Inline styles only.
- Root width 340–380, `boxSizing: "border-box"`, `borderRadius: 20`.
- Realistic inline data. No lorem, no `Foo`.
- Everything interactive that is named as interactive must work.
- Guard divisions with `|| 1`.
- Strict TypeScript, no unused vars, no `any`.

## Verify

```bash
npx tsc --noEmit
```

Clean for your files. Do not touch `lib/registry.ts`, `lib/accents.ts`,
`lib/generated/*`, or files outside `components/library/`.
