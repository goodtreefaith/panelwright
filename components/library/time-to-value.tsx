"use client";

// Time to Value — single file, no dependencies besides React 18+.
// Copy this file into your app as components/time-to-value.tsx and render <TimeToValue />.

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

const AFTER = [100, 220, 200, 200, 90, 60, 40, 25, 18, 14, 10, 8, 6, 5, 4];
const BEFORE = [1, 61, 140, 165, 150, 124, 96, 73, 55, 41, 31, 23, 17, 13, 10];
const TARGET_DAY = 3;

function median(bins: number[]) {
  const total = bins.reduce((a, b) => a + b, 0) || 1;
  const half = total / 2;
  let acc = 0;
  for (let i = 0; i < bins.length; i++) {
    const bin = bins[i] ?? 0;
    if (acc + bin >= half) return i + (half - acc) / (bin || 1);
    acc += bin;
  }
  return bins.length - 1;
}

function within(bins: number[], day: number) {
  const total = bins.reduce((a, b) => a + b, 0) || 1;
  return bins.slice(0, day + 1).reduce((a, b) => a + b, 0) / total;
}

export default function TimeToValue({
  theme = "dark",
  accent = { h: 41, s: 0.84, v: 0.98 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [cohort, setCohort] = useState<"Before" | "After">("After");
  const [overlay, setOverlay] = useState(true);
  const [hover, setHover] = useState<number | null>(null);

  const front = cohort === "After" ? AFTER : BEFORE;
  const back = cohort === "After" ? BEFORE : AFTER;
  const med = median(front);
  const other = median(back);
  const delta = med - other;
  const share = within(front, TARGET_DAY);
  const max = Math.max(...front, ...(overlay ? back : []), 1);
  const chartH = 96;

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
    >
      {t.dark && (
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M6 3h12M6 21h12M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Time to value</span>
        <div
          style={{
            marginLeft: "auto",
            display: "flex",
            gap: 1,
            padding: 2,
            borderRadius: 7,
            background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)",
            border: `1px solid ${t.line}`,
          }}
        >
          {(["Before", "After"] as const).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={cohort === c}
              onClick={() => setCohort(c)}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 8px",
                font: "inherit",
                fontSize: 9.5,
                cursor: "pointer",
                background: cohort === c ? t.raised : "transparent",
                color: cohort === c ? t.ink : t.muted,
                boxShadow: cohort === c ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 10, marginTop: 12 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          {med.toFixed(1)}
        </span>
        <span style={{ fontSize: 13, color: t.ink2 }}>days</span>
        <span
          style={{
            marginLeft: "auto",
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            padding: "3px 8px",
            borderRadius: 8,
            background: delta <= 0 ? `${t.ok}22` : `${t.warn}22`,
            color: delta <= 0 ? t.ok : t.warn,
            fontFamily: MONO,
            fontSize: 11,
            fontWeight: 650,
          }}
        >
          {delta <= 0 ? "↓" : "↑"} {delta <= 0 ? "−" : "+"}
          {Math.abs(delta).toFixed(1)} days
        </span>
      </div>
      <div style={{ position: "relative", marginTop: 2, fontSize: 12, color: t.muted }}>
        Median time to first dashboard
        {hover !== null ? ` · day ${hover === AFTER.length - 1 ? "14+" : hover}: ${(front[hover] ?? 0).toLocaleString()}` : ""}
      </div>

      <div
        style={{ position: "relative", height: chartH, marginTop: 16 }}
        onMouseLeave={() => setHover(null)}
      >
        <div
          style={{
            position: "absolute",
            left: `${(med / (AFTER.length - 1 || 1)) * 100}%`,
            top: 0,
            bottom: 0,
            borderLeft: `1px dashed ${t.ink2}`,
          }}
        >
          <span style={{ position: "absolute", top: -2, left: 4, fontFamily: MONO, fontSize: 8, letterSpacing: "0.08em", color: t.muted }}>
            MEDIAN
          </span>
        </div>
        <div
          style={{
            position: "absolute",
            left: `${(TARGET_DAY / (AFTER.length - 1 || 1)) * 100}%`,
            top: 12,
            bottom: 0,
            borderLeft: `1px solid ${t.accent}`,
          }}
        >
          <span style={{ position: "absolute", top: -2, left: 4, fontFamily: MONO, fontSize: 8, letterSpacing: "0.08em", color: t.accent }}>
            TARGET
          </span>
        </div>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "flex-end", gap: 3 }}>
          {front.map((value, i) => {
            const otherV = back[i] ?? 0;
            const dark = overlay ? otherV : 0;
            const bright = overlay ? Math.max(0, value - otherV) : value;
            const darkH = (dark / max) * chartH;
            const brightH = (bright / max) * chartH;
            const past = i > TARGET_DAY;
            return (
              <div
                key={i}
                onMouseEnter={() => setHover(i)}
                style={{ flex: 1, height: chartH, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}
              >
                <div style={{ height: brightH, background: t.accent, opacity: past ? 0.4 : 1, borderRadius: "2px 2px 0 0", boxShadow: !past && value === max ? t.accentGlow : "none" }} />
                {overlay && <div style={{ height: darkH, background: t.accent, opacity: 0.32 }} />}
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", marginTop: 6, fontFamily: MONO, fontSize: 9, color: t.muted }}>
        <span>DAY 0</span>
        <span>7</span>
        <span>14+</span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", marginTop: 12, paddingTop: 10, borderTop: `1px solid ${t.line}` }}>
        <span style={{ fontSize: 12.5, fontWeight: 600 }}>
          {Math.round(share * 100)}% <span style={{ fontWeight: 450, color: t.ink2 }}>within the 3-day target</span>
        </span>
        <button
          type="button"
          aria-pressed={overlay}
          onClick={() => setOverlay((v) => !v)}
          style={{
            marginLeft: "auto",
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            border: 0,
            background: "transparent",
            color: t.ink2,
            font: "inherit",
            fontSize: 11.5,
            cursor: "pointer",
          }}
        >
          <span style={{ width: 28, height: 16, borderRadius: 99, background: overlay ? t.accent : t.raised, position: "relative", display: "inline-block" }}>
            <span style={{ position: "absolute", top: 2, left: overlay ? 14 : 2, width: 12, height: 12, borderRadius: 99, background: "#f5f5f4" }} />
          </span>
          Overlay
        </button>
      </div>
    </div>
  );
}
