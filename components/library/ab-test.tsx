"use client";

// A/B Test — single file, no dependencies besides React 18+.
// Copy this file into your app as components/a-b-test.tsx and render <ABTest />.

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

// Per-day cumulative data: [visitors, conversions] for control and variant
const DAILY: { a: [number, number]; b: [number, number] }[] = [
  { a: [690, 52], b: [684, 58] },
  { a: [1380, 108], b: [1371, 121] },
  { a: [2064, 165], b: [2049, 190] },
  { a: [2741, 224], b: [2733, 262] },
  { a: [3422, 281], b: [3408, 331] },
  { a: [4110, 343], b: [4096, 402] },
  { a: [4812, 412], b: [4790, 481] },
];

function erf(x: number): number {
  const s = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const k = 1 / (1 + 0.3275911 * ax);
  const y = 1 - (((((1.061405429 * k - 1.453152027) * k) + 1.421413741) * k - 0.284496736) * k + 0.254829592) * k * Math.exp(-ax * ax);
  return s * y;
}
const normCdf = (z: number) => 0.5 * (1 + erf(z / Math.SQRT2));

export default function ABTest({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [day, setDay] = useState<number>(DAILY.length);

  const d = DAILY[day - 1];
  const [nA, cA] = d.a;
  const [nB, cB] = d.b;
  const pA = cA / (nA || 1);
  const pB = cB / (nB || 1);
  const lift = ((pB - pA) / (pA || 1)) * 100;
  const pool = (cA + cB) / ((nA + nB) || 1);
  const se = Math.sqrt(pool * (1 - pool) * (1 / (nA || 1) + 1 / (nB || 1))) || 1;
  const z = (pB - pA) / se;
  const confidence = (1 - 2 * (1 - normCdf(Math.abs(z)))) * 100;
  const sig = confidence >= 95;
  const sigColor = sig ? t.ok : confidence >= 80 ? t.warn : t.muted;
  const winner = pB >= pA ? "B" : "A";

  const maxRate = Math.max(pA, pB, 0.001);
  const variants = [
    { key: "A", name: "Control", sub: "Current checkout", n: nA, c: cA, p: pA, lead: winner === "A" },
    { key: "B", name: "Variant", sub: "One-page checkout", n: nB, c: cB, p: pB, lead: winner === "B" },
  ];

  return (
    <div
      style={{
        width: 348,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 600 }}>Checkout redesign</div>
          <div style={{ fontSize: 10.5, color: t.muted, marginTop: 2, fontFamily: MONO }}>exp_0417 · day {day} of 14</div>
        </div>
        <span
          style={{
            marginLeft: "auto",
            fontSize: 10.5,
            fontWeight: 600,
            color: sigColor,
            background: `${sigColor}18`,
            padding: "2px 8px",
            borderRadius: 999,
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
          }}
        >
          <span style={{ width: 6, height: 6, borderRadius: 999, background: sigColor }} />
          {sig ? "Significant" : confidence >= 80 ? "Trending" : "Not yet"} · {confidence.toFixed(1)}%
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 14 }}>
        <span style={{ fontSize: 30, fontWeight: 600, letterSpacing: "-0.03em", color: lift >= 0 ? t.ok : t.bad, fontVariantNumeric: "tabular-nums" }}>
          {lift >= 0 ? "+" : "−"}
          {Math.abs(lift).toFixed(1)}%
        </span>
        <span style={{ fontSize: 11.5, color: t.muted }}>relative lift · z = {z.toFixed(2)}</span>
      </div>

      <div style={{ display: "grid", gap: 8, marginTop: 14 }}>
        {variants.map((v) => (
          <div
            key={v.key}
            style={{
              background: t.panel,
              borderRadius: 10,
              padding: "10px 11px",
              border: `1px solid ${v.lead && sig ? t.ok : "transparent"}`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: 5,
                  display: "grid",
                  placeItems: "center",
                  fontFamily: MONO,
                  fontSize: 10,
                  fontWeight: 600,
                  background: v.key === "B" ? t.accent : t.line,
                  color: v.key === "B" ? "#fff" : t.ink2,
                }}
              >
                {v.key}
              </span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 11.5, fontWeight: 550 }}>{v.name}</div>
                <div style={{ fontSize: 10, color: t.muted }}>{v.sub}</div>
              </div>
              <div style={{ marginLeft: "auto", textAlign: "right" }}>
                <div style={{ fontSize: 18, fontWeight: 600, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums" }}>{(v.p * 100).toFixed(2)}%</div>
                <div style={{ fontSize: 9.5, color: t.muted, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
                  {v.c.toLocaleString()} / {v.n.toLocaleString()}
                </div>
              </div>
            </div>
            <div style={{ height: 4, borderRadius: 999, background: t.line, marginTop: 9, overflow: "hidden" }}>
              <div
                style={{
                  width: `${(v.p / maxRate) * 100}%`,
                  height: "100%",
                  borderRadius: 999,
                  background: v.key === "B" ? t.accent : t.ink2,
                  opacity: v.key === "B" ? 1 : 0.5,
                  transition: "width .3s ease",
                }}
              />
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 14, paddingTop: 11, borderTop: `1px solid ${t.line}` }}>
        <div style={{ display: "flex", fontSize: 10.5, color: t.muted }}>
          <span>Scrub through days</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>
            {(nA + nB).toLocaleString()} visitors
          </span>
        </div>
        <input
          type="range"
          aria-label="Experiment day"
          min={1}
          max={DAILY.length}
          step={1}
          value={day}
          onChange={(e) => setDay(Number(e.target.value))}
          style={{ width: "100%", accentColor: t.accent, margin: "8px 0 0" }}
        />
      </div>
    </div>
  );
}
