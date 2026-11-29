"use client";

// Bezier Editor — single file, no dependencies besides React 18+.
// Copy this file into your app as components/bezier-editor.tsx and render <BezierEditor />.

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

type Curve = [number, number, number, number];
type Preset = { name: string; v: Curve };

const PRESETS: Preset[] = [
  { name: "ease", v: [0.25, 0.1, 0.25, 1] },
  { name: "ease-out", v: [0, 0, 0.58, 1] },
  { name: "snappy", v: [0.7, 0, 0.2, 1] },
  { name: "overshoot", v: [0.34, 1.56, 0.64, 1] },
];

const BOX = 150;
const PAD = 26;
const VIEW = BOX + PAD * 2;
const Y_MIN = -0.5;
const Y_MAX = 1.5;

export default function BezierEditor({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [c, setC] = useState<Curve>([0.34, 1.56, 0.64, 1]);
  const [drag, setDrag] = useState<0 | 1 | null>(null);
  const svg = useRef<SVGSVGElement>(null);

  const sx = (x: number) => PAD + x * BOX;
  const sy = (y: number) => PAD + (1 - (y - Y_MIN) / (Y_MAX - Y_MIN)) * BOX;

  const move = (clientX: number, clientY: number) => {
    const r = svg.current?.getBoundingClientRect();
    if (drag === null || !r) return;
    const px = ((clientX - r.left) / (r.width || 1)) * VIEW;
    const py = ((clientY - r.top) / (r.height || 1)) * VIEW;
    const x = Math.min(1, Math.max(0, (px - PAD) / BOX));
    const y = Math.min(Y_MAX, Math.max(Y_MIN, Y_MAX - ((py - PAD) / BOX) * (Y_MAX - Y_MIN)));
    const rx = Math.round(x * 100) / 100;
    const ry = Math.round(y * 100) / 100;
    setC((p) => (drag === 0 ? [rx, ry, p[2], p[3]] : [p[0], p[1], rx, ry]));
  };

  const css = `cubic-bezier(${c.join(", ")})`;
  const d = `M ${sx(0)} ${sy(0)} C ${sx(c[0])} ${sy(c[1])}, ${sx(c[2])} ${sy(c[3])}, ${sx(1)} ${sy(1)}`;
  const handle = (i: 0 | 1, x: number, y: number) => (
    <g
      onPointerDown={(e: PointerEvent<SVGGElement>) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        setDrag(i);
      }}
      onPointerMove={(e: PointerEvent<SVGGElement>) => move(e.clientX, e.clientY)}
      onPointerUp={() => setDrag(null)}
      onPointerCancel={() => setDrag(null)}
      style={{ cursor: "grab", touchAction: "none" }}
    >
      <circle cx={sx(x)} cy={sy(y)} r="14" fill="transparent" />
      <circle cx={sx(x)} cy={sy(y)} r={drag === i ? 7 : 5.5} fill={t.bg} stroke={i === 0 ? t.accent : t.warn} strokeWidth="2.4" />
    </g>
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
      <style>{`@keyframes bz-run { from { left: 0; } to { left: calc(100% - 14px); } }`}</style>
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>Easing curve</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          drag the handles
        </span>
      </div>

      <div style={{ display: "flex", gap: 12, marginTop: 10, alignItems: "center" }}>
        <svg ref={svg} width={VIEW} height={VIEW} viewBox={`0 0 ${VIEW} ${VIEW}`} style={{ flexShrink: 0, background: t.panel, borderRadius: 10 }}>
          <rect x={sx(0)} y={sy(1)} width={BOX / 1} height={sy(0) - sy(1)} fill={t.bg} stroke={t.line} strokeWidth="1" />
          {[0.25, 0.5, 0.75].map((g) => (
            <g key={g}>
              <line x1={sx(g)} x2={sx(g)} y1={sy(0)} y2={sy(1)} stroke={t.line} strokeWidth="0.7" strokeDasharray="2 3" />
              <line x1={sx(0)} x2={sx(1)} y1={sy(g)} y2={sy(g)} stroke={t.line} strokeWidth="0.7" strokeDasharray="2 3" />
            </g>
          ))}
          <line x1={sx(0)} y1={sy(0)} x2={sx(1)} y2={sy(1)} stroke={t.line} strokeWidth="1" />
          <line x1={sx(0)} y1={sy(0)} x2={sx(c[0])} y2={sy(c[1])} stroke={t.accent} strokeWidth="1.4" />
          <line x1={sx(1)} y1={sy(1)} x2={sx(c[2])} y2={sy(c[3])} stroke={t.warn} strokeWidth="1.4" />
          <path d={d} fill="none" stroke={t.ink} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx={sx(0)} cy={sy(0)} r="3.5" fill={t.ink} />
          <circle cx={sx(1)} cy={sy(1)} r="3.5" fill={t.ink} />
          {handle(0, c[0], c[1])}
          {handle(1, c[2], c[3])}
        </svg>

        <div style={{ flex: 1, minWidth: 0, display: "grid", gap: 6 }}>
          {PRESETS.map((p) => {
            const on = p.v.join() === c.join();
            return (
              <button
                key={p.name}
                aria-label={`Preset ${p.name}`}
                aria-pressed={on}
                onClick={() => setC(p.v)}
                style={{
                  height: 24,
                  padding: "0 8px",
                  borderRadius: 6,
                  border: `1px solid ${on ? t.accent : t.line}`,
                  background: on ? `${t.accent}14` : "transparent",
                  color: on ? t.ink : t.ink2,
                  fontSize: 11,
                  textAlign: "left",
                  cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                {p.name}
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ marginTop: 12, position: "relative", height: 20, borderRadius: 999, background: t.panel, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 3, right: 3, top: 3, bottom: 3 }}>
          <div
            key={css}
            style={{ width: 14, height: 14, borderRadius: 999, background: t.accent, animation: `bz-run 1.4s ${css} infinite alternate`, position: "absolute", left: 0, top: 0, marginLeft: 0 }}
          />
        </div>
      </div>

      <div style={{ marginTop: 10, padding: "8px 10px", borderRadius: 8, background: t.panel, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 10.5, color: t.ink2, fontVariantNumeric: "tabular-nums", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        transition-timing-function: {css};
      </div>
    </div>
  );
}
