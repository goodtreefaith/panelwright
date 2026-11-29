"use client";

// Clock Chart — single file, no dependencies besides React 18+.
// Copy this file into your app as components/clock-chart.tsx and render <ClockChart />.

import { useMemo, useState } from "react";

type Accent = { h: number; s: number; v: number };

/** Derive a full dark/light palette from one accent hue. */
function kit(theme: "light" | "dark", a: Accent) {
  const hsl = (h: number, s: number, l: number) => `hsl(${h} ${s}% ${l}%)`;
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
    accent: hsl(a.h, a.s * 100, dark ? 66 : 46),
    accentSoft: hsl(a.h, a.s * 100, dark ? 22 : 92),
    accentInk: dark ? "#0a0a0a" : "#ffffff",
    accentGlow: `0 0 22px ${hsl(a.h, a.s * 100, 62)}55`,
    ok: dark ? "#3ddc97" : "#12855a",
    warn: dark ? "#f0b354" : "#a86a10",
    bad: dark ? "#f2705f" : "#bf4132",
  };
}

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

// Logins per hour, weekdays and weekends.
const WEEKDAY = [
  120, 74, 41, 28, 22, 31, 68, 186, 412, 618, 744, 866, 812, 690, 604, 588, 571,
  494, 388, 296, 214, 168, 142, 128,
];
const WEEKEND = [
  96, 61, 38, 22, 18, 24, 44, 92, 168, 244, 312, 358, 374, 366, 342, 318, 296,
  262, 224, 196, 172, 150, 134, 112,
];

const CARDINAL = [
  { label: "12a", hour: 0 },
  { label: "6a", hour: 6 },
  { label: "12p", hour: 12 },
  { label: "6p", hour: 18 },
];

export default function ClockChart({
  theme = "dark",
  accent = { h: 189, s: 0.79, v: 0.92 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [series, setSeries] = useState<"weekday" | "weekend">("weekday");

  const data = series === "weekday" ? WEEKDAY : WEEKEND;
  const nowHour = new Date().getHours();

  const peak = useMemo(() => {
    let idx = 0;
    data.forEach((v, i) => {
      if (v > data[idx]) idx = i;
    });
    return idx;
  }, [data]);

  const total = useMemo(() => data.reduce((a, b) => a + b, 0), [data]);
  const peakSpan = `${fmtHour(peak)}–${fmtHour((peak + 1) % 24)}`;

  const size = 176;
  const cx = size / 2;
  const cy = size / 2;
  const inner = 40;
  const maxLen = 46;
  const max = Math.max(...data);
  const step = (Math.PI * 2) / 24;

  return (
    <div
      style={{
        width: 352,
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

      {/* header */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>
          When people log in
        </span>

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
          {(["weekday", "weekend"] as const).map((k) => (
            <button
              key={k}
              onClick={() => setSeries(k)}
              aria-pressed={series === k}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 7px",
                font: "inherit",
                fontSize: 9.5,
                cursor: "pointer",
                background: series === k ? t.raised : "transparent",
                color: series === k ? t.ink : t.muted,
                boxShadow: series === k ? `0 1px 0 ${t.lineStrong}` : "none",
                transition: "background .14s ease, color .14s ease",
              }}
            >
              {k === "weekday" ? "Weekdays" : "Weekends"}
            </button>
          ))}
        </div>
      </div>

      {/* dial */}
      <div style={{ position: "relative", marginTop: 8, display: "grid", placeItems: "center" }}>
        <svg width={size} height={size} style={{ display: "block", overflow: "visible" }} role="img" aria-label={`Logins by hour, peak ${peakSpan}`}>
          {/* dotted guide rings */}
          {[inner + 16, inner + 32, inner + maxLen].map((r) => (
            <circle
              key={r}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={t.line}
              strokeWidth="1"
              strokeDasharray="1.5 4"
            />
          ))}

          {data.map((v, i) => {
            const ang = i * step - Math.PI / 2;
            const len = Math.max(3, (v / max) * maxLen);
            const isPeak = i === peak;
            const isNow = i === nowHour;
            const r0 = inner + 3;
            const r1 = r0 + len;

            const x0 = cx + Math.cos(ang) * r0;
            const y0 = cy + Math.sin(ang) * r0;
            const x1 = cx + Math.cos(ang) * r1;
            const y1 = cy + Math.sin(ang) * r1;

            const perp = ang + Math.PI / 2;
            const halfW = 3.4;
            const ox = Math.cos(perp) * halfW;
            const oy = Math.sin(perp) * halfW;

            return (
              <g key={i}>
                <polygon
                  points={`${x0 - ox},${y0 - oy} ${x1 - ox},${y1 - oy} ${x1 + ox},${y1 + oy} ${x0 + ox},${y0 + oy}`}
                  fill={isPeak ? t.accent : t.accent}
                  opacity={isPeak ? 1 : 0.42}
                  style={{
                    filter: isPeak ? `drop-shadow(0 0 6px ${t.accent}88)` : "none",
                    transition: "opacity .2s ease",
                  }}
                />
                {isNow && (
                  <line
                    x1={x0 - ox * 1.7}
                    y1={y0 - oy * 1.7}
                    x2={x1 - ox * 1.7}
                    y2={y1 - oy * 1.7}
                    stroke={t.ink}
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                )}
              </g>
            );
          })}

          {/* cardinal labels */}
          {CARDINAL.map((c) => {
            const ang = c.hour * step - Math.PI / 2;
            const rr = inner + maxLen + 14;
            return (
              <text
                key={c.label}
                x={cx + Math.cos(ang) * rr}
                y={cy + Math.sin(ang) * rr + 3}
                textAnchor="middle"
                fontSize="8"
                fontFamily={MONO}
                fill={t.muted}
              >
                {c.label}
              </text>
            );
          })}

          {/* centre readout */}
          <circle cx={cx} cy={cy} r={inner - 4} fill={t.dark ? "#141414" : "#fbfbfa"} stroke={t.line} />
          <text x={cx} y={cy - 12} textAnchor="middle" fontSize="7" fontFamily={MONO} fill={t.muted} letterSpacing="0.1em">
            NOW · {fmtHour(nowHour)}
          </text>
          <text x={cx} y={cy + 8} textAnchor="middle" fontSize="26" fontWeight="600" fill={t.ink} fontFamily={SANS} letterSpacing="-0.03em">
            {data[nowHour].toLocaleString()}
          </text>
          <text x={cx} y={cy + 22} textAnchor="middle" fontSize="8" fill={t.muted}>
            logins
          </text>
        </svg>
      </div>

      {/* footer */}
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: 6,
          marginTop: 10,
          paddingTop: 10,
          borderTop: `1px solid ${t.line}`,
          fontFamily: MONO,
          fontSize: 9.5,
        }}
      >
        <span style={{ color: t.muted }}>Peak</span>
        <span style={{ color: t.accent, fontWeight: 600 }}>{peakSpan}</span>
        <span style={{ marginLeft: "auto", color: t.muted }}>
          <b style={{ color: t.ink, fontWeight: 600 }}>{total.toLocaleString()}</b> logins a day
        </span>
      </div>
    </div>
  );
}

function fmtHour(h: number) {
  const suffix = h < 12 ? "am" : "pm";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}${suffix}`;
}
