"use client";

// Correlation Matrix — single file, no dependencies besides React 18+.
// Copy this file into your app as components/correlation-matrix.tsx and render <CorrelationMatrix />.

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

const LABELS = ["Sessions", "Signups", "Revenue", "Latency", "Errors", "NPS"];
const SHORT = ["Sess", "Sign", "Reve", "Late", "Erro", "NPS"];
const LOWER: number[][] = [
  [],
  [0.8],
  [0.7, 0.8],
  [-0.1, -0.2, -0.3],
  [-0.1, -0.2, -0.3, 0.7],
  [0.3, 0.4, 0.5, -0.6, -0.6],
];

function valueAt(r: number, c: number) {
  if (r === c) return 1;
  const hi = Math.max(r, c);
  const lo = Math.min(r, c);
  return LOWER[hi]?.[lo] ?? 0;
}

function fmtR(r: number) {
  if (Math.abs(r - 1) < 0.001) return "1";
  const sign = r < 0 ? "-" : "";
  return sign + Math.abs(r).toFixed(1).replace(/^0/, "");
}

function words(a: string, b: string, r: number) {
  if (a === b) return `${a} with itself · r = 1`;
  const mag = Math.abs(r);
  const rel =
    mag >= 0.7 ? (r > 0 ? "move together" : "move apart") :
    mag >= 0.4 ? (r > 0 ? "tend to rise together" : "tend to move apart") :
    mag >= 0.2 ? "are loosely linked" :
    "barely relate";
  return `${a} and ${b} ${rel} · r = ${fmtR(r)}`;
}

export default function CorrelationMatrix({
  theme = "dark",
  accent = { h: 15, s: 0.62, v: 0.85 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [half, setHalf] = useState(true);
  const [values, setValues] = useState(true);
  const [hover, setHover] = useState<{ r: number; c: number } | null>(null);

  const posH = (accent.h + 240) % 360;
  const cellColor = (r: number) => {
    const mag = Math.min(1, Math.abs(r));
    const hue = r >= 0 ? posH : accent.h;
    const l = t.dark ? 24 + mag * 34 : 88 - mag * 36;
    const s = accent.s * 100 * (0.45 + mag * 0.55);
    return `hsl(${hue} ${s}% ${l}%)`;
  };

  const n = LABELS.length;
  const cell = 34;

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
      onMouseLeave={() => setHover(null)}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" aria-hidden>
          <rect x="3" y="3" width="7" height="7" rx="1.4" fill={t.accent} />
          <rect x="14" y="3" width="7" height="7" rx="1.4" fill={t.accent} opacity="0.45" />
          <rect x="3" y="14" width="7" height="7" rx="1.4" fill={t.accent} opacity="0.7" />
          <rect x="14" y="14" width="7" height="7" rx="1.4" fill={t.accent} opacity="0.3" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Correlations</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
          {([
            ["Half", half, () => setHalf((v) => !v)],
            ["Values", values, () => setValues((v) => !v)],
          ] as const).map(([label, on, toggle]) => (
            <button
              key={label}
              onClick={toggle}
              aria-pressed={on}
              style={{
                border: 0,
                borderRadius: 20,
                padding: "3px 9px",
                font: "inherit",
                fontSize: 10.5,
                cursor: "pointer",
                background: on ? t.accent : t.accentSoft,
                color: on ? (t.dark ? "#1a1020" : "#fff") : t.accent,
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: `72px repeat(${n}, ${cell}px)`, gap: 4, justifyContent: "start" }}>
        <span />
        {SHORT.map((s, i) => (
          <span
            key={s}
            style={{
              fontFamily: MONO,
              fontSize: 8,
              color: hover?.c === i || hover?.r === i ? t.ink : t.muted,
              textAlign: "center",
            }}
          >
            {s}
          </span>
        ))}
        {LABELS.map((label, r) => (
          <div key={label} style={{ display: "contents" }}>
            <span style={{ fontSize: 10.5, color: hover?.r === r || hover?.c === r ? t.ink : t.ink2, alignSelf: "center" }}>{label}</span>
            {LABELS.map((_, c) => {
              const hidden = half && c > r;
              const diag = r === c;
              const show = !hidden && !(half && diag);
              const v = valueAt(r, c);
              const hot = r === 2 && c === 1;
              const on = hover?.r === r && hover?.c === c;
              return (
                <div
                  key={`${r}-${c}`}
                  onMouseEnter={() => {
                    if (show) setHover({ r, c });
                  }}
                  style={{
                    height: cell - 2,
                    borderRadius: 5,
                    background: show ? cellColor(diag ? 1 : v) : t.sunken,
                    boxShadow: hot && show ? t.accentGlow : on ? `inset 0 0 0 1px ${t.ink}` : "none",
                    display: "grid",
                    placeItems: "center",
                    fontFamily: MONO,
                    fontSize: 10,
                    color: t.dark ? "#f6f3ff" : "#1a1020",
                    cursor: show ? "default" : "auto",
                  }}
                >
                  {show && values ? fmtR(diag ? 1 : v) : ""}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontFamily: MONO, fontSize: 9, color: t.muted }}>−1</span>
        <div style={{ flex: 1, height: 6, borderRadius: 3, background: `linear-gradient(90deg, hsl(${accent.h} ${accent.s * 100}% ${t.dark ? 52 : 42}%), ${t.sunken} 50%, hsl(${posH} ${accent.s * 100}% ${t.dark ? 58 : 46}%))` }} />
        <span style={{ fontFamily: MONO, fontSize: 9, color: t.muted }}>+1</span>
      </div>
      <div
        style={{
          marginTop: 10,
          borderRadius: 8,
          border: `1px solid ${t.line}`,
          background: t.sunken,
          padding: "7px 10px",
          fontSize: 11,
          color: t.ink2,
        }}
      >
        {hover ? words(LABELS[hover.r] ?? "", LABELS[hover.c] ?? "", valueAt(hover.r, hover.c)) : "Hover a cell to read the correlation"}
      </div>
    </div>
  );
}
