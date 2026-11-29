"use client";

// Waveform Progress — single file, no dependencies besides React 18+.
// Copy this file into your app as components/waveform-progress.tsx and render <WaveformProgress />.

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
const BARS = 64;
const DURATION = 154; // seconds

// Deterministic pseudo-voice envelope so SSR and client match.
const WAVE: number[] = Array.from({ length: BARS }, (_, i) => {
  const env = 0.35 + 0.65 * Math.abs(Math.sin(i * 0.19 + 0.6)) * (0.6 + 0.4 * Math.sin(i * 0.07));
  const jitter = 0.5 + 0.5 * Math.abs(Math.sin(i * 2.31 + 1.7));
  return Math.round(Math.max(0.12, Math.min(1, env * jitter + 0.1)) * 1000) / 1000;
});

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export default function WaveformProgress({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [pos, setPos] = useState(0.38);
  const [hoverFrac, setHoverFrac] = useState<number | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const frac = (clientX: number) => {
    const el = ref.current;
    if (!el) return 0;
    const r = el.getBoundingClientRect();
    return Math.max(0, Math.min(1, (clientX - r.left) / (r.width || 1)));
  };

  return (
    <div
      style={{
        width: 340,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 9,
            background: t.panel,
            border: `1px solid ${t.line}`,
            boxSizing: "border-box",
            color: t.accent,
            display: "grid",
            placeItems: "center",
            flexShrink: 0,
          }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16">
            <rect x="2" y="6" width="2" height="4" rx="1" fill="currentColor" />
            <rect x="6" y="3" width="2" height="10" rx="1" fill="currentColor" />
            <rect x="10" y="5" width="2" height="6" rx="1" fill="currentColor" />
          </svg>
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 12.5, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            Voice memo · Roadmap review
          </div>
          <div style={{ fontSize: 10.5, color: t.muted }}>Nov 24 · 2:34 · 1.4 MB</div>
        </div>
      </div>

      <div
        ref={ref}
        role="slider"
        aria-label="Seek position"
        aria-valuemin={0}
        aria-valuemax={DURATION}
        aria-valuenow={Math.round(pos * DURATION)}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") setPos((p) => Math.min(1, p + 5 / DURATION));
          if (e.key === "ArrowLeft") setPos((p) => Math.max(0, p - 5 / DURATION));
        }}
        onPointerDown={(e) => {
          dragging.current = true;
          (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
          setPos(frac(e.clientX));
        }}
        onPointerMove={(e) => {
          setHoverFrac(frac(e.clientX));
          if (dragging.current) setPos(frac(e.clientX));
        }}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
        onPointerLeave={() => setHoverFrac(null)}
        style={{ position: "relative", display: "flex", alignItems: "center", gap: 2, height: 56, marginTop: 16, cursor: "pointer", touchAction: "none", outline: "none" }}
      >
        {WAVE.map((v, i) => {
          const f = (i + 0.5) / BARS;
          const played = f <= pos;
          const hovered = hoverFrac !== null && f <= hoverFrac && !played;
          return (
            <div
              key={i}
              style={{
                flex: 1,
                height: `${v * 100}%`,
                borderRadius: 2,
                background: played ? t.accent : hovered ? t.muted : t.line,
                opacity: played ? 1 : hovered ? 0.6 : 1,
                transition: "background 0.1s ease",
              }}
            />
          );
        })}
        <div style={{ position: "absolute", left: `${pos * 100}%`, top: -4, bottom: -4, width: 2, marginLeft: -1, background: t.ink, borderRadius: 1, pointerEvents: "none" }} />
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontFamily: MONO, fontSize: 10.5, fontVariantNumeric: "tabular-nums" }}>
        <span style={{ color: t.accent }}>{mmss(pos * DURATION)}</span>
        <span style={{ color: t.muted }}>{hoverFrac === null ? "" : `seek ${mmss(hoverFrac * DURATION)}`}</span>
        <span style={{ color: t.muted }}>−{mmss(DURATION - pos * DURATION)}</span>
      </div>
    </div>
  );
}
