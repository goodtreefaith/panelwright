"use client";

// Range Slider — single file, no dependencies besides React 18+.
// Copy this file into your app as components/range-slider.tsx and render <RangeSlider />.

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
const MIN = 0;
const MAX = 500;
const STEP = 10;

// Listings per $25 bucket from $0 → $500
const HIST: number[] = [4, 9, 16, 28, 41, 52, 47, 38, 31, 24, 19, 14, 11, 8, 6, 5, 3, 2, 2, 1];

export default function RangeSlider({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [lo, setLo] = useState(80);
  const [hi, setHi] = useState(320);
  const trackRef = useRef<HTMLDivElement>(null);
  const active = useRef<"lo" | "hi" | null>(null);

  const span = MAX - MIN || 1;
  const pct = (v: number) => ((v - MIN) / span) * 100;
  const maxH = Math.max(...HIST, 1);
  const bucket = span / HIST.length;
  const inRange = HIST.reduce((a, v, i) => {
    const mid = MIN + (i + 0.5) * bucket;
    return mid >= lo && mid <= hi ? a + v : a;
  }, 0);
  const total = HIST.reduce((a, v) => a + v, 0);

  const valueAt = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return MIN;
    const r = el.getBoundingClientRect();
    const f = Math.max(0, Math.min(1, (clientX - r.left) / (r.width || 1)));
    return Math.round((MIN + f * span) / STEP) * STEP;
  };
  const move = (clientX: number) => {
    const v = valueAt(clientX);
    if (active.current === "lo") setLo(Math.min(v, hi - STEP));
    else if (active.current === "hi") setHi(Math.max(v, lo + STEP));
  };

  const handle = (v: number, which: "lo" | "hi") => (
    <div
      role="slider"
      tabIndex={0}
      aria-label={which === "lo" ? "Minimum price" : "Maximum price"}
      aria-valuemin={MIN}
      aria-valuemax={MAX}
      aria-valuenow={v}
      onKeyDown={(e) => {
        const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? STEP : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -STEP : 0;
        if (!d) return;
        if (which === "lo") setLo((x) => Math.max(MIN, Math.min(hi - STEP, x + d)));
        else setHi((x) => Math.min(MAX, Math.max(lo + STEP, x + d)));
      }}
      onPointerDown={(e) => {
        active.current = which;
        (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
        e.stopPropagation();
      }}
      onPointerMove={(e) => move(e.clientX)}
      onPointerUp={() => (active.current = null)}
      onPointerCancel={() => (active.current = null)}
      style={{
        position: "absolute",
        left: `calc(${pct(v)}% - 9px)`,
        top: -7,
        width: 18,
        height: 18,
        borderRadius: 999,
        background: t.bg,
        border: `2.5px solid ${t.accent}`,
        boxShadow: "0 1px 4px rgba(0,0,0,.25)",
        cursor: "grab",
        touchAction: "none",
        outline: "none",
        boxSizing: "border-box",
      }}
    />
  );

  return (
    <div
      style={{
        width: 330,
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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Price per night</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
          {inRange} of {total} stays
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 56, marginTop: 14, padding: "0 9px" }}>
        {HIST.map((v, i) => {
          const mid = MIN + (i + 0.5) * bucket;
          const on = mid >= lo && mid <= hi;
          return <div key={i} style={{ flex: 1, height: `${(v / maxH) * 100}%`, minHeight: 2, borderRadius: "2px 2px 0 0", background: on ? t.accent : t.line, opacity: on ? 0.85 : 1, transition: "background 0.1s ease" }} />;
        })}
      </div>

      <div style={{ padding: "0 9px" }}>
        <div
          ref={trackRef}
          onPointerDown={(e) => {
            const v = valueAt(e.clientX);
            active.current = Math.abs(v - lo) <= Math.abs(v - hi) ? "lo" : "hi";
            (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
            move(e.clientX);
          }}
          onPointerMove={(e) => active.current && move(e.clientX)}
          onPointerUp={() => (active.current = null)}
          onPointerCancel={() => (active.current = null)}
          style={{ position: "relative", height: 4, marginTop: 6, borderRadius: 999, background: t.panel, cursor: "pointer", touchAction: "none" }}
        >
          <div style={{ position: "absolute", left: `${pct(lo)}%`, width: `${pct(hi) - pct(lo)}%`, height: 4, background: t.accent, borderRadius: 999 }} />
          {handle(lo, "lo")}
          {handle(hi, "hi")}
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
        {[
          { k: "Min", v: lo },
          { k: "Max", v: hi },
        ].map((f) => (
          <div key={f.k} style={{ flex: 1, background: t.panel, border: `1px solid ${t.line}`, borderRadius: 8, padding: "7px 10px" }}>
            <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>{f.k}</div>
            <div style={{ fontSize: 15, fontWeight: 600, fontVariantNumeric: "tabular-nums", marginTop: 1 }}>
              ${f.v}
              {f.k === "Max" && f.v >= MAX ? "+" : ""}
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 10, fontSize: 10.5, color: t.muted }}>
        Avg. nightly price <span style={{ fontFamily: MONO, color: t.ink2 }}>$164</span> · drag handles or use arrow keys
      </div>
    </div>
  );
}
