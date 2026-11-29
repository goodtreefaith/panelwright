"use client";

// Joystick — single file, no dependencies besides React 18+.
// Copy this file into your app as components/joystick.tsx and render <Joystick />.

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

const BASE = 168;
const R = BASE / 2;
const STICK = 52;
const MAX_R = R - STICK / 2 - 6;
const DEADZONE = 0.14;

export default function Joystick({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [v, setV] = useState<{ x: number; y: number }>({ x: 0.38, y: -0.46 });
  const [active, setActive] = useState(false);
  const base = useRef<HTMLDivElement>(null);

  const update = (cx: number, cy: number) => {
    const r = base.current?.getBoundingClientRect();
    if (!r) return;
    let dx = cx - (r.left + r.width / 2);
    let dy = cy - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy);
    if (d > MAX_R) {
      dx = (dx / d) * MAX_R;
      dy = (dy / d) * MAX_R;
    }
    setV({ x: dx / MAX_R, y: dy / MAX_R });
  };
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setActive(true);
    update(e.clientX, e.clientY);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (active) update(e.clientX, e.clientY);
  };
  const release = () => {
    setActive(false);
    setV({ x: 0, y: 0 });
  };

  const mag = Math.hypot(v.x, v.y);
  const inDead = mag < DEADZONE;
  const out = (n: number) => (inDead ? 0 : n);
  const angle = inDead ? 0 : ((Math.atan2(-v.y, v.x) * 180) / Math.PI + 360) % 360;
  const fmt = (n: number) => `${n >= 0 ? "+" : "−"}${Math.abs(n).toFixed(2)}`;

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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Drone gimbal</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: inDead ? t.muted : t.ok, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          <span style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: "currentColor", marginRight: 5, verticalAlign: 1 }} />
          {inDead ? "idle" : "live"}
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 12 }}>
        <div
          ref={base}
          role="slider"
          tabIndex={0}
          aria-label="Joystick"
          aria-valuemin={-100}
          aria-valuemax={100}
          aria-valuenow={Math.round(out(v.x) * 100)}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={release}
          onPointerCancel={release}
          style={{
            position: "relative",
            width: BASE,
            height: BASE,
            flexShrink: 0,
            borderRadius: 999,
            background: t.panel,
            border: `1px solid ${t.line}`,
            boxShadow: "inset 0 2px 8px rgba(0,0,0,.08)",
            touchAction: "none",
            cursor: "grab",
            outline: "none",
          }}
        >
          <svg width={BASE} height={BASE} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <circle cx={R} cy={R} r={MAX_R} fill="none" stroke={t.line} strokeWidth="1" strokeDasharray="2 3" />
            <circle cx={R} cy={R} r={MAX_R * DEADZONE} fill={t.bg} stroke={t.muted} strokeWidth="1" strokeDasharray="2 2" opacity="0.8" />
            <line x1={R} x2={R} y1="8" y2={BASE - 8} stroke={t.line} strokeWidth="0.8" />
            <line x1="8" x2={BASE - 8} y1={R} y2={R} stroke={t.line} strokeWidth="0.8" />
            {[["N", R, 14], ["S", R, BASE - 8], ["W", 10, R + 3], ["E", BASE - 10, R + 3]].map(([l, x, y]) => (
              <text key={String(l)} x={Number(x)} y={Number(y)} textAnchor="middle" fontSize="8" fill={t.muted} fontFamily='ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace'>
                {l}
              </text>
            ))}
            {!inDead && <line x1={R} y1={R} x2={R + v.x * MAX_R} y2={R + v.y * MAX_R} stroke={t.accent} strokeWidth="2" opacity="0.5" />}
          </svg>
          <div
            style={{
              position: "absolute",
              left: R - STICK / 2 + v.x * MAX_R,
              top: R - STICK / 2 + v.y * MAX_R,
              width: STICK,
              height: STICK,
              borderRadius: 999,
              background: t.accent,
              border: `2px solid ${t.bg}`,
              boxShadow: active ? "0 8px 18px rgba(0,0,0,.3)" : "0 3px 8px rgba(0,0,0,.22)",
              transition: active ? "box-shadow 0.1s ease" : "left 0.18s cubic-bezier(.3,1.5,.5,1), top 0.18s cubic-bezier(.3,1.5,.5,1), box-shadow 0.15s ease",
              pointerEvents: "none",
            }}
          />
        </div>

        <div style={{ display: "grid", gap: 10, flex: 1, minWidth: 0 }}>
          {[
            { k: "X", val: fmt(out(v.x)) },
            { k: "Y", val: fmt(out(-v.y)) },
          ].map((r) => (
            <div key={r.k}>
              <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', color: t.muted }}>
                {r.k === "X" ? "Pan" : "Tilt"} · {r.k}
              </div>
              <div style={{ fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 20, fontWeight: 600, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums" }}>
                {r.val}
              </div>
            </div>
          ))}
          <div style={{ fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums", lineHeight: 1.6 }}>
            <div>θ {angle.toFixed(0)}°</div>
            <div>mag {(inDead ? 0 : Math.min(mag, 1)).toFixed(2)}</div>
            <div>deadzone {Math.round(DEADZONE * 100)}%</div>
          </div>
        </div>
      </div>
    </div>
  );
}
