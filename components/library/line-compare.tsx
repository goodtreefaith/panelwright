"use client";

// Line Compare — single file, no dependencies besides React 18+.
// Copy this file into your app as components/line-compare.tsx and render <LineCompare />.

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
const WEEKS: string[] = ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"];
const THIS_YEAR: number[] = [18.2, 19.6, 19.1, 21.8, 23.4, 22.9, 25.7, 27.3];
const LAST_YEAR: number[] = [17.4, 18.1, 19.8, 19.3, 20.6, 21.9, 21.2, 22.4];

export default function LineCompare({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number | null>(null);

  const w = 290;
  const h = 130;
  const n = WEEKS.length;
  const all = [...THIS_YEAR, ...LAST_YEAR];
  const lo = Math.floor(Math.min(...all) - 1);
  const hi = Math.ceil(Math.max(...all) + 1);
  const span = hi - lo || 1;
  const x = (i: number) => (i / (n - 1 || 1)) * w;
  const y = (v: number) => h - ((v - lo) / span) * h;
  const path = (d: number[]) => d.map((v, i) => `${i === 0 ? "M" : "L"} ${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");

  const idx = hover === null ? n - 1 : hover;
  const cur = THIS_YEAR[idx];
  const prev = LAST_YEAR[idx];
  const delta = cur - prev;
  const deltaPct = (delta / (prev || 1)) * 100;
  const up = delta >= 0;

  const ticks = [lo, lo + span / 2, hi];

  return (
    <div
      style={{
        width: 330,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-end" }}>
        <div>
          <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>
            Orders per day · {WEEKS[idx]}
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginTop: 2 }}>
            <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums" }}>{cur.toFixed(1)}</span>
            <span style={{ fontSize: 13, color: t.muted }}>k</span>
          </div>
        </div>
        <span
          style={{
            marginLeft: "auto",
            fontFamily: MONO,
            fontSize: 11,
            padding: "3px 8px",
            borderRadius: 999,
            background: t.panel,
            border: `1px solid ${t.line}`,
            color: up ? t.ok : t.bad,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {up ? "+" : "−"}{Math.abs(delta).toFixed(1)}k · {up ? "+" : "−"}{Math.abs(deltaPct).toFixed(1)}%
        </span>
      </div>

      <svg
        width={w + 26}
        height={h + 18}
        style={{ display: "block", marginTop: 10, overflow: "visible", cursor: "crosshair" }}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const f = ((e.clientX - r.left) / (r.width || 1)) * ((w + 26) / (w || 1));
          setHover(Math.max(0, Math.min(n - 1, Math.round(f * (n - 1)))));
        }}
        onMouseLeave={() => setHover(null)}
      >
        {ticks.map((v, i) => (
          <g key={i}>
            <line x1="0" x2={w} y1={y(v)} y2={y(v)} stroke={t.line} strokeDasharray="2 3" />
            <text x={w + 6} y={y(v) + 3} fontSize="9" fill={t.muted} fontFamily={MONO}>{v.toFixed(0)}k</text>
          </g>
        ))}
        {/* gap fill between lines at hovered week */}
        <line x1={x(idx)} x2={x(idx)} y1={y(cur)} y2={y(prev)} stroke={up ? t.ok : t.bad} strokeWidth="3" strokeLinecap="round" opacity="0.35" />
        <path d={path(LAST_YEAR)} fill="none" stroke={t.muted} strokeWidth="1.6" strokeDasharray="4 3" strokeLinejoin="round" />
        <path d={path(THIS_YEAR)} fill="none" stroke={t.accent} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={x(idx)} cy={y(prev)} r="3" fill={t.bg} stroke={t.muted} strokeWidth="1.8" />
        <circle cx={x(idx)} cy={y(cur)} r="3.8" fill={t.bg} stroke={t.accent} strokeWidth="2.2" />
        {WEEKS.map((wk, i) => (
          <text key={wk} x={x(i)} y={h + 14} textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"} fontSize="9" fontFamily={MONO} fill={i === idx ? t.ink : t.muted}>
            {wk}
          </text>
        ))}
      </svg>

      <div style={{ display: "flex", gap: 16, marginTop: 12, paddingTop: 10, borderTop: `1px solid ${t.line}`, fontSize: 11 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 6, color: t.ink2 }}>
          <span style={{ width: 14, height: 2.5, borderRadius: 2, background: t.accent }} />
          2026
          <span style={{ fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{cur.toFixed(1)}k</span>
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 6, color: t.ink2 }}>
          <span style={{ width: 14, height: 0, borderTop: `2px dashed ${t.muted}` }} />
          2025
          <span style={{ fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{prev.toFixed(1)}k</span>
        </span>
      </div>
    </div>
  );
}
