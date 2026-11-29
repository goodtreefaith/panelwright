"use client";

// Image Compare — single file, no dependencies besides React 18+.
// Copy this file into your app as components/image-compare.tsx and render <ImageCompare />.

import { useRef, useState } from "react";
import type { PointerEvent, KeyboardEvent } from "react";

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

const W = 310;
const H = 190;

// Same scene rendered twice: raw (flat, cold, noisy) vs graded (warm, contrasty).
function Scene({ graded }: { graded: boolean }) {
  const sky = graded ? ["#ffb27a", "#f4d6a8"] : ["#9aa7b4", "#c9d0d6"];
  const sun = graded ? "#fff1c9" : "#e5e8ea";
  const far = graded ? "#7a5a8c" : "#8c9399";
  const mid = graded ? "#3d3a6b" : "#6c7378";
  const near = graded ? "#1d1d3b" : "#4b5156";
  const id = graded ? "g" : "r";
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: "block" }}>
      <defs>
        <linearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset="1" stopColor={sky[1]} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#sky-${id})`} />
      <circle cx="218" cy="92" r={graded ? 30 : 24} fill={sun} opacity={graded ? 0.95 : 0.8} />
      <path d={`M0 118 L48 84 L92 108 L150 66 L210 112 L262 82 L${W} 106 V${H} H0 Z`} fill={far} />
      <path d={`M0 140 L62 112 L120 134 L190 104 L250 136 L${W} 120 V${H} H0 Z`} fill={mid} />
      <path d={`M0 168 L70 150 L140 164 L220 146 L${W} 162 V${H} H0 Z`} fill={near} />
      {[40, 76, 112, 270].map((x, i) => (
        <path key={x} d={`M${x} ${172 - (i % 2) * 6} l-7 18 h14 Z M${x} ${160 - (i % 2) * 6} l-6 16 h12 Z`} fill={graded ? "#0e0e22" : "#3a3f43"} />
      ))}
    </svg>
  );
}

export default function ImageCompare({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [pos, setPos] = useState(52);
  const [dragging, setDragging] = useState(false);
  const frame = useRef<HTMLDivElement>(null);

  const setFromX = (clientX: number) => {
    const r = frame.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / (r.width || 1)) * 100)));
  };
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    setFromX(e.clientX);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging) setFromX(e.clientX);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") setPos((p) => Math.max(0, p - 4));
    if (e.key === "ArrowRight") setPos((p) => Math.min(100, p + 4));
  };

  const tag = (text: string, side: "l" | "r") => (
    <span
      style={{
        position: "absolute",
        top: 8,
        [side === "l" ? "left" : "right"]: 8,
        padding: "2px 7px",
        borderRadius: 999,
        background: "rgba(10,10,14,.55)",
        color: "#ffffff",
        fontSize: 9,
        letterSpacing: "0.12em",
        textTransform: "uppercase",
        fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
        pointerEvents: "none",
      }}
    >
      {text}
    </span>
  );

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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Color grade</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          IMG_4821.RAF
        </span>
      </div>

      <div
        ref={frame}
        role="slider"
        tabIndex={0}
        aria-label="Before and after divider"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pos)}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        onKeyDown={onKey}
        style={{
          position: "relative",
          width: W,
          height: H,
          marginTop: 12,
          borderRadius: 10,
          overflow: "hidden",
          cursor: "ew-resize",
          touchAction: "none",
          userSelect: "none",
          outline: "none",
        }}
      >
        <Scene graded />
        <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <Scene graded={false} />
        </div>
        {tag("Before", "l")}
        {tag("After", "r")}

        <div style={{ position: "absolute", top: 0, bottom: 0, left: `${pos}%`, width: 2, marginLeft: -1, background: "#ffffff", boxShadow: "0 0 0 1px rgba(0,0,0,.12)" }} />
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: `${pos}%`,
            width: 32,
            height: 32,
            marginLeft: -16,
            marginTop: -16,
            borderRadius: 999,
            background: "#ffffff",
            boxShadow: dragging ? "0 4px 14px rgba(0,0,0,.35)" : "0 2px 8px rgba(0,0,0,.28)",
            display: "grid",
            placeItems: "center",
            transform: dragging ? "scale(1.08)" : "scale(1)",
            transition: "transform 0.12s ease",
            color: "#0d1417",
          }}
        >
          <svg width="16" height="12" viewBox="0 0 16 12">
            <path d="M5 2 L1.5 6 L5 10 M11 2 L14.5 6 L11 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
        <span>Raw · 5600K</span>
        <span>{Math.round(pos)}% revealed</span>
        <span>Graded · 4800K</span>
      </div>
    </div>
  );
}
