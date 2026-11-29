"use client";

// Voice Note — single file, no dependencies besides React 18+.
// Copy this file into your app as components/voice-note.tsx and render <VoiceNote />.

import { useEffect, useState } from "react";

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = "ui-monospace, monospace";
const DURATION = 47;
const BARS: number[] = Array.from({ length: 38 }).map((_, i) => 5 + Math.round(Math.abs(Math.sin(i * 0.62) * 13 + Math.cos(i * 1.7) * 7)));

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export default function VoiceNote({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [playing, setPlaying] = useState(false);
  const [pos, setPos] = useState(0);
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setPos((p) => {
        const n = p + 0.1 * speed;
        if (n >= DURATION) {
          setPlaying(false);
          return 0;
        }
        return n;
      });
    }, 100);
    return () => clearInterval(id);
  }, [playing, speed]);

  const progress = pos / (DURATION || 1);
  const seek = (i: number) => setPos((i / (BARS.length - 1 || 1)) * DURATION);

  return (
    <div
      style={{
        width: 330,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
        <span style={{ width: 22, height: 22, borderRadius: 999, background: "hsl(152 52% 50%)", color: "#fff", display: "grid", placeItems: "center", fontSize: 8.5, fontWeight: 700 }}>KO</span>
        <span style={{ fontSize: 11, color: t.ink2 }}>Ken Okafor</span>
        <span style={{ marginLeft: "auto", fontSize: 9.5, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>9:41 AM</span>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 11,
          background: t.accent,
          borderRadius: "14px 14px 14px 4px",
          padding: "10px 13px 10px 10px",
          color: "#fff",
        }}
      >
        <button
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? "Pause voice note" : "Play voice note"}
          style={{ width: 34, height: 34, borderRadius: 999, border: 0, background: "rgba(255,255,255,.95)", color: t.accent, cursor: "pointer", display: "grid", placeItems: "center", flexShrink: 0, padding: 0 }}
        >
          {playing ? (
            <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><rect x="2" y="1.5" width="2.8" height="9" rx="1" /><rect x="7.200" y="1.5" width="2.8" height="9" rx="1" /></svg>
          ) : (
            <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" style={{ marginLeft: 2 }}><path d="M2.500 1.200l8 4.800-8 4.800z" /></svg>
          )}
        </button>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 2, height: 28 }} role="slider" aria-label="Seek" aria-valuemin={0} aria-valuemax={DURATION} aria-valuenow={Math.round(pos)}>
            {BARS.map((h, i) => {
              const played = i / BARS.length <= progress;
              return (
                <span
                  key={i}
                  onClick={() => seek(i)}
                  style={{ flex: 1, height: h, borderRadius: 2, background: "#fff", opacity: played ? 1 : 0.38, cursor: "pointer", transition: "opacity 0.1s" }}
                />
              );
            })}
          </div>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", marginTop: 9, fontSize: 10.5, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
        <span style={{ color: t.ink }}>{mmss(pos)}</span>
        <span style={{ margin: "0 4px" }}>/</span>
        <span>{mmss(DURATION)}</span>
        <button
          onClick={() => setSpeed((s) => (s === 1 ? 1.5 : s === 1.5 ? 2 : 1))}
          aria-label="Change playback speed"
          style={{ marginLeft: "auto", border: `1px solid ${t.line}`, background: "transparent", color: t.ink2, borderRadius: 5, padding: "1px 7px", fontSize: 10, fontFamily: MONO, cursor: "pointer" }}
        >
          {speed}×
        </button>
      </div>
      <div style={{ fontSize: 10, color: t.muted, marginTop: 8, lineHeight: 1.5 }}>
        <span style={{ fontFamily: MONO, letterSpacing: "0.12em", textTransform: "uppercase" }}>Transcript</span> · “Hey, quick update on the launch checklist — staging looks good and I’ll…”
      </div>
    </div>
  );
}
