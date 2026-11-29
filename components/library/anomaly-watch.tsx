"use client";

// Anomaly Watch — single file, no dependencies besides React 18+.
// Copy this file into your app as components/anomaly-watch.tsx and render <AnomalyWatch />.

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
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

const SERIES = [
  3.25, 3.29, 3.34, 3.37, 3.4, 3.42, 3.43, 3.43, 3.41, 3.39, 3.36, 3.92, 3.28, 3.23, 3.19, 3.15,
  2.05, 2.48, 3.07, 3.07, 3.08, 3.1, 3.12, 3.16,
];
const ANOMALIES = [11, 16, 17];
const LO = 2.94;
const HI = 3.7;
const AXIS = [0, 6, 12, 18, 23];

export default function AnomalyWatch({
  theme = "dark",
  accent = { h: 16, s: 0.75, v: 0.99 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [hover, setHover] = useState<number | null>(null);
  const shown = hover ?? 16;
  const value = SERIES[shown];
  const outsideLow = value < LO;
  const outsideHigh = value > HI;
  const gap = outsideLow ? LO - value : outsideHigh ? value - HI : 0;
  const W = 328;
  const H = 132;
  const min = 1.7;
  const max = 4.2;
  const xOf = (i: number) => (i / 23) * W;
  const yOf = (v: number) => 12 + (1 - (v - min) / (max - min)) * (H - 28);
  const line = SERIES.map((v, i) => `${i === 0 ? "M" : "L"}${xOf(i).toFixed(1)} ${yOf(v).toFixed(1)}`).join(" ");
  const band = [
    ...SERIES.map((_, i) => {
      const lo = LO + Math.sin(i / 5) * 0.05;
      return `${i === 0 ? "M" : "L"}${xOf(i).toFixed(1)} ${yOf(lo).toFixed(1)}`;
    }),
    ...SERIES.map((_, i) => {
      const j = SERIES.length - 1 - i;
      const hi = HI + Math.sin(j / 5) * 0.05;
      return `L${xOf(j).toFixed(1)} ${yOf(hi).toFixed(1)}`;
    }),
    "Z",
  ].join(" ");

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
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(120% 70% at 50% -10%, ${t.accent}12, transparent 50%), radial-gradient(90% 55% at 50% 115%, ${t.accent}28, transparent 62%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M3 12h4l2-5 4 10 2-5h6" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Checkout conversion</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.08em", color: t.muted }}>
            LAST 24 HOURS
          </span>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              fontSize: 10,
              fontWeight: 600,
              color: t.accent,
              background: t.accentSoft,
              border: `1px solid ${t.accent}55`,
              borderRadius: 999,
              padding: "3px 7px",
            }}
          >
            <svg width="9" height="9" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
              <path d="M12 4 21 19H3L12 4z" />
            </svg>
            3 anomalies
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 12 }}>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", color: t.accent, fontVariantNumeric: "tabular-nums" }}>
            {value.toFixed(2)}%
          </span>
          <span style={{ fontFamily: MONO, fontSize: 11, color: t.ink2 }}>
            at {String(shown).padStart(2, "0")}:00
          </span>
        </div>
        <div style={{ marginTop: 3, fontSize: 11.5, color: t.ink2 }}>
          {outsideLow || outsideHigh ? (
            <>
              <span style={{ color: t.ink, fontWeight: 600 }}>{outsideLow ? "Unexpected drop" : "Unexpected spike"}</span>
              <span style={{ color: t.muted }}>
                {" "}
                · {outsideLow ? "−" : "+"}
                {gap.toFixed(2)}% outside the expected 2.94–3.7%
              </span>
            </>
          ) : (
            <span style={{ color: t.muted }}>Inside the expected 2.94–3.7% band</span>
          )}
        </div>

        <svg
          viewBox={`0 0 ${W} ${H}`}
          width="100%"
          height={H}
          style={{ display: "block", marginTop: 8 }}
          role="img"
          aria-label="Checkout conversion over the last 24 hours"
          onMouseLeave={() => setHover(null)}
          onMouseMove={(e) => {
            const box = e.currentTarget.getBoundingClientRect();
            const rel = (e.clientX - box.left) / (box.width || 1);
            setHover(Math.max(0, Math.min(23, Math.round(rel * 23))));
          }}
        >
          <path d={band} fill={t.accent} opacity={0.16} />
          <path d={line} fill="none" stroke={t.accent} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
          <line
            x1={xOf(shown)}
            y1={8}
            x2={xOf(shown)}
            y2={H - 16}
            stroke={t.lineStrong}
            strokeDasharray="2 3"
          />
          {ANOMALIES.map((i) => (
            <g key={i}>
              <circle cx={xOf(i)} cy={yOf(SERIES[i])} r={i === shown ? 7 : 5.5} fill={t.accent} opacity={0.25} />
              <circle cx={xOf(i)} cy={yOf(SERIES[i])} r={i === shown ? 4.2 : 3.3} fill={t.bg} stroke={t.accent} strokeWidth="1.8" />
              <circle cx={xOf(i)} cy={yOf(SERIES[i])} r="1.6" fill={t.accent} />
            </g>
          ))}
        </svg>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 2 }}>
          {AXIS.map((h) => (
            <span key={h} style={{ fontFamily: MONO, fontSize: 9, color: t.muted }}>
              {String(h).padStart(2, "0")}:00
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
