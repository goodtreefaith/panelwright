"use client";

// Compass Dial — single file, no dependencies besides React 18+.
// Copy this file into your app as components/compass-dial.tsx and render <CompassDial />.

import { useRef, useState } from "react";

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

const POINTS: string[] = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
const FULL: Record<string, string> = { N: "North", NE: "Northeast", E: "East", SE: "Southeast", S: "South", SW: "Southwest", W: "West", NW: "Northwest" };

function nearest(deg: number): string {
  return POINTS[Math.round((((deg % 360) + 360) % 360) / 22.5) % 16];
}

export default function CompassDial({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [heading, setHeading] = useState(62);
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const size = 190;
  const c = size / 2;

  const fromPointer = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    if (deg < 0) deg += 360;
    setHeading(Math.round(deg) % 360);
  };

  const pt = nearest(heading);
  const bearing = (h: number) => `${String(h).padStart(3, "0")}°`;

  return (
    <div
      style={{
        width: 320,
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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Bearing</div>
        <span style={{ marginLeft: "auto", fontSize: 9.5, color: t.muted, fontFamily: MONO }}>drag to steer</span>
      </div>

      <div
        ref={ref}
        role="slider"
        aria-label="Compass heading"
        aria-valuemin={0}
        aria-valuemax={359}
        aria-valuenow={heading}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowUp") setHeading((h) => (h + 1) % 360);
          if (e.key === "ArrowLeft" || e.key === "ArrowDown") setHeading((h) => (h + 359) % 360);
        }}
        onPointerDown={(e) => {
          dragging.current = true;
          (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
          fromPointer(e);
        }}
        onPointerMove={(e) => dragging.current && fromPointer(e)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
        style={{ position: "relative", width: size, height: size, margin: "10px auto 0", touchAction: "none", cursor: "grab", outline: "none" }}
      >
        <svg width={size} height={size}>
          <circle cx={c} cy={c} r={c - 2} fill={t.panel} stroke={t.line} />
          <circle cx={c} cy={c} r={c - 26} fill={t.bg} stroke={t.line} />
          {Array.from({ length: 72 }, (_, i) => {
            const a = ((i * 5 - 90) * Math.PI) / 180;
            const major = i % 18 === 0;
            const mid = i % 6 === 0;
            const r1 = c - 5;
            const r2 = r1 - (major ? 11 : mid ? 7 : 4);
            return (
              <line
                key={i}
                x1={(c + Math.cos(a) * r1).toFixed(2)}
                y1={(c + Math.sin(a) * r1).toFixed(2)}
                x2={(c + Math.cos(a) * r2).toFixed(2)}
                y2={(c + Math.sin(a) * r2).toFixed(2)}
                stroke={major ? t.ink : mid ? t.muted : t.line}
                strokeWidth={major ? 1.6 : 1}
              />
            );
          })}
          {[
            { l: "N", a: 0, col: t.bad },
            { l: "E", a: 90, col: t.ink2 },
            { l: "S", a: 180, col: t.ink2 },
            { l: "W", a: 270, col: t.ink2 },
          ].map((p) => {
            const a = ((p.a - 90) * Math.PI) / 180;
            const r = c - 38;
            return (
              <text key={p.l} x={(c + Math.cos(a) * r).toFixed(2)} y={(c + Math.sin(a) * r + 4).toFixed(2)} textAnchor="middle" fontSize="12" fontWeight="600" fill={p.col} fontFamily={MONO}>
                {p.l}
              </text>
            );
          })}
          <g transform={`rotate(${heading} ${c} ${c})`} style={{ transition: dragging.current ? "none" : "transform 0.15s ease" }}>
            <path d={`M ${c} ${c - 52} L ${c + 7} ${c} L ${c - 7} ${c} Z`} fill={t.accent} />
            <path d={`M ${c} ${c + 52} L ${c + 7} ${c} L ${c - 7} ${c} Z`} fill={t.muted} opacity="0.45" />
          </g>
          <circle cx={c} cy={c} r="5.5" fill={t.bg} stroke={t.accent} strokeWidth="2" />
        </svg>
      </div>

      <div style={{ display: "flex", alignItems: "center", marginTop: 12, background: t.panel, borderRadius: 10, padding: "10px 14px" }}>
        <div>
          <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Heading</div>
          <div style={{ fontSize: 26, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", lineHeight: 1.15 }}>{bearing(heading)}</div>
        </div>
        <div style={{ marginLeft: "auto", textAlign: "right" }}>
          <div style={{ fontSize: 22, fontWeight: 600, fontFamily: MONO, color: t.accent }}>{pt}</div>
          <div style={{ fontSize: 10.5, color: t.muted }}>{FULL[pt.length <= 2 ? pt : pt.slice(-2)] ?? FULL[pt[0]]}</div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 4, marginTop: 10 }}>
        {[0, 90, 180, 270].map((d, i) => (
          <button
            key={d}
            aria-label={`Set heading to ${["north", "east", "south", "west"][i]}`}
            onClick={() => setHeading(d)}
            style={{
              flex: 1,
              padding: "4px 0",
              fontSize: 10,
              fontFamily: MONO,
              borderRadius: 5,
              cursor: "pointer",
              border: `1px solid ${heading === d ? t.accent : t.line}`,
              background: heading === d ? t.accent : "transparent",
              color: heading === d ? t.bg : t.muted,
            }}
          >
            {["N", "E", "S", "W"][i]} {bearing(d)}
          </button>
        ))}
      </div>
    </div>
  );
}
