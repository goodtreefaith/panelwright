"use client";

// Skill Radar — single file, no dependencies besides React 18+.
// Copy this file into your app as components/skill-radar.tsx and render <SkillRadar />.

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

type Axis = { label: string; you: number; team: number };

const AXES: Axis[] = [
  { label: "Frontend", you: 88, team: 72 },
  { label: "Backend", you: 62, team: 70 },
  { label: "Design", you: 74, team: 55 },
  { label: "Data", you: 51, team: 64 },
  { label: "DevOps", you: 43, team: 58 },
  { label: "Leadership", you: 79, team: 66 },
];

export default function SkillRadar({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number | null>(null);
  const [showTeam, setShowTeam] = useState(true);

  const size = 220;
  const c = size / 2;
  const R = 78;
  const n = AXES.length;
  const ang = (i: number) => (i / n) * Math.PI * 2 - Math.PI / 2;
  const pt = (i: number, v: number): [number, number] => [c + Math.cos(ang(i)) * R * (v / 100), c + Math.sin(ang(i)) * R * (v / 100)];
  const poly = (key: "you" | "team") => AXES.map((a, i) => pt(i, a[key]).map((q) => q.toFixed(1)).join(",")).join(" ");
  const avg = AXES.reduce((a, x) => a + x.you, 0) / (n || 1);
  const best = [...AXES].sort((a, b) => b.you - a.you)[0];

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
      <div style={{ display: "flex", alignItems: "center" }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>Skill profile</div>
        <button
          aria-label="Toggle team average overlay"
          onClick={() => setShowTeam((s) => !s)}
          style={{
            marginLeft: "auto",
            fontSize: 10,
            fontFamily: MONO,
            padding: "3px 8px",
            borderRadius: 999,
            cursor: "pointer",
            border: `1px solid ${showTeam ? t.accent : t.line}`,
            background: showTeam ? t.panel : "transparent",
            color: showTeam ? t.accent : t.muted,
          }}
        >
          team avg
        </button>
      </div>

      <svg width={size} height={size} style={{ display: "block", margin: "4px auto 0" }}>
        {[0.25, 0.5, 0.75, 1].map((g) => (
          <polygon
            key={g}
            points={AXES.map((_, i) => pt(i, g * 100).map((q) => q.toFixed(1)).join(",")).join(" ")}
            fill={g === 1 ? t.panel : "none"}
            stroke={t.line}
            strokeWidth="1"
            strokeDasharray={g === 1 ? undefined : "2 3"}
          />
        ))}
        {AXES.map((_, i) => {
          const [x, y] = pt(i, 100);
          return <line key={i} x1={c} y1={c} x2={x} y2={y} stroke={t.line} strokeWidth="1" />;
        })}
        {showTeam && <polygon points={poly("team")} fill="none" stroke={t.muted} strokeWidth="1.3" strokeDasharray="3 3" />}
        <polygon points={poly("you")} fill={t.accent} fillOpacity="0.2" stroke={t.accent} strokeWidth="2" strokeLinejoin="round" />
        {AXES.map((a, i) => {
          const [x, y] = pt(i, a.you);
          const [lx, ly] = pt(i, 122);
          const anchor = Math.abs(lx - c) < 6 ? "middle" : lx > c ? "start" : "end";
          return (
            <g key={a.label} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} style={{ cursor: "default" }}>
              <circle cx={x} cy={y} r={hover === i ? 5 : 3.2} fill={t.bg} stroke={t.accent} strokeWidth="2" style={{ transition: "r 0.12s ease" }} />
              <circle cx={x} cy={y} r="12" fill="transparent" />
              <text
                x={lx}
                y={ly + 3}
                textAnchor={anchor}
                fontSize="10"
                fill={hover === i ? t.ink : t.ink2}
                fontWeight={hover === i ? 600 : 400}
                fontFamily='ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif'
              >
                {a.label}
              </text>
            </g>
          );
        })}
      </svg>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 8 }}>
        {[
          { k: hover === null ? "Average" : AXES[hover].label, v: hover === null ? avg.toFixed(0) : String(AXES[hover].you) },
          { k: hover === null ? "Strongest" : "Team", v: hover === null ? best.label : String(AXES[hover].team) },
          { k: hover === null ? "Axes" : "Gap", v: hover === null ? String(n) : `${AXES[hover].you - AXES[hover].team >= 0 ? "+" : "−"}${Math.abs(AXES[hover].you - AXES[hover].team)}` },
        ].map((m) => (
          <div key={m.k} style={{ background: t.panel, borderRadius: 8, padding: "7px 10px", minWidth: 0 }}>
            <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{m.k}</div>
            <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{m.v}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
