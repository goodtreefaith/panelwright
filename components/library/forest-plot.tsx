"use client";

// Forest Plot — single file, no dependencies besides React 18+.
// Copy this file into your app as components/forest-plot.tsx and render <ForestPlot />.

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

type Study = { name: string; n: number; or: number; lo: number; hi: number };

const STUDIES: Study[] = [
  { name: "Alvarez 2019", n: 412, or: 0.62, lo: 0.41, hi: 0.94 },
  { name: "Chen 2020", n: 1180, or: 0.78, lo: 0.64, hi: 0.95 },
  { name: "Okafor 2021", n: 268, or: 0.51, lo: 0.27, hi: 0.97 },
  { name: "Lindqvist 2022", n: 905, or: 0.93, lo: 0.74, hi: 1.17 },
  { name: "Park 2023", n: 640, or: 0.69, lo: 0.52, hi: 0.91 },
  { name: "Haddad 2024", n: 332, or: 1.12, lo: 0.78, hi: 1.61 },
];
const POOLED = { or: 0.77, lo: 0.68, hi: 0.87 };

const MIN = 0.2;
const MAX = 2;

export default function ForestPlot({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number | null>(null);

  const left = 86;
  const right = 76;
  const W = 310;
  const rowH = 26;
  const top = 8;
  const iw = W - left - right;
  const x = (v: number) => left + ((Math.log(Math.min(Math.max(v, MIN), MAX)) - Math.log(MIN)) / (Math.log(MAX) - Math.log(MIN))) * iw;
  const totalN = STUDIES.reduce((a, s) => a + s.n, 0) || 1;
  const H = top + (STUDIES.length + 1) * rowH + 30;
  const pooledY = top + STUDIES.length * rowH + 10 + rowH / 2;
  const fmt = (v: number) => v.toFixed(2);

  return (
    <div
      style={{
        width: 344,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>Odds of relapse</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          OR · 95% CI
        </span>
      </div>

      <svg width={W} height={H} style={{ display: "block", marginTop: 8 }}>
        <text x={left - 8} y={top + 2} textAnchor="end" fontSize="8" fill={t.muted} fontFamily='ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' letterSpacing="0.8">
          STUDY
        </text>
        <text x={W} y={top + 2} textAnchor="end" fontSize="8" fill={t.muted} fontFamily='ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' letterSpacing="0.8">
          OR [CI]
        </text>

        <line x1={x(1)} x2={x(1)} y1={top + 8} y2={H - 22} stroke={t.ink2} strokeWidth="1" strokeDasharray="3 3" />

        {STUDIES.map((s, i) => {
          const cy = top + 16 + i * rowH;
          const size = 4 + (s.n / totalN) * 26;
          const sig = s.hi < 1 || s.lo > 1;
          const on = hover === null || hover === i;
          return (
            <g
              key={s.name}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              opacity={on ? 1 : 0.35}
              style={{ transition: "opacity 0.15s ease", cursor: "default" }}
            >
              <rect x={0} y={cy - rowH / 2} width={W} height={rowH} fill={hover === i ? t.panel : "transparent"} rx="4" />
              <text x={left - 8} y={cy + 3} textAnchor="end" fontSize="10" fill={t.ink2}>
                {s.name}
              </text>
              <line x1={x(s.lo)} x2={x(s.hi)} y1={cy} y2={cy} stroke={sig ? t.accent : t.muted} strokeWidth="1.6" />
              <line x1={x(s.lo)} x2={x(s.lo)} y1={cy - 3} y2={cy + 3} stroke={sig ? t.accent : t.muted} strokeWidth="1.6" />
              <line x1={x(s.hi)} x2={x(s.hi)} y1={cy - 3} y2={cy + 3} stroke={sig ? t.accent : t.muted} strokeWidth="1.6" />
              <rect x={x(s.or) - size / 2 / 2} y={cy - size / 2 / 2} width={size / 2} height={size / 2} fill={sig ? t.accent : t.muted} />
              <text x={W} y={cy + 3} textAnchor="end" fontSize="9" fill={t.muted} fontFamily='ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' style={{ fontVariantNumeric: "tabular-nums" }}>
                {fmt(s.or)} [{fmt(s.lo)}, {fmt(s.hi)}]
              </text>
            </g>
          );
        })}

        <line x1={0} x2={W} y1={pooledY - rowH / 2 - 1} y2={pooledY - rowH / 2 - 1} stroke={t.line} strokeWidth="1" />
        <text x={left - 8} y={pooledY + 3} textAnchor="end" fontSize="10" fontWeight="600" fill={t.ink}>
          Pooled
        </text>
        <polygon
          points={`${x(POOLED.lo)},${pooledY} ${x(POOLED.or)},${pooledY - 6} ${x(POOLED.hi)},${pooledY} ${x(POOLED.or)},${pooledY + 6}`}
          fill={t.ok}
        />
        <text x={W} y={pooledY + 3} textAnchor="end" fontSize="9" fontWeight="600" fill={t.ink} fontFamily='ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' style={{ fontVariantNumeric: "tabular-nums" }}>
          {fmt(POOLED.or)} [{fmt(POOLED.lo)}, {fmt(POOLED.hi)}]
        </text>

        {[0.25, 0.5, 1, 2].map((v) => (
          <text key={v} x={x(v)} y={H - 10} textAnchor="middle" fontSize="8.5" fill={t.muted} fontFamily='ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace'>
            {v}
          </text>
        ))}
        <text x={x(1) - 6} y={H} textAnchor="end" fontSize="8" fill={t.ok} fontFamily='ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace'>
          ← favours treatment
        </text>
        <text x={x(1) + 6} y={H} textAnchor="start" fontSize="8" fill={t.muted} fontFamily='ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace'>
          control →
        </text>
      </svg>
    </div>
  );
}
