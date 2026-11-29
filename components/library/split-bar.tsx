"use client";

// Split Bar — single file, no dependencies besides React 18+.
// Copy this file into your app as components/split-bar.tsx and render <SplitBar />.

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

type Seg = { label: string; value: number; color: string; detail: string };

const SEGS: Seg[] = [
  { label: "Subscriptions", value: 184200, color: "#0a6c86", detail: "1,284 active plans" },
  { label: "Usage overage", value: 92600, color: "#3f9aa8", detail: "312 accounts billed" },
  { label: "Services", value: 41300, color: "#9a6200", detail: "17 onboarding projects" },
];

export default function SplitBar({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number | null>(null);
  const total = SEGS.reduce((a, s) => a + s.value, 0) || 1;
  const fmt = (n: number) => `$${n.toLocaleString("en-US")}`;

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
      }}
    >
      <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>
        Revenue mix · Oct 2026
      </div>
      <div style={{ fontSize: 30, fontWeight: 600, letterSpacing: "-0.04em", marginTop: 2, fontVariantNumeric: "tabular-nums" }}>
        {hover === null ? fmt(total) : fmt(SEGS[hover].value)}
      </div>
      <div style={{ fontSize: 11, color: t.muted, height: 16 }}>
        {hover === null ? "Total recognised revenue" : `${SEGS[hover].label} · ${SEGS[hover].detail}`}
      </div>

      <div style={{ display: "flex", gap: 3, marginTop: 14, height: 34 }}>
        {SEGS.map((s, i) => {
          const pct = (s.value / total) * 100;
          return (
            <div
              key={s.label}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              style={{
                width: `${pct}%`,
                background: s.color,
                borderRadius: i === 0 ? "8px 3px 3px 8px" : i === SEGS.length - 1 ? "3px 8px 8px 3px" : 3,
                opacity: hover === null || hover === i ? 1 : 0.35,
                transform: hover === i ? "scaleY(1.12)" : "scaleY(1)",
                transition: "opacity 0.15s ease, transform 0.15s ease",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                fontSize: 10.5,
                fontFamily: MONO,
                fontVariantNumeric: "tabular-nums",
                cursor: "default",
                overflow: "hidden",
              }}
            >
              {pct >= 14 ? `${pct.toFixed(0)}%` : ""}
            </div>
          );
        })}
      </div>

      <div style={{ display: "grid", gap: 8, marginTop: 16 }}>
        {SEGS.map((s, i) => {
          const pct = (s.value / total) * 100;
          return (
            <div
              key={s.label}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                fontSize: 12,
                opacity: hover === null || hover === i ? 1 : 0.45,
                transition: "opacity 0.15s ease",
              }}
            >
              <span style={{ width: 8, height: 8, borderRadius: 2, background: s.color }} />
              <span style={{ color: t.ink2 }}>{s.label}</span>
              <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 11, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>
                {fmt(s.value)}
              </span>
              <span style={{ width: 44, textAlign: "right", fontFamily: MONO, fontSize: 11, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
                {pct.toFixed(1)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
