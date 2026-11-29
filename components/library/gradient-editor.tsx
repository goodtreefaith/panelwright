"use client";

// Gradient Editor — single file, no dependencies besides React 18+.
// Copy this file into your app as components/gradient-editor.tsx and render <GradientEditor />.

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

type Stop = { pos: number; color: string };

export default function GradientEditor({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [stops, setStops] = useState<Stop[]>([
    { pos: 12, color: "#0a6c86" },
    { pos: 86, color: "#f4a46a" },
  ]);
  const [sel, setSel] = useState(0);
  const [angle, setAngle] = useState(135);
  const strip = useRef<HTMLDivElement>(null);
  const dial = useRef<HTMLDivElement>(null);
  const dragStop = useRef<number | null>(null);
  const dragAngle = useRef(false);

  const sorted = [...stops].sort((a, b) => a.pos - b.pos);
  const css = `linear-gradient(${angle}deg, ${sorted.map((s) => `${s.color} ${Math.round(s.pos)}%`).join(", ")})`;
  const stripCss = `linear-gradient(90deg, ${sorted.map((s) => `${s.color} ${Math.round(s.pos)}%`).join(", ")})`;

  const moveStop = (clientX: number) => {
    const i = dragStop.current;
    const r = strip.current?.getBoundingClientRect();
    if (i === null || !r) return;
    const p = Math.min(100, Math.max(0, ((clientX - r.left) / (r.width || 1)) * 100));
    setStops((prev) => prev.map((s, k) => (k === i ? { ...s, pos: p } : s)));
  };
  const moveAngle = (cx: number, cy: number) => {
    const r = dial.current?.getBoundingClientRect();
    if (!r) return;
    const a = (Math.atan2(cx - (r.left + r.width / 2), -(cy - (r.top + r.height / 2))) * 180) / Math.PI;
    setAngle(Math.round((a + 360) % 360));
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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Gradient</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          linear · {stops.length} stops
        </span>
      </div>

      <div style={{ marginTop: 12, height: 78, borderRadius: 10, background: css, border: `1px solid ${t.line}` }} />

      <div style={{ marginTop: 18, position: "relative", height: 36 }}>
        <div
          ref={strip}
          style={{ position: "absolute", left: 8, right: 8, top: 0, height: 18, borderRadius: 6, background: stripCss, border: `1px solid ${t.line}` }}
        >
          {stops.map((s, i) => (
            <div
              key={i}
              role="slider"
              tabIndex={0}
              aria-label={`Stop ${i + 1} position`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(s.pos)}
              onPointerDown={(e: PointerEvent<HTMLDivElement>) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                dragStop.current = i;
                setSel(i);
              }}
              onPointerMove={(e: PointerEvent<HTMLDivElement>) => moveStop(e.clientX)}
              onPointerUp={() => {
                dragStop.current = null;
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowLeft") setStops((p) => p.map((x, k) => (k === i ? { ...x, pos: Math.max(0, x.pos - 2) } : x)));
                if (e.key === "ArrowRight") setStops((p) => p.map((x, k) => (k === i ? { ...x, pos: Math.min(100, x.pos + 2) } : x)));
              }}
              style={{ position: "absolute", left: `${s.pos}%`, top: 12, marginLeft: -8, width: 16, height: 22, touchAction: "none", cursor: "ew-resize", outline: "none", zIndex: sel === i ? 2 : 1 }}
            >
              <svg width="16" height="22" viewBox="0 0 16 22" style={{ overflow: "visible" }}>
                <path d="M8 0 L14 6 V19 A2 2 0 0 1 12 21 H4 A2 2 0 0 1 2 19 V6 Z" fill={t.bg} stroke={sel === i ? t.accent : t.ink2} strokeWidth={sel === i ? 2 : 1.2} />
                <rect x="4" y="9" width="8" height="9" rx="1.5" fill={s.color} />
              </svg>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 6 }}>
        <div style={{ flex: 1, display: "grid", gap: 8 }}>
          <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', color: t.muted }}>
            Stop {sel + 1}
          </div>
          <label style={{ display: "flex", alignItems: "center", gap: 8, height: 30, padding: "0 8px", borderRadius: 8, border: `1px solid ${t.line}`, background: t.panel, cursor: "pointer" }}>
            <input
              type="color"
              aria-label={`Stop ${sel + 1} color`}
              value={stops[sel].color}
              onChange={(e) => setStops((p) => p.map((s, k) => (k === sel ? { ...s, color: e.target.value } : s)))}
              style={{ width: 18, height: 18, padding: 0, border: "none", borderRadius: 4, background: "transparent", cursor: "pointer" }}
            />
            <span style={{ fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 11, textTransform: "uppercase" }}>{stops[sel].color}</span>
            <span style={{ marginLeft: "auto", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 10.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
              {Math.round(stops[sel].pos)}%
            </span>
          </label>
        </div>

        <div style={{ textAlign: "center" }}>
          <div
            ref={dial}
            role="slider"
            tabIndex={0}
            aria-label="Gradient angle"
            aria-valuemin={0}
            aria-valuemax={359}
            aria-valuenow={angle}
            onPointerDown={(e: PointerEvent<HTMLDivElement>) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              dragAngle.current = true;
              moveAngle(e.clientX, e.clientY);
            }}
            onPointerMove={(e: PointerEvent<HTMLDivElement>) => {
              if (dragAngle.current) moveAngle(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              dragAngle.current = false;
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowUp") setAngle((a) => (a + 5) % 360);
              if (e.key === "ArrowLeft" || e.key === "ArrowDown") setAngle((a) => (a + 355) % 360);
            }}
            style={{ position: "relative", width: 52, height: 52, borderRadius: 999, background: t.panel, border: `1px solid ${t.line}`, touchAction: "none", cursor: "grab", outline: "none" }}
          >
            {[0, 90, 180, 270].map((d) => (
              <div key={d} style={{ position: "absolute", left: 25, top: 3, width: 2, height: 3, background: t.muted, transformOrigin: "1px 23px", transform: `rotate(${d}deg)` }} />
            ))}
            <div style={{ position: "absolute", left: 25, top: 8, width: 2, height: 18, borderRadius: 999, background: t.accent, transformOrigin: "1px 18px", transform: `rotate(${angle}deg)` }} />
            <div style={{ position: "absolute", left: 22, top: 22, width: 8, height: 8, borderRadius: 999, background: t.ink }} />
          </div>
          <div style={{ marginTop: 3, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{angle}°</div>
        </div>
      </div>

      <div
        style={{
          marginTop: 12,
          padding: "8px 10px",
          borderRadius: 8,
          background: t.panel,
          fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
          fontSize: 9.5,
          lineHeight: 1.5,
          color: t.ink2,
          wordBreak: "break-all",
        }}
      >
        background: {css};
      </div>
    </div>
  );
}
