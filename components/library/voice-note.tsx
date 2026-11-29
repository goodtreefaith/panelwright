"use client";

// Voice Note — single file, no dependencies besides React 18+.
// Copy this file into your app as components/voice-note.tsx and render <VoiceNote />.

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

const WAVE = [5, 9, 14, 8, 16, 22, 12, 18, 26, 14, 9, 20, 28, 16, 11, 22, 18, 8, 15, 24, 19, 10, 7, 16, 12, 21, 9, 14, 7, 11, 18, 8];
const DURATION = 41;
const SPEEDS = [1, 1.5, 2] as const;

const REACTS = [
  { id: "heart", label: "Heart" },
  { id: "laugh", label: "Laugh" },
  { id: "up", label: "Like" },
  { id: "fire", label: "Fire" },
] as const;

export default function VoiceNote({
  theme = "dark",
  accent = { h: 192, s: 0.79, v: 0.94 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const on = t.dark ? "#042028" : "#fff";
  const [playing, setPlaying] = useState(false);
  const [at, setAt] = useState(18);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(1);
  const [script, setScript] = useState(false);
  const [reacts, setReacts] = useState<string[]>([]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setAt((cur) => {
        const next = cur + speed;
        if (next >= DURATION) {
          setPlaying(false);
          return DURATION;
        }
        return next;
      });
    }, 400);
    return () => window.clearInterval(id);
  }, [playing, speed]);

  const ratio = at / DURATION;
  const clock = `0:${String(Math.min(DURATION, Math.round(at))).padStart(2, "0")}`;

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(90% 50% at 50% 120%, ${t.accent}18, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 32, height: 32, borderRadius: "50%", background: t.accent, color: on, display: "grid", placeItems: "center", fontSize: 11, fontWeight: 750, boxShadow: t.accentGlow }}>LP</div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 650 }}>Lina Park</div>
          <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 1, fontSize: 10.5, color: t.muted }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <rect x="9" y="3" width="6" height="11" rx="3" />
              <path d="M6 11a6 6 0 0 0 12 0M12 17v4" />
            </svg>
            Voice message · 0:41
          </div>
        </div>
      </div>

      <div
        style={{
          position: "relative",
          marginTop: 12,
          borderRadius: 12,
          border: `1px solid ${t.line}`,
          background: t.dark ? "rgba(255,255,255,0.03)" : t.sunken,
          padding: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button
            onClick={() => {
              if (at >= DURATION) setAt(0);
              setPlaying((v) => !v);
            }}
            aria-label={playing ? "Pause" : "Play"}
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              border: 0,
              background: t.accent,
              color: on,
              cursor: "pointer",
              display: "grid",
              placeItems: "center",
              flexShrink: 0,
              boxShadow: t.accentGlow,
            }}
          >
            {playing ? (
              <svg width="12" height="12" viewBox="0 0 24 24" fill={on} aria-hidden>
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            ) : (
              <svg width="12" height="12" viewBox="0 0 24 24" fill={on} aria-hidden>
                <path d="M8 5v14l11-7L8 5z" />
              </svg>
            )}
          </button>
          <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 2, height: 32 }}>
            {WAVE.map((h, i) => {
              const played = i / WAVE.length <= ratio;
              return <span key={i} style={{ flex: 1, height: h, borderRadius: 2, background: played ? t.accent : t.lineStrong, boxShadow: played && i === Math.floor(ratio * WAVE.length) ? t.accentGlow : "none" }} />;
            })}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
          <span style={{ fontFamily: MONO, fontSize: 10, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>{clock}</span>
          <span style={{ width: 5, height: 5, borderRadius: "50%", background: t.accent }} />
          <button
            onClick={() => setScript((v) => !v)}
            aria-pressed={script}
            style={{
              marginLeft: "auto",
              borderRadius: 7,
              border: `1px solid ${script ? t.accent : t.line}`,
              background: script ? t.accentSoft : t.raised,
              color: script ? t.accent : t.ink2,
              font: "inherit",
              fontSize: 10.5,
              padding: "4px 8px",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <rect x="4" y="4" width="16" height="16" rx="2" />
              <path d="M8 9h8M8 13h6" />
            </svg>
            Transcript
          </button>
          <button
            onClick={() => setSpeed((s) => SPEEDS[(SPEEDS.indexOf(s) + 1) % SPEEDS.length])}
            style={{
              borderRadius: 7,
              border: `1px solid ${t.line}`,
              background: t.bg,
              color: t.ink,
              font: "inherit",
              fontFamily: MONO,
              fontSize: 11,
              fontWeight: 700,
              padding: "4px 8px",
              cursor: "pointer",
            }}
          >
            {speed}×
          </button>
        </div>
      </div>

      {script && (
        <p style={{ position: "relative", margin: "10px 0 0", fontSize: 12, lineHeight: 1.45, color: t.ink2 }}>
          Pushed the last 200 milliseconds on the podium spring. It lands now instead of overshooting.
        </p>
      )}

      <div style={{ position: "relative", display: "flex", justifyContent: "center", gap: 8, marginTop: 12 }}>
        {REACTS.map((r) => {
          const onR = reacts.includes(r.id);
          const color = r.id === "heart" ? t.bad : r.id === "laugh" || r.id === "fire" ? t.warn : t.accent;
          return (
            <button
              key={r.id}
              onClick={() => setReacts((cur) => (cur.includes(r.id) ? cur.filter((id) => id !== r.id) : [...cur, r.id]))}
              aria-label={r.label}
              aria-pressed={onR}
              style={{
                width: 36,
                height: 32,
                borderRadius: 8,
                border: `1px solid ${onR ? color : t.line}`,
                background: onR ? t.raised : "transparent",
                cursor: "pointer",
                display: "grid",
                placeItems: "center",
              }}
            >
              <ReactIcon id={r.id} color={color} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ReactIcon({ id, color }: { id: string; color: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" aria-hidden>
      {id === "heart" && <path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z" fill={color} stroke="none" />}
      {id === "laugh" && (
        <>
          <circle cx="12" cy="12" r="8" />
          <path d="M8.5 10h.01M15.5 10h.01M8 14c1.4 2 6.6 2 8 0" />
        </>
      )}
      {id === "up" && <path d="M8 11v8H5v-6a2 2 0 0 1 2-2zm0 0 4-6a2 2 0 0 1 2 2v4h4.2a2 2 0 0 1 2 2.3l-1 5A2 2 0 0 1 17.2 20H8" />}
      {id === "fire" && <path d="M12 3s5 4.5 5 9a5 5 0 0 1-10 0c0-2 1.5-3 1.5-5C10 8 12 10 12 10s1.2-3 0-7z" fill={color} stroke="none" />}
    </svg>
  );
}
