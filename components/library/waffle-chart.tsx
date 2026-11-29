"use client";

// Waffle Chart — single file, no dependencies besides React 18+.
// Copy this file into your app as components/waffle-chart.tsx and render <WaffleChart />.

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

type Cat = { label: string; pct: number; color: string };

const CATS: Cat[] = [
  { label: "Completed", pct: 62, color: "#0a6c86" },
  { label: "In review", pct: 21, color: "#9a6200" },
  { label: "Blocked", pct: 7, color: "#b8322a" },
];

export default function WaffleChart({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number | null>(null);

  const remaining = Math.max(0, 100 - CATS.reduce((a, c) => a + c.pct, 0));
  // Cell i (0 = bottom-left, filling upward row by row) → category index, or -1 for "not started".
  const owner: number[] = [];
  CATS.forEach((c, ci) => {
    for (let k = 0; k < c.pct; k++) owner.push(ci);
  });
  while (owner.length < 100) owner.push(-1);

  const cell = 18;
  const gap = 3;
  const grid = cell * 10 + gap * 9;

  return (
    <div
      style={{
        width: 340,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
        display: "flex",
        gap: 16,
        alignItems: "center",
      }}
    >
      <div style={{ width: grid, height: grid, display: "grid", gridTemplateColumns: `repeat(10, ${cell}px)`, gap, flexShrink: 0 }}>
        {Array.from({ length: 100 }, (_, pos) => {
          // render top row first; row 0 on screen is the highest fill level
          const row = Math.floor(pos / 10);
          const col = pos % 10;
          const i = (9 - row) * 10 + col;
          const o = owner[i];
          const dim = hover !== null && o !== hover;
          return (
            <div
              key={pos}
              onMouseEnter={() => setHover(o)}
              onMouseLeave={() => setHover(null)}
              style={{
                width: cell,
                height: cell,
                borderRadius: 3,
                background: o >= 0 ? CATS[o].color : t.panel,
                border: o >= 0 ? "none" : `1px solid ${t.line}`,
                boxSizing: "border-box",
                opacity: dim ? 0.2 : 1,
                transition: "opacity 0.15s ease",
              }}
            />
          );
        })}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>
          Sprint 48
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 2, marginTop: 2 }}>
          <span style={{ fontSize: 34, fontWeight: 600, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums", color: hover === null ? t.ink : hover >= 0 ? CATS[hover].color : t.ink2 }}>
            {hover === null ? CATS[0].pct : hover >= 0 ? CATS[hover].pct : remaining}
          </span>
          <span style={{ fontSize: 14, color: t.muted }}>%</span>
        </div>
        <div style={{ fontSize: 11, color: t.muted, height: 15, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {hover === null ? "of 100 tasks done" : hover >= 0 ? CATS[hover].label : "Not started"}
        </div>

        <div style={{ display: "grid", gap: 6, marginTop: 14 }}>
          {[...CATS, { label: "Not started", pct: remaining, color: t.line }].map((c, i) => {
            const idx = i === CATS.length ? -1 : i;
            return (
              <div
                key={c.label}
                onMouseEnter={() => setHover(idx)}
                onMouseLeave={() => setHover(null)}
                style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11, opacity: hover === null || hover === idx ? 1 : 0.4, transition: "opacity 0.15s ease" }}
              >
                <span style={{ width: 8, height: 8, borderRadius: 2, background: c.color, flexShrink: 0 }} />
                <span style={{ color: t.ink2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.label}</span>
                <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{c.pct}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
