"use client";

// Regression Scatter — single file, no dependencies besides React 18+.
// Copy this file into your app as components/regression-scatter.tsx and render <RegressionScatter />.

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

type Pt = { x: number; y: number };

// x = weekly study hours, y = exam score
const NOISE: number[] = [4, -6, 7, -3, 9, -8, 2, 5, -4, 8, -7, 3, -2, 6, -9, 4, -5, 7, -3, 2, 5, -6];
const POINTS: Pt[] = NOISE.map((n, i) => {
  const x = 2 + (i / (NOISE.length - 1)) * 26 + (i % 3) * 0.4;
  return { x: Math.round(x * 10) / 10, y: Math.round(48 + x * 1.55 + n) };
});
const OUTLIER: Pt = { x: 24.5, y: 41 };
const ALL: Pt[] = [...POINTS, OUTLIER];

function fit(pts: Pt[]) {
  const n = pts.length || 1;
  const mx = pts.reduce((a, p) => a + p.x, 0) / n;
  const my = pts.reduce((a, p) => a + p.y, 0) / n;
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  pts.forEach((p) => {
    sxy += (p.x - mx) * (p.y - my);
    sxx += (p.x - mx) ** 2;
    syy += (p.y - my) ** 2;
  });
  const slope = sxy / (sxx || 1);
  const icpt = my - slope * mx;
  const r2 = (sxy * sxy) / ((sxx || 1) * (syy || 1));
  return { slope, icpt, r2 };
}

export default function RegressionScatter({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [showOutlier, setShowOutlier] = useState(true);
  const [hover, setHover] = useState<number | null>(null);

  const W = 310;
  const H = 180;
  const pad = { l: 28, r: 8, t: 8, b: 20 };
  const xMin = 0;
  const xMax = 30;
  const yMin = 40;
  const yMax = 110;
  const px = (v: number) => pad.l + ((v - xMin) / (xMax - xMin)) * (W - pad.l - pad.r);
  const py = (v: number) => H - pad.b - ((v - yMin) / (yMax - yMin)) * (H - pad.t - pad.b);

  const data = showOutlier ? ALL : POINTS;
  const { slope, icpt, r2 } = fit(data);
  const out = fit(POINTS);
  const line = (xv: number) => icpt + slope * xv;

  // residual-based confidence band (±1.5 s.e.)
  const resid = data.map((p) => p.y - line(p.x));
  const se = Math.sqrt(resid.reduce((a, r) => a + r * r, 0) / Math.max(data.length - 2, 1));
  const band = `M ${px(xMin)} ${py(line(xMin) + se * 1.5)} L ${px(xMax)} ${py(line(xMax) + se * 1.5)} L ${px(xMax)} ${py(line(xMax) - se * 1.5)} L ${px(xMin)} ${py(line(xMin) - se * 1.5)} Z`;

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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Study time vs. exam score</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          n = {data.length}
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 10 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          {r2.toFixed(2)}
        </span>
        <span style={{ fontSize: 12, color: t.muted }}>r²</span>
        <span style={{ marginLeft: "auto", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 10.5, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>
          y = {slope.toFixed(2)}x + {icpt.toFixed(1)}
        </span>
      </div>

      <svg width={W} height={H} style={{ display: "block", marginTop: 6 }}>
        {[50, 70, 90, 110].map((v) => (
          <g key={v}>
            <line x1={pad.l} x2={W - pad.r} y1={py(v)} y2={py(v)} stroke={t.line} strokeWidth="0.8" strokeDasharray="2 3" />
            <text x={pad.l - 5} y={py(v) + 3} textAnchor="end" fontSize="8.5" fill={t.muted} fontFamily='ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace'>
              {v}
            </text>
          </g>
        ))}
        {[0, 10, 20, 30].map((v) => (
          <text key={v} x={px(v)} y={H - 6} textAnchor="middle" fontSize="8.5" fill={t.muted} fontFamily='ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace'>
            {v}h
          </text>
        ))}
        <path d={band} fill={t.accent} opacity="0.1" />
        <line x1={px(xMin)} y1={py(line(xMin))} x2={px(xMax)} y2={py(line(xMax))} stroke={t.accent} strokeWidth="2" strokeLinecap="round" />
        {POINTS.map((p, i) => (
          <circle
            key={i}
            cx={px(p.x)}
            cy={py(p.y)}
            r={hover === i ? 5 : 3.4}
            fill={t.accent}
            fillOpacity="0.55"
            stroke={t.bg}
            strokeWidth="1"
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            style={{ cursor: "default" }}
          />
        ))}
        <circle cx={px(OUTLIER.x)} cy={py(OUTLIER.y)} r="9" fill="none" stroke={t.bad} strokeWidth="1.2" strokeDasharray="2 2" opacity={showOutlier ? 1 : 0.35} />
        <circle cx={px(OUTLIER.x)} cy={py(OUTLIER.y)} r="3.8" fill={t.bad} opacity={showOutlier ? 1 : 0.35} />
        <text x={px(OUTLIER.x) - 12} y={py(OUTLIER.y) + 4} textAnchor="end" fontSize="9" fill={t.bad} fontFamily='ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace'>
          outlier
        </text>
      </svg>

      <div style={{ display: "flex", alignItems: "center", marginTop: 8, fontSize: 10.5, color: t.muted }}>
        <span style={{ fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontVariantNumeric: "tabular-nums" }}>
          {hover !== null ? `${POINTS[hover].x}h → ${POINTS[hover].y} pts` : `r² without outlier ${out.r2.toFixed(2)}`}
        </span>
        <button
          aria-label="Toggle outlier in fit"
          role="switch"
          aria-checked={showOutlier}
          onClick={() => setShowOutlier((v) => !v)}
          style={{
            marginLeft: "auto",
            display: "flex",
            alignItems: "center",
            gap: 6,
            border: `1px solid ${t.line}`,
            background: t.panel,
            color: t.ink2,
            borderRadius: 999,
            padding: "3px 9px",
            fontSize: 10.5,
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          <span style={{ width: 7, height: 7, borderRadius: 999, background: showOutlier ? t.bad : t.muted }} />
          {showOutlier ? "Outlier included" : "Outlier excluded"}
        </button>
      </div>
    </div>
  );
}
