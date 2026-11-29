"use client";

// Liquid Gauge — single file, no dependencies besides React 18+.
// Copy this file into your app as components/liquid-gauge.tsx and render <LiquidGauge />.

import { useEffect, useState } from "react";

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

export default function LiquidGauge({
  theme = "light",
  value = 68,
  label = "Memory",
}: {
  theme?: "light" | "dark";
  value?: number;
  label?: string;
}) {
  const t = THEME[theme];
  const [level, setLevel] = useState(0);

  useEffect(() => {
    const id = setTimeout(() => setLevel(value), 80);
    return () => clearTimeout(id);
  }, [value]);

  const w = 96;
  const h = 150;
  const fillTop = h - (level / 100) * h;
  const color = level > 90 ? t.bad : level > 75 ? t.warn : t.accent;

  return (
    <div
      style={{
        width: 300,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 18,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
        display: "flex",
        gap: 18,
        alignItems: "center",
      }}
    >
      <svg width={w} height={h} style={{ flexShrink: 0 }}>
        <defs>
          <clipPath id="lg-clip">
            <rect x="0" y="0" width={w} height={h} rx="12" />
          </clipPath>
          <linearGradient id="lg-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.55" />
            <stop offset="100%" stopColor={color} stopOpacity="0.95" />
          </linearGradient>
        </defs>

        <rect x="0.5" y="0.5" width={w - 1} height={h - 1} rx="12" fill={t.panel} stroke={t.line} />

        <g clipPath="url(#lg-clip)">
          <rect
            x="0"
            y={fillTop}
            width={w}
            height={h - fillTop}
            fill="url(#lg-grad)"
            style={{ transition: "y 0.9s cubic-bezier(.2,.9,.2,1), height 0.9s cubic-bezier(.2,.9,.2,1)" }}
          />
          {/* wave crest */}
          <g style={{ transform: `translateY(${fillTop}px)`, transition: "transform 0.9s cubic-bezier(.2,.9,.2,1)" }}>
            <path
              d={`M 0 0 Q ${w * 0.25} -6 ${w * 0.5} 0 T ${w} 0 L ${w} 10 L 0 10 Z`}
              fill={color}
              opacity="0.85"
            >
              <animate
                attributeName="d"
                dur="3.6s"
                repeatCount="indefinite"
                values={`M 0 0 Q ${w * 0.25} -6 ${w * 0.5} 0 T ${w} 0 L ${w} 10 L 0 10 Z;
                         M 0 0 Q ${w * 0.25} 6 ${w * 0.5} 0 T ${w} 0 L ${w} 10 L 0 10 Z;
                         M 0 0 Q ${w * 0.25} -6 ${w * 0.5} 0 T ${w} 0 L ${w} 10 L 0 10 Z`}
              />
            </path>
          </g>
        </g>

        {/* ticks */}
        {[0, 25, 50, 75, 100].map((p) => {
          const y = h - (p / 100) * h;
          return (
            <g key={p}>
              <line x1={w + 2} y1={y} x2={w + 8} y2={y} stroke={t.line} strokeWidth="1" />
            </g>
          );
        })}

        <rect x="0.5" y="0.5" width={w - 1} height={h - 1} rx="12" fill="none" stroke={t.line} />
      </svg>

      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.12em", color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          {label}
        </div>
        <div style={{ fontSize: 34, fontWeight: 600, letterSpacing: "-0.04em", marginTop: 2, fontVariantNumeric: "tabular-nums", color }}>
          {level}
          <span style={{ fontSize: 15, color: t.muted, fontWeight: 400 }}>%</span>
        </div>
        <div style={{ fontSize: 11, color: t.muted, marginTop: 2 }}>
          {level > 90 ? "Critical — free up capacity" : level > 75 ? "Elevated usage" : "Within normal range"}
        </div>
        <div style={{ marginTop: 12, display: "grid", gap: 4, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 9.5, color: t.muted }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>6.8 GB</span>
            <span>10 GB</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>peak 94%</span>
            <span>avg 61%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
