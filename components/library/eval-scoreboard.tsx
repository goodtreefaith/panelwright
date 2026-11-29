"use client";

// Eval Scoreboard — single file, no dependencies besides React 18+.
// Copy this file into your app as components/eval-scoreboard.tsx and render <EvalScoreboard />.

import { useState } from "react";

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

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

type Row = { name: string; cells: ("pass" | "fail")[]; score: number; delta: number };

const BOARDS: Record<string, { rate: number; rows: Row[] }> = {
  "prompt-v13": {
    rate: 90.6,
    rows: [
      { name: "Accuracy", score: 92, delta: 9, cells: pattern(16, [4, 11]) },
      { name: "Safety", score: 96, delta: 0, cells: pattern(16, [9]) },
      { name: "Tool use", score: 83, delta: 12, cells: pattern(16, [2, 5, 8, 13]) },
      { name: "Format", score: 92, delta: 4, cells: pattern(16, [7, 14]) },
    ],
  },
  "prompt-v14": {
    rate: 86.4,
    rows: [
      { name: "Accuracy", score: 88, delta: 5, cells: pattern(16, [3, 8, 12]) },
      { name: "Safety", score: 94, delta: -2, cells: pattern(16, [6, 15]) },
      { name: "Tool use", score: 74, delta: 3, cells: pattern(16, [1, 4, 7, 10, 14]) },
      { name: "Format", score: 90, delta: 2, cells: pattern(16, [5, 11]) },
    ],
  },
};

function pattern(n: number, fails: number[]): ("pass" | "fail")[] {
  return Array.from({ length: n }, (_, i) => (fails.includes(i) ? "fail" : "pass"));
}

export default function EvalScoreboard({
  theme = "dark",
  accent = { h: 17, s: 0.76, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [prompt, setPrompt] = useState<"prompt-v13" | "prompt-v14">("prompt-v13");
  const [ran, setRan] = useState(false);
  const board = BOARDS[prompt];
  const ready = board.rate >= 90;

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 15,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 70% at 50% 110%, ${t.ok}18, transparent 55%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.ok} strokeWidth="2" aria-hidden>
          <path d="M5 19V9M12 19V5M19 19v-7" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Eval run</span>
        <button
          type="button"
          onClick={() => setRan(true)}
          style={{
            marginLeft: "auto",
            border: 0,
            borderRadius: 999,
            background: t.ok,
            color: t.dark ? "#062418" : "#fff",
            font: "inherit",
            fontSize: 12,
            fontWeight: 650,
            padding: "5px 10px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 4,
          }}
        >
          <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M8 5v14l12-7z" /></svg>
          {ran ? "Ran" : "Run"}
        </button>
      </div>
      <div style={{ position: "relative", marginTop: 3, fontSize: 11, color: t.muted }}>baseline prompt-v12 · 96 cases</div>

      <div style={{ position: "relative", marginTop: 10, display: "flex", gap: 1, padding: 2, borderRadius: 8, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
        {(["prompt-v13", "prompt-v14"] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => {
              setPrompt(p);
              setRan(false);
            }}
            style={{
              flex: 1,
              border: 0,
              borderRadius: 6,
              padding: "5px 0",
              font: "inherit",
              fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
              fontSize: 11,
              cursor: "pointer",
              background: prompt === p ? t.raised : "transparent",
              color: prompt === p ? t.ink : t.muted,
              boxShadow: prompt === p ? `0 1px 0 ${t.lineStrong}` : "none",
            }}
          >
            {p}
          </button>
        ))}
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
        <div>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{board.rate.toFixed(1)}%</span>
          <span style={{ marginLeft: 8, fontSize: 12, color: t.ink2 }}>pass rate</span>
        </div>
        <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: ready ? t.ok : t.warn, border: `1px solid ${ready ? t.ok : t.warn}`, borderRadius: 999, padding: "3px 8px" }}>
          {ready ? "✓ Ready to ship" : "Hold"}
        </span>
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", flexDirection: "column", gap: 10 }}>
        {board.rows.map((row) => (
          <div key={row.name} style={{ display: "grid", gridTemplateColumns: "68px 1fr auto", gap: 8, alignItems: "center" }}>
            <span style={{ fontSize: 12 }}>{row.name}</span>
            <span style={{ display: "flex", gap: 2 }}>
              {row.cells.map((c, i) => (
                <i key={i} style={{ width: 10, height: 12, borderRadius: 2, background: c === "pass" ? t.ok : t.bad, opacity: c === "pass" ? 0.9 : 1 }} />
              ))}
            </span>
            <span style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
              <span style={{ display: "block", fontSize: 12, fontWeight: 650 }}>{row.score}%</span>
              <span style={{ fontSize: 10, color: row.delta > 0 ? t.ok : row.delta < 0 ? t.bad : t.muted }}>
                {row.delta > 0 ? `+${row.delta}` : row.delta}
              </span>
            </span>
          </div>
        ))}
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", gap: 12, fontSize: 10.5, color: t.muted }}>
        <span><i style={{ display: "inline-block", width: 7, height: 7, borderRadius: 2, background: t.ok, marginRight: 4 }} />pass</span>
        <span><i style={{ display: "inline-block", width: 7, height: 7, borderRadius: 2, background: t.bad, marginRight: 4 }} />fail</span>
        <span>△ points vs prompt-v12</span>
      </div>
    </div>
  );
}
