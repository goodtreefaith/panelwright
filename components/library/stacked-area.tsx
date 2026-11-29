"use client";

// Stacked Area — single file, no dependencies besides React 18+.
// Copy this file into your app as components/stacked-area.tsx and render <StackedArea />.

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
const MONTHS: string[] = ["May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];

type Series = { name: string; color: string; data: number[] };

const SERIES: Series[] = [
  { name: "Organic", color: "#0a6c86", data: [12.4, 13.1, 14.8, 15.2, 16.9, 18.4, 19.6] },
  { name: "Paid", color: "#3f9aa8", data: [8.2, 9.6, 9.1, 10.8, 11.4, 10.9, 12.3] },
  { name: "Referral", color: "#9a6200", data: [3.1, 3.4, 4.2, 4.9, 5.6, 6.8, 8.1] },
];

export default function StackedArea({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number | null>(null);
  const [off, setOff] = useState<Record<string, boolean>>({});

  const w = 290;
  const h = 130;
  const n = MONTHS.length;
  const active = SERIES.filter((s) => !off[s.name]);
  const totals = MONTHS.map((_, i) => active.reduce((a, s) => a + s.data[i], 0));
  const maxT = Math.max(...totals, 1) * 1.1;
  const x = (i: number) => (i / (n - 1 || 1)) * w;
  const y = (v: number) => h - (v / maxT) * h;

  // Build cumulative layers (bottom → top).
  const layers = active.map((s, si) => {
    const base = MONTHS.map((_, i) => active.slice(0, si).reduce((a, q) => a + q.data[i], 0));
    const top = base.map((b, i) => b + s.data[i]);
    const upper = top.map((v, i) => `${i === 0 ? "M" : "L"} ${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
    const lower = base.map((_, i) => `L ${x(n - 1 - i).toFixed(1)} ${y(base[n - 1 - i]).toFixed(1)}`).join(" ");
    return { s, d: `${upper} ${lower} Z`, top };
  });

  const idx = hover === null ? n - 1 : hover;
  const total = totals[idx];
  const prevTotal = totals[Math.max(0, idx - 1)] || 1;
  const growth = idx === 0 ? 0 : ((total - prevTotal) / prevTotal) * 100;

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
            Visitors · {MONTHS[idx]}
          </div>
          <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums", marginTop: 2 }}>
            {total.toFixed(1)}<span style={{ fontSize: 14, color: t.muted }}>k</span>
          </div>
        </div>
        <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", fontFamily: MONO, fontSize: 11, color: growth >= 0 ? t.ok : t.bad, fontVariantNumeric: "tabular-nums" }}>
          <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true" style={{ marginRight: 4 }}>
            <path d={growth >= 0 ? "M4 1 L7.5 7 H0.5 Z" : "M4 7 L7.5 1 H0.5 Z"} fill="currentColor" />
          </svg>
          {Math.abs(growth).toFixed(1)}% MoM
        </span>
      </div>

      <svg
        width={w}
        height={h + 16}
        style={{ display: "block", marginTop: 10, overflow: "visible", cursor: "crosshair" }}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const f = (e.clientX - r.left) / (r.width || 1);
          setHover(Math.max(0, Math.min(n - 1, Math.round(f * (n - 1)))));
        }}
        onMouseLeave={() => setHover(null)}
      >
        {[0.25, 0.5, 0.75, 1].map((g) => (
          <line key={g} x1="0" x2={w} y1={h - g * h} y2={h - g * h} stroke={t.line} strokeDasharray="2 3" />
        ))}
        {layers.map((l) => (
          <path key={l.s.name} d={l.d} fill={l.s.color} fillOpacity="0.78" stroke={t.bg} strokeWidth="1" strokeLinejoin="round" style={{ transition: "d 0.3s ease" }} />
        ))}
        {hover !== null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1="0" y2={h} stroke={t.ink} strokeWidth="0.8" strokeDasharray="3 2" />
            {layers.map((l) => (
              <circle key={l.s.name} cx={x(hover)} cy={y(l.top[hover])} r="3" fill={t.bg} stroke={l.s.color} strokeWidth="2" />
            ))}
          </g>
        )}
        {MONTHS.map((m, i) => (
          <text key={m} x={x(i)} y={h + 13} textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"} fontSize="9" fill={hover === i ? t.ink : t.muted} fontFamily={MONO}>
            {m}
          </text>
        ))}
      </svg>

      <div style={{ display: "flex", gap: 6, marginTop: 14 }}>
        {SERIES.map((s) => {
          const on = !off[s.name];
          return (
            <button
              key={s.name}
              aria-label={`Toggle ${s.name} series`}
              aria-pressed={on}
              onClick={() => setOff((p) => ({ ...p, [s.name]: on }))}
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "6px 8px",
                borderRadius: 8,
                border: `1px solid ${on ? t.line : "transparent"}`,
                background: on ? t.panel : "transparent",
                cursor: "pointer",
                opacity: on ? 1 : 0.5,
                fontFamily: "inherit",
                color: t.ink2,
                fontSize: 10.5,
                textAlign: "left",
              }}
            >
              <span style={{ width: 8, height: 8, borderRadius: 2, background: s.color, flexShrink: 0 }} />
              <span style={{ minWidth: 0, flex: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.name}</span>
              <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{s.data[idx].toFixed(1)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
