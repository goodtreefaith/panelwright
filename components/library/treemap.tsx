"use client";

// Treemap — single file, no dependencies besides React 18+.
// Copy this file into your app as components/treemap.tsx and render <Treemap />.

import { useState } from "react";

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

const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

type Item = { label: string; value: number; color: string };
type Rect = { x: number; y: number; w: number; h: number; item: Item };

const ITEMS: Item[] = [
  { label: "Compute", value: 48200, color: "#0a6c86" },
  { label: "Storage", value: 27400, color: "#3f9aa8" },
  { label: "Bandwidth", value: 19800, color: "#c2611f" },
  { label: "Databases", value: 16300, color: "#7c8f2a" },
  { label: "Monitoring", value: 8900, color: "#8a5a44" },
  { label: "Support", value: 6400, color: "#c24d6e" },
  { label: "Other", value: 3100, color: "#6f7c82" },
];

// Balanced binary split: divide sorted items into two groups of near-equal weight,
// cut the longer side of the box, recurse.
function layout(items: Item[], x: number, y: number, w: number, h: number): Rect[] {
  if (items.length === 0) return [];
  if (items.length === 1) return [{ x, y, w, h, item: items[0] }];
  const total = items.reduce((a, i) => a + i.value, 0) || 1;
  let acc = 0;
  let split = 1;
  for (let i = 0; i < items.length - 1; i++) {
    acc += items[i].value;
    split = i + 1;
    if (acc >= total / 2) break;
  }
  const a = items.slice(0, split);
  const b = items.slice(split);
  const frac = a.reduce((s, i) => s + i.value, 0) / total;
  if (w >= h) {
    const aw = w * frac;
    return [...layout(a, x, y, aw, h), ...layout(b, x + aw, y, w - aw, h)];
  }
  const ah = h * frac;
  return [...layout(a, x, y, w, ah), ...layout(b, x, y + ah, w, h - ah)];
}

export default function Treemap({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<string | null>(null);

  const W = 300;
  const H = 190;
  const total = ITEMS.reduce((a, i) => a + i.value, 0) || 1;
  const rects = layout(ITEMS, 0, 0, W, H);
  const fmt = (n: number) => `$${(n / 1000).toFixed(1)}k`;
  const sel = ITEMS.find((i) => i.label === hover) ?? null;

  return (
    <div
      style={{
        width: 332,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-end" }}>
        <div>
          <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>
            Cloud spend · Nov
          </div>
          <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.04em", marginTop: 2, fontVariantNumeric: "tabular-nums" }}>
            {fmt(sel ? sel.value : total)}
          </div>
        </div>
        <span style={{ marginLeft: "auto", fontSize: 10.5, color: t.muted, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
          {sel ? `${((sel.value / total) * 100).toFixed(1)}% · ${sel.label}` : "7 services"}
        </span>
      </div>

      <div style={{ position: "relative", width: W, height: H, marginTop: 12 }}>
        {rects.map((r) => {
          const pct = (r.item.value / total) * 100;
          const big = r.w > 70 && r.h > 44;
          const mid = r.w > 44 && r.h > 28;
          const dim = hover !== null && hover !== r.item.label;
          return (
            <div
              key={r.item.label}
              onMouseEnter={() => setHover(r.item.label)}
              onMouseLeave={() => setHover(null)}
              style={{
                position: "absolute",
                left: r.x + 1,
                top: r.y + 1,
                width: Math.max(0, r.w - 2),
                height: Math.max(0, r.h - 2),
                borderRadius: 6,
                background: r.item.color,
                opacity: dim ? 0.3 : 1,
                transition: "opacity 0.15s ease",
                color: "#fff",
                padding: mid ? "6px 8px" : 0,
                boxSizing: "border-box",
                overflow: "hidden",
                cursor: "default",
              }}
            >
              {mid && (
                <>
                  <div style={{ fontSize: big ? 11.5 : 10, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {r.item.label}
                  </div>
                  <div style={{ fontSize: big ? 10.5 : 9.5, fontFamily: MONO, opacity: 0.85, fontVariantNumeric: "tabular-nums", marginTop: 1 }}>
                    {pct.toFixed(0)}%
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 10, fontSize: 10.5, color: t.muted }}>
        Area is proportional to monthly cost. Hover a tile for its share.
      </div>
    </div>
  );
}
