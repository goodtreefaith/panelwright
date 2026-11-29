"use client";

// Diverging Bars — single file, no dependencies besides React 18+.
// Copy this file into your app as components/diverging-bars.tsx and render <DivergingBars />.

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

type Row = { label: string; delta: number };

// Month-over-month change in $k
const ROWS: Row[] = [
  { label: "Enterprise", delta: 42.6 },
  { label: "Self-serve", delta: 18.3 },
  { label: "Marketplace", delta: 9.1 },
  { label: "Services", delta: -4.8 },
  { label: "Hardware", delta: -12.4 },
  { label: "Legacy plans", delta: -21.7 },
];

export default function DivergingBars({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number | null>(null);
  const [sorted, setSorted] = useState(false);

  const rows = sorted ? [...ROWS].sort((a, b) => b.delta - a.delta) : ROWS;
  const maxAbs = Math.max(...ROWS.map((r) => Math.abs(r.delta)), 1);
  const net = ROWS.reduce((a, r) => a + r.delta, 0);
  const gain = ROWS.filter((r) => r.delta > 0).reduce((a, r) => a + r.delta, 0);
  const loss = ROWS.filter((r) => r.delta < 0).reduce((a, r) => a + r.delta, 0);
  const fmt = (n: number) => `${n >= 0 ? "+" : "−"}$${Math.abs(n).toFixed(1)}k`;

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
      <div style={{ display: "flex", alignItems: "flex-end" }}>
        <div>
          <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>
            Net MRR change
          </div>
          <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.04em", marginTop: 2, fontVariantNumeric: "tabular-nums", color: net >= 0 ? t.ok : t.bad }}>
            {fmt(net)}
          </div>
        </div>
        <button
          aria-label="Toggle sort by value"
          aria-pressed={sorted}
          onClick={() => setSorted((s) => !s)}
          style={{
            marginLeft: "auto",
            fontSize: 10,
            fontFamily: MONO,
            padding: "3px 9px",
            borderRadius: 999,
            cursor: "pointer",
            border: `1px solid ${sorted ? t.accent : t.line}`,
            background: sorted ? t.panel : "transparent",
            color: sorted ? t.accent : t.muted,
          }}
        >
          sort
        </button>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14, padding: "0 0 0 88px", fontSize: 10, fontFamily: MONO, color: t.muted }}>
        <span>← churn / contraction</span>
        <span>expansion →</span>
      </div>

      <div style={{ position: "relative", marginTop: 6 }}>
        <div style={{ position: "absolute", left: 88 + (340 - 32 - 88 - 56) / 2, top: 0, bottom: 0, borderLeft: `1px solid ${t.muted}` }} />
        {rows.map((r) => {
          const pct = (Math.abs(r.delta) / maxAbs) * 100;
          const pos = r.delta >= 0;
          const on = hover === ROWS.indexOf(r);
          return (
            <div
              key={r.label}
              onMouseEnter={() => setHover(ROWS.indexOf(r))}
              onMouseLeave={() => setHover(null)}
              style={{ display: "flex", alignItems: "center", height: 28, opacity: hover === null || on ? 1 : 0.45, transition: "opacity 0.15s ease" }}
            >
              <span style={{ width: 88, fontSize: 11, color: on ? t.ink : t.ink2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", paddingRight: 6 }}>
                {r.label}
              </span>
              <div style={{ flex: 1, display: "flex", height: 16 }}>
                <div style={{ width: "50%", display: "flex", justifyContent: "flex-end" }}>
                  {!pos && <div style={{ width: `${pct}%`, background: t.bad, borderRadius: "4px 0 0 4px", transition: "width 0.4s ease" }} />}
                </div>
                <div style={{ width: "50%" }}>
                  {pos && <div style={{ width: `${pct}%`, background: t.ok, borderRadius: "0 4px 4px 0", transition: "width 0.4s ease" }} />}
                </div>
              </div>
              <span style={{ width: 56, textAlign: "right", fontFamily: MONO, fontSize: 10.5, color: pos ? t.ok : t.bad, fontVariantNumeric: "tabular-nums" }}>
                {fmt(r.delta)}
              </span>
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", marginTop: 12, paddingTop: 10, borderTop: `1px solid ${t.line}`, fontSize: 10.5, color: t.muted }}>
        <span>Gained <span style={{ fontFamily: MONO, color: t.ok }}>{fmt(gain)}</span></span>
        <span style={{ marginLeft: "auto" }}>Lost <span style={{ fontFamily: MONO, color: t.bad }}>{fmt(loss)}</span></span>
      </div>
    </div>
  );
}
