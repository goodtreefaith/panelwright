"use client";

// Annotated Timeline — single file, no dependencies besides React 18+.
// Copy this file into your app as components/annotated-timeline.tsx and render <AnnotatedTimeline />.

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

const SERIES = [
  41, 44, 43, 48, 52, 51, 56, 61, 58, 63, 67, 66, 71, 69, 74, 78, 76, 81, 85, 83, 88, 92, 90, 95,
];

const ANNOTATIONS = [
  { at: 5, label: "Pricing update", kind: "note" as const },
  { at: 11, label: "Outage · 38m", kind: "bad" as const },
  { at: 17, label: "Launch", kind: "good" as const },
];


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

export default function AnnotatedTimeline({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number | null>(null);

  const w = 320;
  const h = 96;
  const pad = 6;
  const min = Math.min(...SERIES);
  const max = Math.max(...SERIES);

  const x = (i: number) => (i / (SERIES.length - 1)) * w;
  const y = (v: number) => h - pad - ((v - min) / (max - min || 1)) * (h - pad * 2);

  const pts = SERIES.map((v, i) => [x(i), y(v)] as const);
  const line = pts.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(" ");
  const area = `0,${h} ${line} ${w},${h}`;

  const annoColor = (k: "note" | "bad" | "good") =>
    k === "bad" ? t.bad : k === "good" ? t.ok : t.accent;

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
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>Active users</div>
        <span style={{ marginLeft: "auto", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 10, color: t.muted }}>
          24 weeks · daily avg
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 4 }}>
        <span style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          {SERIES[SERIES.length - 1].toLocaleString()}k
        </span>
        <span style={{ fontSize: 10.5, color: t.ok, fontWeight: 550 }}><Arrow /> 131% since W1</span>
      </div>

      <div style={{ position: "relative", marginTop: 10 }} onMouseLeave={() => setHover(null)}>
        <svg width="100%" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ display: "block", height: 96 }}>
          <polygon points={area} fill={t.accent} fillOpacity={0.1} />
          <polyline points={line} fill="none" stroke={t.accent} strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" />

          {ANNOTATIONS.map((a) => (
            <g key={a.label}>
              <line
                x1={x(a.at)}
                y1={4}
                x2={x(a.at)}
                y2={h - 2}
                stroke={annoColor(a.kind)}
                strokeWidth="1"
                strokeDasharray="2 2"
                opacity="0.65"
              />
              <circle cx={x(a.at)} cy={y(SERIES[a.at])} r="2.6" fill={annoColor(a.kind)} stroke={t.bg} strokeWidth="1.2" />
            </g>
          ))}

          {hover !== null && (
            <>
              <line x1={x(hover)} y1={0} x2={x(hover)} y2={h} stroke={t.line} strokeWidth="1" />
              <circle cx={x(hover)} cy={y(SERIES[hover])} r="3" fill={t.accent} stroke={t.bg} strokeWidth="1.4" />
            </>
          )}

          {SERIES.map((_, i) => (
            <rect
              key={i}
              x={x(i) - w / SERIES.length / 2}
              y={0}
              width={w / SERIES.length}
              height={h}
              fill="transparent"
              onMouseEnter={() => setHover(i)}
            />
          ))}
        </svg>

        {hover !== null && (
          <div
            style={{
              position: "absolute",
              top: -2,
              left: `${(hover / (SERIES.length - 1)) * 100}%`,
              transform: "translate(-50%, -100%)",
              background: t.ink,
              color: t.bg,
              fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
              fontSize: 9,
              padding: "2px 5px",
              borderRadius: 4,
              whiteSpace: "nowrap",
              pointerEvents: "none",
            }}
          >
            W{hover + 1} · {SERIES[hover]}k
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 8.5, color: t.muted }}>
          <span>W1</span>
          <span>W8</span>
          <span>W16</span>
          <span>W24</span>
        </div>
      </div>

      <div style={{ marginTop: 12, paddingTop: 10, borderTop: `1px solid ${t.line}`, display: "grid", gap: 5 }}>
        {ANNOTATIONS.map((a) => (
          <div key={a.label} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 10 }}>
            <span style={{ width: 6, height: 6, borderRadius: 999, background: annoColor(a.kind) }} />
            <span style={{ color: t.ink2 }}>{a.label}</span>
            <span style={{ marginLeft: "auto", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 8.5, color: t.muted }}>
              week {a.at + 1}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
