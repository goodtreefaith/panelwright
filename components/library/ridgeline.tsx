"use client";

// Ridgeline — single file, no dependencies besides React 18+.
// Copy this file into your app as components/ridgeline.tsx and render <Ridgeline />.

import { useState } from "react";

const THEME = {
  light: {
    bg: "#ffffff", panel: "#f7f6f3", ink: "#141312", ink2: "#4a4741",
    muted: "#8a857c", line: "#e4e0d8", accent: "#4b5bd6", ok: "#1f8a5b",
    warn: "#b8791a", bad: "#c0453a",
  },
  dark: {
    bg: "#171716", panel: "#201f1e", ink: "#f4f2ed", ink2: "#c4c0b8",
    muted: "#8a857c", line: "#2e2c29", accent: "#8b95ff", ok: "#4ecf9a",
    warn: "#e0ac54", bad: "#f07d70",
  },
};

type Ridge = { label: string; mean: number; sd: number; amp: number; color: string; median: string };

// x domain: response time in ms, 0..400
const RIDGES: Ridge[] = [
  { label: "/search", mean: 90, sd: 28, amp: 1, color: "#4b5bd6", median: "92 ms" },
  { label: "/checkout", mean: 150, sd: 40, amp: 0.85, color: "#1f8a5b", median: "151 ms" },
  { label: "/feed", mean: 210, sd: 34, amp: 0.95, color: "#b8791a", median: "208 ms" },
  { label: "/upload", mean: 270, sd: 52, amp: 0.7, color: "#c0453a", median: "274 ms" },
  { label: "/export", mean: 320, sd: 30, amp: 0.8, color: "#7a6fd6", median: "322 ms" },
];

export default function Ridgeline({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number | null>(null);

  const W = 310;
  const rowH = 30;
  const peak = 44;
  const left = 62;
  const H = rowH * (RIDGES.length - 1) + peak + 22;
  const iw = W - left - 4;
  const steps = 60;

  const density = (r: Ridge, xv: number) => r.amp * Math.exp(-0.5 * ((xv - r.mean) / (r.sd || 1)) ** 2);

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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Latency by endpoint</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: "ui-monospace, monospace" }}>
          last 24h · p50
        </span>
      </div>

      <svg width={W} height={H} style={{ display: "block", marginTop: 10 }}>
        {[0, 100, 200, 300, 400].map((v) => {
          const x = left + (v / 400) * iw;
          return (
            <g key={v}>
              <line x1={x} x2={x} y1={0} y2={H - 16} stroke={t.line} strokeWidth="0.8" strokeDasharray="2 3" />
              <text x={x} y={H - 3} textAnchor="middle" fontSize="8.5" fill={t.muted} fontFamily="ui-monospace, monospace">
                {v}
              </text>
            </g>
          );
        })}
        {RIDGES.map((r, i) => {
          const base = peak + i * rowH;
          const pts: string[] = [];
          for (let s = 0; s <= steps; s++) {
            const xv = (s / steps) * 400;
            const px = left + (s / steps) * iw;
            const py = base - density(r, xv) * peak;
            pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
          }
          const line = `M ${pts.join(" L ")}`;
          const area = `${line} L ${left + iw},${base} L ${left},${base} Z`;
          const dim = hover !== null && hover !== i;
          const mx = left + (r.mean / 400) * iw;
          return (
            <g
              key={r.label}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              opacity={dim ? 0.3 : 1}
              style={{ transition: "opacity 0.15s ease", cursor: "default" }}
            >
              <path d={area} fill={t.bg} />
              <path d={area} fill={r.color} opacity="0.28" />
              <path d={line} fill="none" stroke={r.color} strokeWidth="1.6" strokeLinejoin="round" />
              <line x1={left} x2={left + iw} y1={base} y2={base} stroke={t.line} strokeWidth="0.8" />
              {hover === i && (
                <>
                  <line x1={mx} x2={mx} y1={base - r.amp * peak} y2={base} stroke={r.color} strokeWidth="1" strokeDasharray="2 2" />
                  <text x={mx + 4} y={base - r.amp * peak + 3} fontSize="9" fill={r.color} fontFamily="ui-monospace, monospace">
                    {r.median}
                  </text>
                </>
              )}
              <text x={left - 8} y={base - 1} textAnchor="end" fontSize="10" fill={t.ink2} fontFamily="ui-monospace, monospace">
                {r.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
