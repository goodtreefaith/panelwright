"use client";

// Waffle Chart — single file, no dependencies besides React 18+.
// Copy this file into your app as components/waffle-chart.tsx and render <WaffleChart />.

import { useState } from "react";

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

const MONO = "ui-monospace, monospace";

type Cat = { label: string; pct: number; color: string };

const CATS: Cat[] = [
  { label: "Completed", pct: 62, color: "#4b5bd6" },
  { label: "In review", pct: 21, color: "#b8791a" },
  { label: "Blocked", pct: 7, color: "#c0453a" },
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
        <div style={{ fontSize: 11, color: t.muted, height: 15 }}>
          {hover === null ? "of 100 tasks completed" : hover >= 0 ? `${CATS[hover].label} · ${CATS[hover].pct} tasks` : `Not started · ${remaining} tasks`}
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
