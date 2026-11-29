"use client";

// Lollipop Chart — single file, no dependencies besides React 18+.
// Copy this file into your app as components/lollipop-chart.tsx and render <LollipopChart />.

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

type Row = { label: string; value: number };

const ROWS: Row[] = [
  { label: "Pull requests merged", value: 142 },
  { label: "Code reviews", value: 118 },
  { label: "Issues closed", value: 97 },
  { label: "Deploys", value: 64 },
  { label: "Docs updated", value: 41 },
  { label: "Incidents handled", value: 12 },
];

export default function LollipopChart({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number | null>(null);
  const [asc, setAsc] = useState(false);

  const rows = [...ROWS].sort((a, b) => (asc ? a.value - b.value : b.value - a.value));
  const max = Math.max(...ROWS.map((r) => r.value), 1);
  const total = ROWS.reduce((a, r) => a + r.value, 0);
  const labelW = 118;
  const valW = 30;
  const plotW = 340 - 32 - labelW - valW;
  const rowH = 28;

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
            Team output · Nov
          </div>
          <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.04em", marginTop: 2, fontVariantNumeric: "tabular-nums" }}>
            {total.toLocaleString("en-US")}
            <span style={{ fontSize: 12, color: t.muted, fontWeight: 400, letterSpacing: 0 }}> actions</span>
          </div>
        </div>
        <button
          aria-label="Toggle sort order"
          onClick={() => setAsc((a) => !a)}
          style={{
            marginLeft: "auto",
            fontSize: 10,
            fontFamily: MONO,
            padding: "3px 9px",
            borderRadius: 999,
            cursor: "pointer",
            border: `1px solid ${t.line}`,
            background: t.panel,
            color: t.ink2,
          }}
        >
          {asc ? "low → high" : "high → low"}
        </button>
      </div>

      <div style={{ marginTop: 12 }}>
        {rows.map((r) => {
          const i = ROWS.indexOf(r);
          const on = hover === i;
          const len = (r.value / max) * (plotW - 10);
          return (
            <div
              key={r.label}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              style={{ display: "flex", alignItems: "center", height: rowH, opacity: hover === null || on ? 1 : 0.4, transition: "opacity 0.15s ease" }}
            >
              <span style={{ width: labelW, fontSize: 11, color: on ? t.ink : t.ink2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", paddingRight: 8 }}>
                {r.label}
              </span>
              <div style={{ position: "relative", width: plotW, height: rowH }}>
                <div style={{ position: "absolute", left: 0, right: 0, top: rowH / 2, borderTop: `1px dashed ${t.line}` }} />
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: rowH / 2 - 1,
                    height: 2,
                    width: len,
                    background: t.accent,
                    opacity: on ? 1 : 0.55,
                    transition: "width 0.4s ease, opacity 0.15s ease",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: len - 5,
                    top: rowH / 2 - (on ? 7 : 6),
                    width: on ? 14 : 12,
                    height: on ? 14 : 12,
                    borderRadius: 999,
                    background: on ? t.accent : t.bg,
                    border: `2.5px solid ${t.accent}`,
                    boxSizing: "border-box",
                    transition: "left 0.4s ease, all 0.15s ease",
                  }}
                />
              </div>
              <span style={{ width: valW, textAlign: "right", fontFamily: MONO, fontSize: 11, color: on ? t.ink : t.ink2, fontVariantNumeric: "tabular-nums" }}>
                {r.value}
              </span>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 10, paddingTop: 10, borderTop: `1px solid ${t.line}`, fontSize: 10.5, color: t.muted }}>
        {hover === null ? "Hover a row for its share of output" : (
          <span>
            <span style={{ color: t.ink2 }}>{ROWS[hover].label}</span> ·{" "}
            <span style={{ fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{((ROWS[hover].value / (total || 1)) * 100).toFixed(1)}%</span> of total
          </span>
        )}
      </div>
    </div>
  );
}
