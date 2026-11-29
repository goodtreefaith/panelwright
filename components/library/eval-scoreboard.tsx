"use client";

// Eval Scoreboard — single file, no dependencies besides React 18+.
// Copy this file into your app as components/eval-scoreboard.tsx and render <EvalScoreboard />.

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
const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';

type Run = { id: string; model: string; passAt1: number; cost: number; delta: number; gate: boolean };

const RUNS: Run[] = [
  { id: "run_94", model: "sonnet-4.5", passAt1: 78.4, cost: 4.12, delta: 3.1, gate: true },
  { id: "run_93", model: "opus-4", passAt1: 81.9, cost: 18.60, delta: 2.4, gate: true },
  { id: "run_92", model: "haiku-4.5", passAt1: 64.2, cost: 0.88, delta: -1.3, gate: false },
  { id: "run_91", model: "gpt-4o", passAt1: 73.0, cost: 6.35, delta: 0.0, gate: true },
  { id: "run_90", model: "gpt-4o-mini", passAt1: 58.7, cost: 0.41, delta: -4.6, gate: false },
];

type SortKey = "passAt1" | "cost";

export default function EvalScoreboard({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [sort, setSort] = useState<SortKey>("passAt1");

  const rows = [...RUNS].sort((a, b) => (sort === "passAt1" ? b.passAt1 - a.passAt1 : a.cost - b.cost));
  const best = Math.max(...RUNS.map((r) => r.passAt1));
  const passed = RUNS.filter((r) => r.gate).length;

  const head = (k: SortKey | null, text: string, align: "left" | "right") => (
    <button
      aria-label={k ? `Sort by ${text}` : text}
      onClick={() => k && setSort(k)}
      style={{
        border: "none",
        background: "transparent",
        padding: 0,
        textAlign: align,
        cursor: k ? "pointer" : "default",
        fontSize: 10,
        letterSpacing: "0.12em",
        textTransform: "uppercase",
        fontFamily: MONO,
        color: k && sort === k ? t.ink : t.muted,
      }}
    >
      {text}
      {k && sort === k ? " ↓" : ""}
    </button>
  );

  return (
    <div
      style={{
        width: 380,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        color: t.ink,
        fontFamily: SANS,
        fontSize: 12,
        overflow: "hidden",
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 16px", background: t.panel, borderBottom: `1px solid ${t.line}` }}>
        <span style={{ fontWeight: 600, fontSize: 13 }}>Eval scoreboard</span>
        <span style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted, border: `1px solid ${t.line}`, borderRadius: 4, padding: "1px 5px" }}>
          swe-lite · 300 tasks
        </span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          {passed}/{RUNS.length} pass gate
        </span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 58px 58px 52px 40px", gap: 8, padding: "8px 16px", alignItems: "center" }}>
        {head(null, "Model", "left")}
        {head("passAt1", "pass@1", "right")}
        {head("cost", "Cost", "right")}
        {head(null, "Δ", "right")}
        {head(null, "Gate", "right")}
      </div>

      {rows.map((r) => {
        const isBest = r.passAt1 === best;
        return (
          <div
            key={r.id}
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 58px 58px 52px 40px",
              gap: 8,
              alignItems: "center",
              padding: "9px 16px",
              borderTop: `1px solid ${t.line}`,
              background: isBest ? `${t.accent}12` : "transparent",
              boxShadow: isBest ? `inset 2px 0 0 ${t.accent}` : "none",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div style={{ fontFamily: MONO, fontSize: 11, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {r.model}
                {isBest && <span style={{ marginLeft: 6, fontSize: 9, color: t.accent }}>★ best</span>}
              </div>
              <div style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted, marginTop: 2 }}>{r.id}</div>
            </div>
            <span style={{ textAlign: "right", fontFamily: MONO, fontSize: 11, color: isBest ? t.accent : t.ink }}>{r.passAt1.toFixed(1)}%</span>
            <span style={{ textAlign: "right", fontFamily: MONO, fontSize: 11, color: t.ink2 }}>${r.cost.toFixed(2)}</span>
            <span style={{ textAlign: "right", fontFamily: MONO, fontSize: 10.5, color: r.delta > 0 ? t.ok : r.delta < 0 ? t.bad : t.muted }}>
              {r.delta > 0 ? "+" : r.delta < 0 ? "−" : ""}
              {Math.abs(r.delta).toFixed(1)}
            </span>
            <span style={{ textAlign: "right" }}>
              <span
                style={{
                  fontFamily: MONO,
                  fontSize: 9,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  color: r.gate ? t.ok : t.bad,
                  background: `${r.gate ? t.ok : t.bad}18`,
                  borderRadius: 4,
                  padding: "1px 4px",
                }}
              >
                {r.gate ? "pass" : "fail"}
              </span>
            </span>
          </div>
        );
      })}
    </div>
  );
}
