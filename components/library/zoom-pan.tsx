"use client";

// Zoom Pan — single file, no dependencies besides React 18+.
// Copy this file into your app as components/zoom-pan.tsx and render <ZoomPan />.

import { useRef, useState } from "react";
import type { PointerEvent } from "react";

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

const MIN = 0.5;
const MAX = 4;
const STEPS: number[] = [0.5, 0.75, 1, 1.5, 2, 3, 4];
const VW = 310;
const VH = 200;

export default function ZoomPan({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [zoom, setZoom] = useState(1.5);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: -30, y: -10 });
  const drag = useRef<{ sx: number; sy: number; ox: number; oy: number } | null>(null);
  const [grabbing, setGrabbing] = useState(false);

  const step = (dir: 1 | -1) => {
    const next = dir === 1 ? STEPS.find((s) => s > zoom + 0.001) : [...STEPS].reverse().find((s) => s < zoom - 0.001);
    if (next) setZoom(Math.min(MAX, Math.max(MIN, next)));
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { sx: e.clientX, sy: e.clientY, ox: pan.x, oy: pan.y };
    setGrabbing(true);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    setPan({ x: d.ox + e.clientX - d.sx, y: d.oy + e.clientY - d.sy });
  };
  const onUp = () => {
    drag.current = null;
    setGrabbing(false);
  };

  const iconBtn = (disabled: boolean) => ({
    width: 28,
    height: 28,
    borderRadius: 8,
    border: `1px solid ${t.line}`,
    background: t.bg,
    color: disabled ? t.line : t.ink2,
    display: "grid",
    placeItems: "center",
    cursor: disabled ? "default" : "pointer",
    padding: 0,
  });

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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Floor plan</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          drag to pan
        </span>
      </div>

      <div
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        style={{
          position: "relative",
          marginTop: 12,
          width: VW,
          height: VH,
          borderRadius: 10,
          overflow: "hidden",
          background: t.panel,
          border: `1px solid ${t.line}`,
          boxSizing: "border-box",
          cursor: grabbing ? "grabbing" : "grab",
          touchAction: "none",
          userSelect: "none",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 280,
            height: 180,
            transformOrigin: "0 0",
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transition: grabbing ? "none" : "transform 0.18s ease",
          }}
        >
          <svg width="280" height="180" viewBox="0 0 280 180" style={{ display: "block", pointerEvents: "none" }}>
            <defs>
              <pattern id="zp-grid" width="10" height="10" patternUnits="userSpaceOnUse">
                <path d="M10 0 H0 V10" fill="none" stroke={t.line} strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="280" height="180" fill={t.bg} />
            <rect width="280" height="180" fill="url(#zp-grid)" />
            <rect x="12" y="12" width="256" height="156" fill="none" stroke={t.ink2} strokeWidth="2" />
            <path d="M120 12 V92 H268 M120 128 V168 M12 92 H64" fill="none" stroke={t.ink2} strokeWidth="2" />
            <rect x="20" y="20" width="92" height="64" fill={t.accent} opacity="0.12" />
            <rect x="128" y="20" width="132" height="64" fill={t.ok} opacity="0.12" />
            <rect x="20" y="100" width="92" height="60" fill={t.warn} opacity="0.12" />
            <rect x="128" y="100" width="132" height="60" fill={t.accent} opacity="0.12" />
            <g fontFamily='ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' fontSize="7" fill={t.ink2}>
              <text x="26" y="34">OPEN OFFICE</text>
              <text x="134" y="34">ROOM 2.04</text>
              <text x="26" y="114">KITCHEN</text>
              <text x="134" y="114">STUDIO B</text>
            </g>
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={28 + i * 20} y={44} width="14" height="9" rx="1.5" fill={t.accent} opacity="0.55" />
            ))}
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={28 + i * 20} y={62} width="14" height="9" rx="1.5" fill={t.accent} opacity="0.55" />
            ))}
            <circle cx="198" cy="52" r="14" fill="none" stroke={t.ok} strokeWidth="1.2" />
            <circle cx="198" cy="140" r="4" fill={t.bad} />
          </svg>
        </div>

        <div
          style={{
            position: "absolute",
            right: 8,
            bottom: 8,
            padding: "3px 8px",
            borderRadius: 999,
            background: t.bg,
            border: `1px solid ${t.line}`,
            fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
            fontSize: 10,
            color: t.ink2,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {Math.round(zoom * 100)}%
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 12 }}>
        <button aria-label="Zoom out" disabled={zoom <= MIN} onClick={() => step(-1)} style={iconBtn(zoom <= MIN)}>
          <svg width="12" height="12" viewBox="0 0 12 12">
            <path d="M2.5 6 H9.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
        <div style={{ flex: 1, position: "relative", height: 4, borderRadius: 999, background: t.panel }}>
          <div style={{ width: `${((zoom - MIN) / (MAX - MIN)) * 100}%`, height: "100%", borderRadius: 999, background: t.accent, transition: "width 0.18s ease" }} />
        </div>
        <button aria-label="Zoom in" disabled={zoom >= MAX} onClick={() => step(1)} style={iconBtn(zoom >= MAX)}>
          <svg width="12" height="12" viewBox="0 0 12 12">
            <path d="M2.5 6 H9.5 M6 2.5 V9.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
        <button
          aria-label="Reset view"
          onClick={() => {
            setZoom(1);
            setPan({ x: 15, y: 10 });
          }}
          style={{ ...iconBtn(false), width: "auto", padding: "0 10px", fontSize: 11, fontFamily: "inherit" }}
        >
          Fit
        </button>
      </div>
    </div>
  );
}
