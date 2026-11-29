"use client";

// Growth Forecast — single file, no dependencies besides React 18+.
// Copy this file into your app as components/growth-forecast.tsx and render <GrowthForecast />.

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

// Monthly active accounts, Dec 2025 → Nov 2026 (history), then 6 forecast months.
const HISTORY: number[] = [2140, 2210, 2305, 2380, 2490, 2560, 2690, 2780, 2910, 3040, 3150, 3290];
const MONTHS = ["D", "J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D", "J", "F", "M", "A", "M"];

// Small stroke arrow used for trend deltas (0 = up, 180 = down).
function Arrow({ deg = 0, size = 9 }: { deg?: number; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 10 10"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      style={{ display: "inline-block", verticalAlign: "-1px", transform: `rotate(${deg}deg)`, flexShrink: 0 }}
    >
      <path d="M5 8.5V1.8M2 4.6l3-3 3 3" />
    </svg>
  );
}

export default function GrowthForecast({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [growth, setGrowth] = useState<number>(4.2); // % per month
  const [band, setBand] = useState<number>(1);

  const last = HISTORY[HISTORY.length - 1];
  const horizon = 6;
  const forecast: number[] = [];
  const upper: number[] = [];
  const lower: number[] = [];
  for (let i = 1; i <= horizon; i++) {
    const f = last * Math.pow(1 + growth / 100, i);
    const spread = f * 0.022 * i * band;
    forecast.push(f);
    upper.push(f + spread);
    lower.push(f - spread);
  }

  const total = HISTORY.length + horizon;
  const w = 316;
  const h = 112;
  const lo = 1900;
  const hi = Math.max(...upper) * 1.02;
  const X = (i: number) => (i / (total - 1)) * w;
  const Y = (v: number) => h - ((v - lo) / ((hi - lo) || 1)) * (h - 8) - 4;

  const hist = HISTORY.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(" ");
  const fc = [last, ...forecast].map((v, i) => `${X(HISTORY.length - 1 + i).toFixed(1)},${Y(v).toFixed(1)}`).join(" ");
  const bandUpper = [last, ...upper].map((v, i) => `${X(HISTORY.length - 1 + i).toFixed(1)},${Y(v).toFixed(1)}`);
  const bandLower = [last, ...lower].map((v, i) => `${X(HISTORY.length - 1 + i).toFixed(1)},${Y(v).toFixed(1)}`).reverse();
  const bandPoly = [...bandUpper, ...bandLower].join(" ");

  const end = forecast[forecast.length - 1];
  const gain = ((end - last) / (last || 1)) * 100;

  return (
    <div
      style={{
        width: 356,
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
          <div style={{ fontSize: 12, fontWeight: 600, color: t.ink }}>
            Active accounts · 6-mo forecast
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 4 }}>
            <span style={{ fontSize: 27, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
              {Math.round(end).toLocaleString()}
            </span>
            <span
              style={{
                fontSize: 11.5,
                fontWeight: 550,
                color: t.ok,
                background: `${t.ok}14`,
                padding: "1px 6px",
                borderRadius: 5,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              <Arrow /> {gain.toFixed(1)}%
            </span>
          </div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 2, background: t.panel, padding: 2, borderRadius: 7 }}>
          {([0.6, 1, 1.6] as number[]).map((b) => (
            <button
              key={b}
              aria-label={`Confidence band ${b === 0.6 ? "narrow" : b === 1 ? "normal" : "wide"}`}
              onClick={() => setBand(b)}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 7px",
                fontSize: 10,
                fontFamily: MONO,
                cursor: "pointer",
                background: band === b ? t.bg : "transparent",
                color: band === b ? t.ink : t.muted,
                boxShadow: band === b ? "0 1px 2px rgba(0,0,0,.08)" : "none",
              }}
            >
              {b === 0.6 ? "80%" : b === 1 ? "90%" : "99%"}
            </button>
          ))}
        </div>
      </div>

      <svg width="100%" viewBox={`0 0 ${w} ${h + 14}`} style={{ display: "block", marginTop: 12 }}>
        {[0, 0.5, 1].map((f) => (
          <line key={f} x1={0} x2={w} y1={4 + f * (h - 8)} y2={4 + f * (h - 8)} stroke={t.line} strokeDasharray="2 4" />
        ))}
        <rect x={X(HISTORY.length - 1)} y={0} width={w - X(HISTORY.length - 1)} height={h} fill={t.panel} opacity={0.6} />
        <polygon points={bandPoly} fill={t.accent} opacity={0.16} />
        <polyline points={hist} fill="none" stroke={t.accent} strokeWidth={1.9} strokeLinejoin="round" strokeLinecap="round" />
        <polyline points={fc} fill="none" stroke={t.accent} strokeWidth={1.7} strokeDasharray="4 3" strokeLinecap="round" />
        <circle cx={X(HISTORY.length - 1)} cy={Y(last)} r={3.2} fill={t.accent} stroke={t.bg} strokeWidth={1.6} />
        <circle cx={X(total - 1)} cy={Y(end)} r={3} fill={t.bg} stroke={t.accent} strokeWidth={1.5} />
        {MONTHS.map((m, i) => (
          <text
            key={i}
            x={X(i)}
            y={h + 11}
            textAnchor={i === 0 ? "start" : i === total - 1 ? "end" : "middle"}
            fontSize={8.5}
            fontFamily={MONO}
            fill={i >= HISTORY.length ? t.ink2 : t.muted}
          >
            {m}
          </text>
        ))}
      </svg>

      <div style={{ marginTop: 12, paddingTop: 11, borderTop: `1px solid ${t.line}` }}>
        <div style={{ display: "flex", alignItems: "baseline", fontSize: 10.5, color: t.muted }}>
          <span>Assumed monthly growth</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, color: t.ink, fontVariantNumeric: "tabular-nums" }}>{growth.toFixed(1)}%</span>
        </div>
        <input
          type="range"
          aria-label="Monthly growth rate"
          min={0}
          max={10}
          step={0.1}
          value={growth}
          onChange={(e) => setGrowth(Number(e.target.value))}
          style={{ width: "100%", accentColor: t.accent, margin: "8px 0 0" }}
        />
        <div style={{ display: "flex", fontSize: 9.5, fontFamily: MONO, color: t.muted, marginTop: 4 }}>
          <span>
            range {Math.round(lower[lower.length - 1]).toLocaleString()}–{Math.round(upper[upper.length - 1]).toLocaleString()}
          </span>
          <span style={{ marginLeft: "auto" }}>trailing 12-mo avg 3.6%</span>
        </div>
      </div>
    </div>
  );
}
