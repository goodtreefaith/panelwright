"use client";

// Account Scatter — single file, no dependencies besides React 18+.
// Copy this file into your app as components/account-scatter.tsx and render <AccountScatter />.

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

// usage = weekly active seats %, spend = MRR in $
const ACCOUNTS: { name: string; usage: number; spend: number }[] = [
  { name: "Northwind", usage: 22, spend: 4200 },
  { name: "Halcyon", usage: 31, spend: 1890 },
  { name: "Brightpath", usage: 44, spend: 1240 },
  { name: "Lumen", usage: 58, spend: 980 },
  { name: "Oakridge", usage: 71, spend: 340 },
  { name: "Vertex Labs", usage: 86, spend: 3650 },
  { name: "Kestrel", usage: 79, spend: 2980 },
  { name: "Pinecone Co", usage: 91, spend: 1520 },
  { name: "Arbor", usage: 66, spend: 2410 },
  { name: "Tidewater", usage: 38, spend: 760 },
  { name: "Foundry 9", usage: 93, spend: 4480 },
  { name: "Mosaic", usage: 52, spend: 3120 },
  { name: "Quill", usage: 17, spend: 410 },
  { name: "Redwood", usage: 74, spend: 640 },
  { name: "Summit", usage: 28, spend: 2780 },
];

export default function AccountScatter({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<string | null>(null);

  const W = 316;
  const H = 200;
  const pl = 6;
  const pb = 18;
  const pt = 6;
  const pr = 6;
  const xMax = 100;
  const yMax = 5000;
  const X = (u: number) => pl + (u / xMax) * (W - pl - pr);
  const Y = (s: number) => pt + (1 - s / yMax) * (H - pt - pb);
  const midX = X(50);
  const midY = Y(2000);

  const quad = (a: { usage: number; spend: number }) =>
    a.usage >= 50 ? (a.spend >= 2000 ? "champion" : "grow") : a.spend >= 2000 ? "risk" : "low";
  const counts = { champion: 0, grow: 0, risk: 0, low: 0 };
  ACCOUNTS.forEach((a) => {
    counts[quad(a) as keyof typeof counts] += 1;
  });
  const colorOf = (q: string) => (q === "champion" ? t.ok : q === "risk" ? t.bad : q === "grow" ? t.accent : t.muted);
  const hov = ACCOUNTS.find((a) => a.name === hover);

  return (
    <div
      style={{
        width: 352,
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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Usage vs spend</div>
        <div style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: MONO }}>{ACCOUNTS.length} accounts</div>
      </div>

      <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ display: "block", marginTop: 12 }}>
        <rect x={midX} y={pt} width={W - pr - midX} height={midY - pt} fill={t.ok} opacity={0.06} />
        <rect x={pl} y={midY} width={midX - pl} height={H - pb - midY} fill={t.muted} opacity={0.05} />
        <rect x={pl} y={pt} width={midX - pl} height={midY - pt} fill={t.bad} opacity={0.06} />
        <line x1={midX} x2={midX} y1={pt} y2={H - pb} stroke={t.line} strokeDasharray="3 3" />
        <line x1={pl} x2={W - pr} y1={midY} y2={midY} stroke={t.line} strokeDasharray="3 3" />
        <line x1={pl} x2={W - pr} y1={H - pb} y2={H - pb} stroke={t.line} />

        <text x={W - pr - 4} y={pt + 11} textAnchor="end" fontSize={8.5} fontFamily={MONO} fill={t.ok} style={{ letterSpacing: "0.08em" }}>
          CHAMPIONS · {counts.champion}
        </text>
        <text x={pl + 4} y={pt + 11} fontSize={8.5} fontFamily={MONO} fill={t.bad} style={{ letterSpacing: "0.08em" }}>
          AT RISK · {counts.risk}
        </text>
        <text x={W - pr - 4} y={H - pb - 5} textAnchor="end" fontSize={8.5} fontFamily={MONO} fill={t.accent} style={{ letterSpacing: "0.08em" }}>
          GROW · {counts.grow}
        </text>
        <text x={pl + 4} y={H - pb - 5} fontSize={8.5} fontFamily={MONO} fill={t.muted} style={{ letterSpacing: "0.08em" }}>
          LOW · {counts.low}
        </text>

        {ACCOUNTS.map((a) => {
          const q = quad(a);
          const active = hover === a.name;
          return (
            <g key={a.name} onMouseEnter={() => setHover(a.name)} onMouseLeave={() => setHover(null)} style={{ cursor: "default" }}>
              <circle cx={X(a.usage)} cy={Y(a.spend)} r={12} fill="transparent" />
              <circle
                cx={X(a.usage)}
                cy={Y(a.spend)}
                r={active ? 6 : 4.2}
                fill={colorOf(q)}
                opacity={hover && !active ? 0.35 : 0.85}
                stroke={t.bg}
                strokeWidth={1.2}
                style={{ transition: "all .12s ease" }}
              />
            </g>
          );
        })}

        <text x={pl} y={H - 4} fontSize={8.5} fontFamily={MONO} fill={t.muted}>
          0%
        </text>
        <text x={W / 2} y={H - 4} textAnchor="middle" fontSize={8.5} fontFamily={MONO} fill={t.muted}>
          weekly active seats →
        </text>
        <text x={W - pr} y={H - 4} textAnchor="end" fontSize={8.5} fontFamily={MONO} fill={t.muted}>
          100%
        </text>
      </svg>

      <div style={{ marginTop: 12, paddingTop: 11, borderTop: `1px solid ${t.line}`, display: "flex", alignItems: "center", fontSize: 10.5, color: t.muted, minHeight: 16 }}>
        {hov ? (
          <>
            <b style={{ color: t.ink, fontWeight: 600 }}>{hov.name}</b>
            <span style={{ marginLeft: 8, color: colorOf(quad(hov)) }}>{quad(hov)}</span>
            <span style={{ marginLeft: "auto", fontFamily: MONO, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>
              {hov.usage}% · ${hov.spend.toLocaleString()}/mo
            </span>
          </>
        ) : (
          <>
            <span>Hover a dot · y-axis is MRR ($0–$5k)</span>
            <span style={{ marginLeft: "auto", fontFamily: MONO }}>split at 50% / $2k</span>
          </>
        )}
      </div>
    </div>
  );
}
