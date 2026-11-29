"use client";

// Pace Tracker — single file, no dependencies besides React 18+.
// Copy this file into your app as components/pace-tracker.tsx and render <PaceTracker />.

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

// Cumulative new-MRR ($k) by day of month, 30-day month, day 19 so far.
const DAILY: number[] = [4.1, 3.2, 5.6, 4.8, 2.1, 1.4, 5.9, 6.3, 4.7, 5.2, 3.8, 1.9, 1.2, 6.8, 7.1, 5.4, 4.9, 6.2, 5.5];
const DAYS = 30;
const TARGET = 160;

export default function PaceTracker({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [target, setTarget] = useState<number>(TARGET);

  const cum: number[] = [];
  DAILY.reduce((a, v) => {
    const s = a + v;
    cum.push(s);
    return s;
  }, 0);
  const day = DAILY.length;
  const current = cum[cum.length - 1];
  const dailyRate = current / (day || 1);
  const projected = dailyRate * DAYS;
  const targetPace = (target / DAYS) * day;
  const ahead = current - targetPace;
  const onTrack = projected >= target;
  const pctTarget = (current / (target || 1)) * 100;
  const needed = (target - current) / (DAYS - day || 1);

  const w = 316;
  const h = 84;
  const ymax = Math.max(target, projected) * 1.05;
  const X = (d: number) => (d / DAYS) * w;
  const Y = (v: number) => h - (v / (ymax || 1)) * (h - 6) - 3;
  const actual = cum.map((v, i) => `${X(i + 1).toFixed(1)},${Y(v).toFixed(1)}`).join(" ");
  const area = `${X(1).toFixed(1)},${h} ${actual} ${X(day).toFixed(1)},${h}`;
  const color = onTrack ? t.ok : t.warn;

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
          <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>
            New MRR pace · day {day}/{DAYS}
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 4 }}>
            <span style={{ fontSize: 27, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
              ${current.toFixed(1)}k
            </span>
            <span
              style={{
                fontSize: 11.5,
                fontWeight: 550,
                color: ahead >= 0 ? t.ok : t.bad,
                background: `${ahead >= 0 ? t.ok : t.bad}14`,
                padding: "1px 6px",
                borderRadius: 5,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {ahead >= 0 ? "+" : "−"}${Math.abs(ahead).toFixed(1)}k vs pace
            </span>
          </div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 2, background: t.panel, padding: 2, borderRadius: 7 }}>
          <button
            aria-label="Lower target"
            onClick={() => setTarget((v) => Math.max(40, v - 10))}
            style={{ border: 0, background: "transparent", color: t.muted, cursor: "pointer", fontSize: 12, padding: "1px 6px" }}
          >
            −
          </button>
          <span style={{ fontFamily: MONO, fontSize: 10, color: t.ink, fontVariantNumeric: "tabular-nums" }}>${target}k</span>
          <button
            aria-label="Raise target"
            onClick={() => setTarget((v) => v + 10)}
            style={{ border: 0, background: "transparent", color: t.muted, cursor: "pointer", fontSize: 12, padding: "1px 6px" }}
          >
            +
          </button>
        </div>
      </div>

      <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ display: "block", marginTop: 12 }}>
        <defs>
          <linearGradient id="ptfill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.24" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <line x1={0} y1={Y(target)} x2={w} y2={Y(target)} stroke={t.muted} strokeDasharray="3 3" strokeWidth={1} opacity={0.7} />
        <text x={w} y={Y(target) - 4} textAnchor="end" fontSize={8.5} fontFamily={MONO} fill={t.muted}>
          target ${target}k
        </text>
        <line x1={0} y1={Y(0)} x2={w} y2={Y(target)} stroke={t.ink2} strokeWidth={1} strokeDasharray="1 3" opacity={0.6} />
        <polygon points={area} fill="url(#ptfill)" />
        <polyline points={actual} fill="none" stroke={color} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" />
        <line x1={X(day)} y1={Y(current)} x2={X(DAYS)} y2={Y(projected)} stroke={color} strokeWidth={1.4} strokeDasharray="3 3" opacity={0.8} />
        <circle cx={X(day)} cy={Y(current)} r={3.2} fill={color} stroke={t.bg} strokeWidth={1.6} />
        <circle cx={X(DAYS)} cy={Y(projected)} r={3} fill={t.bg} stroke={color} strokeWidth={1.5} />
      </svg>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 12, paddingTop: 11, borderTop: `1px solid ${t.line}` }}>
        <Stat t={t} label="Projected" value={`$${projected.toFixed(0)}k`} color={color} />
        <Stat t={t} label="Daily avg" value={`$${dailyRate.toFixed(1)}k`} />
        <Stat t={t} label="Need / day" value={`$${Math.max(needed, 0).toFixed(1)}k`} />
      </div>
      <div style={{ marginTop: 10, height: 4, borderRadius: 999, background: t.panel, overflow: "hidden", position: "relative" }}>
        <div style={{ width: `${Math.min(pctTarget, 100)}%`, height: "100%", background: color, borderRadius: 999 }} />
      </div>
      <div style={{ display: "flex", marginTop: 6, fontSize: 10, color: t.muted, fontFamily: MONO }}>
        <span>{pctTarget.toFixed(0)}% of target</span>
        <span style={{ marginLeft: "auto", color }}>{onTrack ? "on track" : "behind pace"}</span>
      </div>
    </div>
  );
}

function Stat({ t, label, value, color }: { t: (typeof THEME)["light"]; label: string; value: string; color?: string }) {
  return (
    <div>
      <div style={{ fontSize: 9.5, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>{label}</div>
      <div style={{ fontSize: 15, fontWeight: 600, marginTop: 3, color: color ?? t.ink, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.01em" }}>
        {value}
      </div>
    </div>
  );
}
