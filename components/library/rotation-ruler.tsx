"use client";

// Rotation Ruler — single file, no dependencies besides React 18+.
// Copy this file into your app as components/rotation-ruler.tsx and render <RotationRuler />.

import { useCallback, useRef, useState } from "react";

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

export default function RotationRuler({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [angle, setAngle] = useState(24);
  const dialRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const snap = Math.round(angle / 15) * 15;
  const size = 168;
  const c = size / 2;

  const fromPointer = useCallback((e: React.PointerEvent) => {
    const el = dialRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    if (deg < 0) deg += 360;
    setAngle(Math.round(deg));
  }, []);

  return (
    <div
      style={{
        width: 318,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
        display: "flex",
        gap: 16,
        alignItems: "center",
      }}
    >
      <div
        ref={dialRef}
        onPointerDown={(e) => {
          dragging.current = true;
          (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
          fromPointer(e);
        }}
        onPointerMove={(e) => dragging.current && fromPointer(e)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
        style={{ position: "relative", width: size, height: size, flexShrink: 0, touchAction: "none", cursor: "grab" }}
      >
        <svg width={size} height={size}>
          {Array.from({ length: 72 }, (_, i) => {
            const a = (i / 72) * 360 - 90;
            const major = i % 6 === 0;
            const rad = (a * Math.PI) / 180;
            const r1 = c - 6;
            const r2 = r1 - (major ? 9 : 4);
            return (
              <line
                key={i}
                x1={(c + Math.cos(rad) * r1).toFixed(2)}
                y1={(c + Math.sin(rad) * r1).toFixed(2)}
                x2={(c + Math.cos(rad) * r2).toFixed(2)}
                y2={(c + Math.sin(rad) * r2).toFixed(2)}
                stroke={major ? t.muted : t.line}
                strokeWidth={major ? 1.4 : 1}
              />
            );
          })}

          <circle cx={c} cy={c} r={c - 24} fill={t.panel} stroke={t.line} />
          <circle cx={c} cy={c} r={c - 24} fill="none" stroke={t.line} />

          {/* snap indicator */}
          <g transform={`rotate(${snap} ${c} ${c})`}>
            <line x1={c} y1={c - 24} x2={c} y2={c - 40} stroke={t.accent} strokeWidth="1.2" strokeDasharray="2 2" opacity="0.55" />
          </g>

          {/* needle */}
          <g transform={`rotate(${angle} ${c} ${c})`} style={{ transition: dragging.current ? "none" : "transform 0.2s ease" }}>
            <line x1={c} y1={c} x2={c} y2={c - (c - 30)} stroke={t.accent} strokeWidth="2.4" strokeLinecap="round" />
            <circle cx={c} cy={c - (c - 30)} r="3.4" fill={t.accent} />
          </g>

          <circle cx={c} cy={c} r="10" fill={t.bg} stroke={t.accent} strokeWidth="2" />
          <circle cx={c} cy={c} r="3" fill={t.accent} />
        </svg>
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.12em", color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          Rotation
        </div>
        <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", lineHeight: 1.15 }}>
          {angle}
          <span style={{ fontSize: 15, color: t.muted }}>°</span>
        </div>
        <div style={{ fontSize: 10.5, color: t.muted, marginTop: 2 }}>
          snaps to <span style={{ color: t.ink2 }}>{snap}°</span>
        </div>

        <div style={{ marginTop: 10, display: "flex", gap: 4 }}>
          {[0, 45, 90, 135, 180].map((a) => (
            <button
              key={a}
              onClick={() => setAngle(a)}
              style={{
                flex: 1,
                padding: "3px 0",
                fontSize: 9,
                fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
                borderRadius: 4,
                border: `1px solid ${angle === a ? t.accent : t.line}`,
                background: angle === a ? t.accent : "transparent",
                color: angle === a ? t.bg : t.muted,
                cursor: "pointer",
              }}
            >
              {a}
            </button>
          ))}
        </div>

        <input
          type="range"
          min={0}
          max={359}
          value={angle}
          onChange={(e) => setAngle(Number(e.target.value))}
          aria-label="Rotation angle"
          style={{ width: "100%", marginTop: 10, accentColor: t.accent }}
        />
      </div>
    </div>
  );
}
