"use client";

// Waveform Progress — single file, no dependencies besides React 18+.
// Copy this file into your app as components/waveform-progress.tsx and render <WaveformProgress />.

import { useEffect, useState } from "react";

type Accent = { h: number; s: number; v: number };

function kit(theme: "light" | "dark", a: Accent) {
  const A = (l: number, s = a.s * 100) => `hsl(${a.h} ${s}% ${l}%)`;
  const dark = theme === "dark";
  return {
    dark,
    bg: dark ? "#181818" : "#ffffff",
    raised: dark ? "#202020" : "#f6f6f5",
    sunken: dark ? "#141414" : "#fafafa",
    ink: dark ? "#f5f5f4" : "#101010",
    ink2: dark ? "#a3a3a1" : "#4a4a48",
    muted: dark ? "#6f6f6d" : "#8a8a86",
    line: dark ? "rgba(255,255,255,0.075)" : "rgba(0,0,0,0.085)",
    lineStrong: dark ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.16)",
    accent: A(dark ? 66 : 46),
    accentSoft: A(dark ? 22 : 92),
    accentGlow: `0 0 20px ${A(62)}55`,
    ok: dark ? "#3ddc97" : "#12855a",
    warn: dark ? "#f0b354" : "#a86a10",
    bad: dark ? "#f2705f" : "#bf4132",
  };
}

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

const DURATION = 94;
const BARS = 68;
const SPEEDS = [1, 1.5, 2] as const;

function heightAt(i: number) {
  const t = i / (BARS - 1);
  const voice = t < 0.32 ? 0.45 + 0.55 * Math.sin((t / 0.32) * Math.PI) : 0.18 + 0.16 * Math.sin(t * 17);
  const grain = 0.55 + 0.45 * Math.abs(Math.sin(i * 1.7) * 0.65 + Math.sin(i * 0.37));
  return Math.max(0.12, Math.min(1, voice * grain));
}

function clock(sec: number) {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export default function WaveformProgress({
  theme = "dark",
  accent = { h: 18, s: 0.85, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [time, setTime] = useState(26);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(1);
  const played = time / DURATION;
  const inkOn = "#141414";

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setTime((current) => Math.min(DURATION, current + 0.1 * speed));
    }, 100);
    return () => window.clearInterval(id);
  }, [playing, speed]);

  useEffect(() => {
    if (playing && time >= DURATION) setPlaying(false);
  }, [playing, time]);

  const seek = (clientX: number, el: HTMLDivElement) => {
    const rec = el.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (clientX - rec.left) / (rec.width || 1)));
    setTime(p * DURATION);
  };

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(80% 50% at 18% 78%, ${t.accent}24, transparent 60%)`, pointerEvents: "none" }} />
      )}
      {playing && (
        <style>{`@keyframes wf-pulse-${accent.h}{0%,100%{box-shadow:0 0 14px ${t.accent}66}50%{box-shadow:0 0 26px ${t.accent}cc}}`}</style>
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M4 12h2M8 7v10M12 4v16M16 8v8M20 11v2" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Recording from Nov 12</span>
        <button
          type="button"
          onClick={() => setSpeed((s) => SPEEDS[(SPEEDS.indexOf(s) + 1) % SPEEDS.length])}
          style={{
            marginLeft: "auto",
            border: `1px solid ${t.line}`,
            background: t.raised,
            color: t.ink2,
            borderRadius: 8,
            padding: "3px 7px",
            fontFamily: MONO,
            fontSize: 10,
            cursor: "pointer",
          }}
        >
          {speed}×
        </button>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 12, marginTop: 14 }}>
        <button
          type="button"
          aria-label={playing ? "Pause" : "Play"}
          onClick={() => {
            if (time >= DURATION) setTime(0);
            setPlaying((p) => !p);
          }}
          style={{
            width: 42,
            height: 42,
            borderRadius: 99,
            border: 0,
            background: t.accent,
            color: inkOn,
            cursor: "pointer",
            display: "grid",
            placeItems: "center",
            boxShadow: t.accentGlow,
            animation: playing ? `wf-pulse-${accent.h} 1.6s ease-in-out infinite` : undefined,
            flex: "0 0 auto",
          }}
        >
          {playing ? (
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
              <path d="M4 2.5h2.2v9H4zM7.8 2.5H10v9H7.8z" fill={inkOn} />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
              <path d="M4.2 2.4v9.2L11.6 7 4.2 2.4Z" fill={inkOn} />
            </svg>
          )}
        </button>
        <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{clock(time)}</span>
          <span style={{ fontFamily: MONO, fontSize: 12, color: t.muted }}>/ {clock(DURATION)}</span>
        </div>
      </div>

      <div
        style={{ position: "relative", marginTop: 14, height: 54, display: "flex", alignItems: "center", gap: 2, cursor: "pointer", touchAction: "none" }}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); seek(e.clientX, e.currentTarget); }}
        onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) seek(e.clientX, e.currentTarget); }}
        role="slider"
        aria-label="Playback position"
        aria-valuemin={0}
        aria-valuemax={DURATION}
        aria-valuenow={Math.round(time)}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") setTime((v) => Math.min(DURATION, v + 1));
          if (e.key === "ArrowLeft") setTime((v) => Math.max(0, v - 1));
        }}
      >
        {Array.from({ length: BARS }, (_, i) => {
          const h = heightAt(i);
          const on = (i + 0.5) / BARS <= played;
          const near = Math.abs((i + 0.5) / BARS - played) < 0.04;
          return (
            <span
              key={i}
              style={{
                flex: 1,
                height: `${Math.round(h * 100)}%`,
                borderRadius: 2,
                background: on ? t.accent : (t.dark ? "rgba(255,255,255,0.22)" : "rgba(0,0,0,0.18)"),
                opacity: on ? (near ? 1 : 0.72 + h * 0.28) : 0.85,
                boxShadow: on && near ? t.accentGlow : "none",
              }}
            />
          );
        })}
        <span style={{ position: "absolute", left: `${played * 100}%`, top: 0, bottom: 0, width: 2, background: t.ink, transform: "translateX(-1px)", borderRadius: 1 }} />
      </div>

      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", marginTop: 6, fontFamily: MONO, fontSize: 9, letterSpacing: "0.08em", color: t.muted }}>
        <span>0:00</span>
        <span>{playing ? "PLAYING" : time >= DURATION ? "ENDED" : "PAUSED"}</span>
        <span>-{clock(DURATION - time)}</span>
      </div>
    </div>
  );
}
