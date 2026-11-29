"use client";

// Peak Hours — single file, no dependencies besides React 18+.
// Copy this file into your app as components/peak-hours.tsx and render <PeakHours />.

import { useMemo, useState } from "react";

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

const MON = [
  80, 60, 40, 30, 28, 40, 90, 180, 420, 780, 1200, 1900, 2800, 4100, 5200, 3900,
  2600, 1700, 1100, 760, 540, 380, 240, 150,
];

const DAYS = [
  { key: "Mo", name: "Monday" },
  { key: "Tu", name: "Tuesday" },
  { key: "We", name: "Wednesday" },
  { key: "Th", name: "Thursday" },
  { key: "Fr", name: "Friday" },
  { key: "Sa", name: "Saturday" },
  { key: "Su", name: "Sunday" },
] as const;

const NOW = 14;

function roll(src: number[], by: number, scale: number) {
  return src.map((_, i) => Math.round(src[(i - by + 24) % 24] * scale));
}

const SERIES = [
  MON,
  roll(MON, -1, 0.92),
  roll(MON, 1, 0.96),
  roll(MON, -2, 0.9),
  roll(MON, 2, 0.84),
  roll(MON, 3, 0.48),
  roll(MON, -3, 0.42),
];

function compact(n: number) {
  if (n >= 1000) {
    const v = n / 1000;
    return `${v.toFixed(v >= 10 ? 0 : 1)}k`;
  }
  return String(n);
}

function hourLabel(h: number) {
  const suffix = h < 12 ? "AM" : "PM";
  const hr = h % 12 === 0 ? 12 : h % 12;
  return `${hr} ${suffix}`;
}

export default function PeakHours({
  theme = "dark",
  accent = { h: 40, s: 0.83, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [day, setDay] = useState(0);
  const data = SERIES[day];
  const peak = useMemo(() => data.indexOf(Math.max(...data)), [data]);
  const max = data[peak] || 1;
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
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v4l2.5 1.5" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Traffic by hour</span>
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
          {DAYS.map((d, i) => (
            <button
              key={d.key}
              type="button"
              aria-pressed={day === i}
              onClick={() => setDay(i)}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 5px",
                font: "inherit",
                fontSize: 9.5,
                cursor: "pointer",
                background: day === i ? t.raised : "transparent",
                color: day === i ? t.ink : t.muted,
                boxShadow: day === i ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {d.key}
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          {compact(data[peak])}
        </span>
        <span style={{ fontSize: 12.5, color: t.ink2 }}>peak at {hourLabel(peak)}</span>
      </div>
      <div style={{ position: "relative", marginTop: 2, fontSize: 11.5, color: t.muted }}>
        Busiest hour on {DAYS[day].name}
      </div>

      <div style={{ position: "relative", marginTop: 16, height: chartH }}>
        {[0.25, 0.5, 0.75].map((g) => (
          <div
            key={g}
            aria-hidden
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: g * chartH,
              height: 1,
              background: t.line,
            }}
          />
        ))}
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "flex-end", gap: 3 }}>
          {data.map((v, i) => {
            const h = Math.max(4, (v / max) * chartH);
            const isPeak = i === peak;
            const isNow = i === NOW;
            const dot = h < 10;
            return (
              <div key={i} style={{ flex: 1, height: chartH, display: "flex", alignItems: "flex-end", justifyContent: "center", position: "relative" }}>
                {isNow && (
                  <span
                    style={{
                      position: "absolute",
                      top: -2,
                      left: "50%",
                      transform: "translateX(-50%)",
                      fontFamily: MONO,
                      fontSize: 8,
                      letterSpacing: "0.08em",
                      color: t.accent,
                      fontWeight: 700,
                    }}
                  >
                    NOW
                  </span>
                )}
                <div
                  style={{
                    width: dot ? 6 : "100%",
                    height: dot ? 6 : h,
                    borderRadius: 99,
                    background: t.accent,
                    opacity: isPeak ? 1 : 0.28 + 0.45 * (v / max),
                    boxShadow: isPeak ? t.accentGlow : "none",
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", marginTop: 8, fontFamily: MONO, fontSize: 9, color: t.muted }}>
        <span>12 AM</span>
        <span>6 AM</span>
        <span>12 PM</span>
        <span>6 PM</span>
        <span>11 PM</span>
      </div>
    </div>
  );
}
