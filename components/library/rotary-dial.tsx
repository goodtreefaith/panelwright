"use client";

// Rotary Dial — single file, no dependencies besides React 18+.
// Copy this file into your app as components/rotary-dial.tsx and render <RotaryDial />.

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

const MIN = 0;
const MAX = 10;
const SWEEP = 135; // degrees either side of top
const SIZE = 210;
const C = SIZE / 2;
const R_ARC = 90;
const R_KNOB = 62;
const MODES: string[] = ["Clean", "Warm", "Crunch", "Fuzz"];

const polar = (r: number, deg: number): [number, number] => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [C + Math.cos(a) * r, C + Math.sin(a) * r];
};
const arc = (r: number, a0: number, a1: number): string => {
  const [x0, y0] = polar(r, a0);
  const [x1, y1] = polar(r, a1);
  return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
};

export default function RotaryDial({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [value, setValue] = useState(6);
  const [drag, setDrag] = useState(false);
  const [live, setLive] = useState<number | null>(null); // continuous angle while dragging
  const ref = useRef<HTMLDivElement>(null);

  const toDeg = (v: number) => -SWEEP + ((v - MIN) / (MAX - MIN)) * SWEEP * 2;
  const deg = live ?? toDeg(value);
  const modeIdx = Math.min(MODES.length - 1, Math.floor((value / (MAX + 0.001)) * MODES.length));

  const fromPointer = (cx: number, cy: number) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const dx = cx - (r.left + r.width / 2);
    const dy = cy - (r.top + r.height / 2);
    const a = (Math.atan2(dx, -dy) * 180) / Math.PI; // 0 = up
    if (Math.abs(a) > SWEEP) return; // dead gap at the bottom
    const v = MIN + ((a + SWEEP) / (SWEEP * 2)) * (MAX - MIN);
    setLive(a);
    setValue(Math.round(Math.min(MAX, Math.max(MIN, v))));
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowUp") setValue((v) => Math.min(MAX, v + 1));
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") setValue((v) => Math.max(MIN, v - 1));
  };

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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Amp drive</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          detent · 11 steps
        </span>
      </div>

      <div style={{ display: "grid", placeItems: "center", marginTop: 6 }}>
        <div
          ref={ref}
          role="slider"
          tabIndex={0}
          aria-label="Drive"
          aria-valuemin={MIN}
          aria-valuemax={MAX}
          aria-valuenow={value}
          onKeyDown={onKey}
          onPointerDown={(e: PointerEvent<HTMLDivElement>) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setDrag(true);
            fromPointer(e.clientX, e.clientY);
          }}
          onPointerMove={(e: PointerEvent<HTMLDivElement>) => {
            if (drag) fromPointer(e.clientX, e.clientY);
          }}
          onPointerUp={() => {
            setDrag(false);
            setLive(null);
          }}
          onPointerCancel={() => {
            setDrag(false);
            setLive(null);
          }}
          style={{ position: "relative", width: SIZE, height: SIZE, touchAction: "none", cursor: drag ? "grabbing" : "grab", outline: "none" }}
        >
          <svg width={SIZE} height={SIZE} style={{ position: "absolute", inset: 0 }}>
            <path d={arc(R_ARC, -SWEEP, SWEEP)} fill="none" stroke={t.panel} strokeWidth="7" strokeLinecap="round" />
            {value > MIN && <path d={arc(R_ARC, -SWEEP, toDeg(value))} fill="none" stroke={t.accent} strokeWidth="7" strokeLinecap="round" />}
            {Array.from({ length: MAX - MIN + 1 }, (_, i) => {
              const d = toDeg(MIN + i);
              const [x0, y0] = polar(R_ARC + 10, d);
              const [x1, y1] = polar(R_ARC + (i === value ? 17 : 14), d);
              const [lx, ly] = polar(R_ARC + 26, d);
              return (
                <g key={i}>
                  <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={i === value ? t.accent : t.line} strokeWidth={i === value ? 2.4 : 1.4} strokeLinecap="round" />
                  {i % 5 === 0 && (
                    <text x={lx} y={ly + 3} textAnchor="middle" fontSize="9" fill={t.muted} fontFamily='ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace'>
                      {i}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          <div
            style={{
              position: "absolute",
              left: C - R_KNOB,
              top: C - R_KNOB,
              width: R_KNOB * 2,
              height: R_KNOB * 2,
              borderRadius: 999,
              background: `radial-gradient(circle at 34% 28%, ${t.bg}, ${t.panel} 70%)`,
              border: `1px solid ${t.line}`,
              boxShadow: drag ? "0 10px 24px rgba(0,0,0,.2), inset 0 -3px 6px rgba(0,0,0,.05)" : "0 5px 14px rgba(0,0,0,.14), inset 0 -3px 6px rgba(0,0,0,.05)",
              transform: `rotate(${deg}deg)`,
              transition: drag ? "box-shadow 0.15s ease" : "transform 0.2s cubic-bezier(.3,1.4,.5,1), box-shadow 0.15s ease",
            }}
          >
            <div style={{ position: "absolute", left: "50%", top: 9, width: 4, height: 18, marginLeft: -2, borderRadius: 999, background: t.accent }} />
            <div style={{ position: "absolute", inset: 18, borderRadius: 999, border: `1px dashed ${t.line}` }} />
          </div>

          <div style={{ position: "absolute", left: C - R_KNOB, top: C - R_KNOB, width: R_KNOB * 2, height: R_KNOB * 2, display: "grid", placeItems: "center", pointerEvents: "none" }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{value}</div>
              <div style={{ marginTop: 3, fontSize: 9, textTransform: "uppercase", letterSpacing: "0.12em", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', color: t.muted }}>
                {MODES[modeIdx]}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
