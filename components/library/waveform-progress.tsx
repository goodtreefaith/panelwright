"use client";

// Waveform Progress — single file, no dependencies besides React 18+.
// Copy this file into your app as components/waveform-progress.tsx and render <WaveformProgress />.

import { useRef, useState } from "react";

const THEME = {
  light: {
    bg: "#ffffff", panel: "#f7f6f3", ink: "#141312", ink2: "#4a4741",
    muted: "#8a857c", line: "#e4e0d8", accent: "#4b5bd6", ok: "#1f8a5b",
    warn: "#b8791a", bad: "#c0453a",
  },
  dark: {
    bg: "#171716", panel: "#201f1e", ink: "#f4f2ed", ink2: "#c4c0b8",
    muted: "#8a857c", line: "#2e2c29", accent: "#8b95ff", ok: "#4ecf9a",
    warn: "#e0ac54", bad: "#f07d70",
  },
};

const MONO = "ui-monospace, monospace";
const BARS = 64;
const DURATION = 154; // seconds

// Deterministic pseudo-voice envelope so SSR and client match.
const WAVE: number[] = Array.from({ length: BARS }, (_, i) => {
  const env = 0.35 + 0.65 * Math.abs(Math.sin(i * 0.19 + 0.6)) * (0.6 + 0.4 * Math.sin(i * 0.07));
  const jitter = 0.5 + 0.5 * Math.abs(Math.sin(i * 2.31 + 1.7));
  return Math.max(0.12, Math.min(1, env * jitter + 0.1));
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
            background: `linear-gradient(135deg, ${t.accent}, #7a6fd6)`,
            display: "grid",
            placeItems: "center",
            flexShrink: 0,
          }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16">
            <rect x="2" y="6" width="2" height="4" rx="1" fill="#fff" />
            <rect x="6" y="3" width="2" height="10" rx="1" fill="#fff" />
            <rect x="10" y="5" width="2" height="6" rx="1" fill="#fff" />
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
