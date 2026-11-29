"use client";

// Bubble Pack — single file, no dependencies besides React 18+.
// Copy this file into your app as components/bubble-pack.tsx and render <BubblePack />.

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

type Item = { label: string; value: number; color: string };
type Placed = Item & { x: number; y: number; r: number };

const ITEMS: Item[] = [
  { label: "TypeScript", value: 42, color: "#0a6c86" },
  { label: "Python", value: 31, color: "#1b7f4c" },
  { label: "Go", value: 19, color: "#3f9aa8" },
  { label: "Rust", value: 14, color: "#b8322a" },
  { label: "SQL", value: 11, color: "#9a6200" },
  { label: "Swift", value: 7, color: "#c2611f" },
  { label: "Lua", value: 4, color: "#d6568a" },
  { label: "Zig", value: 2.5, color: "#6f7c82" },
];

// Greedy circle packing: place largest first, walk an outward spiral until it fits.
function pack(items: Item[], w: number, h: number): Placed[] {
  const sorted = [...items].sort((a, b) => b.value - a.value);
  const raw: Placed[] = [];
  sorted.forEach((it) => {
    const r = Math.sqrt(it.value);
    if (raw.length === 0) {
      raw.push({ ...it, x: 0, y: 0, r });
      return;
    }
    let found = false;
    for (let d = 0; d < 400 && !found; d += 0.25) {
      for (let a = 0; a < Math.PI * 2 && !found; a += 0.2) {
        const x = Math.cos(a) * d * 1.15;
        const y = Math.sin(a) * d * 0.85;
        if (raw.every((p) => Math.hypot(p.x - x, p.y - y) >= p.r + r + 0.4)) {
          raw.push({ ...it, x, y, r });
          found = true;
        }
      }
    }
  });
  const minX = Math.min(...raw.map((p) => p.x - p.r));
  const maxX = Math.max(...raw.map((p) => p.x + p.r));
  const minY = Math.min(...raw.map((p) => p.y - p.r));
  const maxY = Math.max(...raw.map((p) => p.y + p.r));
  const k = Math.min(w / (maxX - minX || 1), h / (maxY - minY || 1));
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  return raw.map((p) => ({ ...p, x: w / 2 + (p.x - cx) * k, y: h / 2 + (p.y - cy) * k, r: p.r * k - 1 }));
}

const W = 310;
const H = 196;
const PLACED: Placed[] = pack(ITEMS, W, H);
const TOTAL = ITEMS.reduce((a, b) => a + b.value, 0) || 1;

export default function BubblePack({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<string | null>(null);
  const active = PLACED.find((p) => p.label === hover);

  return (
    <div
      style={{
        width: 344,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>Repository languages</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          by KLOC
        </span>
      </div>

      <svg width={W} height={H} style={{ display: "block", marginTop: 8 }}>
        {PLACED.map((p) => {
          const dim = hover !== null && hover !== p.label;
          return (
            <g
              key={p.label}
              onMouseEnter={() => setHover(p.label)}
              onMouseLeave={() => setHover(null)}
              opacity={dim ? 0.3 : 1}
              style={{ transition: "opacity 0.15s ease", cursor: "default" }}
            >
              <circle cx={p.x} cy={p.y} r={p.r} fill={p.color} opacity="0.88" stroke={hover === p.label ? t.ink : "none"} strokeWidth="1.5" />
              {p.r > 20 && (
                <text x={p.x} y={p.y - 1} textAnchor="middle" fontSize={Math.min(11, p.r / 3.2)} fill="#ffffff" fontWeight="600">
                  {p.label}
                </text>
              )}
              {p.r > 20 && (
                <text x={p.x} y={p.y + Math.min(11, p.r / 3.2) + 1} textAnchor="middle" fontSize="9" fill="#ffffff" opacity="0.85" fontFamily='ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace'>
                  {p.value}k
                </text>
              )}
              {p.r <= 20 && p.r > 9 && (
                <text x={p.x} y={p.y + 3} textAnchor="middle" fontSize="8.5" fill="#ffffff" fontWeight="600">
                  {p.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      <div
        style={{
          marginTop: 8,
          height: 16,
          fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
          fontSize: 10.5,
          color: t.muted,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {active
          ? `${active.label} · ${active.value}k lines · ${((active.value / TOTAL) * 100).toFixed(1)}%`
          : `${TOTAL.toFixed(1)}k lines across ${ITEMS.length} languages`}
      </div>
    </div>
  );
}
