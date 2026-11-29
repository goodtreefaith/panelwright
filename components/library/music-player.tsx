"use client";

// Music Player — single file, no dependencies besides React 18+.
// Copy this file into your app as components/music-player.tsx and render <MusicPlayer />.

import { useEffect, useRef, useState, type PointerEvent } from "react";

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

const TRACKS = [
  { title: "Midnight Static", artist: "Lumen Grove", secs: 214 },
  { title: "Paper Lanterns", artist: "Mina Okafor", secs: 187 },
  { title: "Glass Harbor", artist: "The Quiet Engine", secs: 243 },
];

function wave(seed: number) {
  const out: number[] = [];
  for (let i = 0; i < 46; i++) {
    const a = Math.abs(Math.sin(i * 0.62 + seed));
    const b = Math.abs(Math.sin(i * 0.19 + seed * 1.6));
    out.push(0.18 + a * 0.52 + b * 0.3);
  }
  return out;
}

const WAVES = [wave(1.1), wave(2.6), wave(3.4)];

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function nextIndex(i: number, shuffle: boolean) {
  if (!shuffle || TRACKS.length < 2) return (i + 1) % TRACKS.length;
  let n = i;
  while (n === i) n = Math.floor(Math.random() * TRACKS.length);
  return n;
}

export default function MusicPlayer({
  theme = "dark",
  accent = { h: 343, s: 0.72, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const on = t.dark ? "#141414" : "#ffffff";
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [pos, setPos] = useState(43);
  const [vol, setVol] = useState(70);
  const [held, setHeld] = useState(70);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [liked, setLiked] = useState<boolean[]>([false, true, false]);
  const waveRef = useRef<HTMLDivElement>(null);
  const volRef = useRef<HTMLDivElement>(null);
  const ended = useRef(false);
  const meta = useRef({ secs: TRACKS[0].secs, repeat: false, shuffle: false, idx: 0 });

  const track = TRACKS[idx];
  const bars = WAVES[idx] ?? WAVES[0];
  meta.current = { secs: track.secs, repeat, shuffle, idx };

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      const m = meta.current;
      setPos((p) => {
        if (p + 1 < m.secs) return p + 1;
        if (!m.repeat) ended.current = true;
        return 0;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [playing]);

  useEffect(() => {
    if (!ended.current) return;
    ended.current = false;
    setIdx((i) => nextIndex(i, meta.current.shuffle));
  }, [pos]);

  const seek = (clientX: number) => {
    const r = waveRef.current?.getBoundingClientRect();
    if (!r) return;
    const f = clamp((clientX - r.left) / (r.width || 1), 0, 1);
    setPos(Math.round(f * track.secs));
  };
  const setVolume = (clientX: number) => {
    const r = volRef.current?.getBoundingClientRect();
    if (!r) return;
    const f = clamp((clientX - r.left) / (r.width || 1), 0, 1);
    const v = Math.round(f * 100);
    setVol(v);
    if (v > 0) setHeld(v);
  };
  const drag = (e: PointerEvent<HTMLDivElement>, fn: (x: number) => void) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    fn(e.clientX);
  };
  const down = (e: PointerEvent<HTMLDivElement>, fn: (x: number) => void) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    fn(e.clientX);
  };

  const frac = pos / (track.secs || 1);
  const left = Math.max(0, track.secs - pos);
  const icon = { width: 16, height: 16, fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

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
        position: "relative",
        overflow: "hidden",
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
      }}
    >
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 92, background: `radial-gradient(80% 100% at 50% 120%, ${t.accent}2e, transparent 70%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", gap: 12, alignItems: "center" }}>
        <div
          aria-hidden
          style={{
            width: 52,
            height: 52,
            borderRadius: 14,
            flexShrink: 0,
            background: `radial-gradient(circle at 50% 45%, ${t.accent} 0 3px, ${t.accentSoft} 4px 18px, #121212 19px)`,
            boxShadow: t.accentGlow,
            position: "relative",
          }}
        >
          <svg width="52" height="52" viewBox="0 0 52 52">
            <circle cx="26" cy="26" r="16" fill="none" stroke={t.accent} strokeOpacity="0.55" />
            <circle cx="26" cy="26" r="10" fill="none" stroke={t.accent} strokeOpacity="0.8" />
            <circle cx="26" cy="26" r="3" fill={t.accent} />
          </svg>
        </div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted, textTransform: "uppercase" }}>
            Now playing · {idx + 1} of {TRACKS.length}
          </div>
          <div style={{ marginTop: 3, fontSize: 15, fontWeight: 620, letterSpacing: "-0.02em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {track.title}
          </div>
          <div style={{ marginTop: 1, fontSize: 11.5, color: t.ink2 }}>{track.artist}</div>
        </div>
        <button
          aria-label={liked[idx] ? "Unlike" : "Like"}
          aria-pressed={liked[idx]}
          onClick={() => setLiked((xs) => xs.map((v, i) => (i === idx ? !v : v)))}
          style={{ border: 0, background: "transparent", color: liked[idx] ? t.accent : t.muted, cursor: "pointer", padding: 4 }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill={liked[idx] ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.7">
            <path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z" />
          </svg>
        </button>
      </div>

      <div
        ref={waveRef}
        role="slider"
        aria-label="Seek"
        aria-valuemin={0}
        aria-valuemax={track.secs}
        aria-valuenow={pos}
        tabIndex={0}
        onPointerDown={(e) => down(e, seek)}
        onPointerMove={(e) => drag(e, seek)}
        onKeyDown={(e) => {
          const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
          if (!dir) return;
          e.preventDefault();
          setPos((p) => clamp(p + dir * (e.shiftKey ? 10 : 5), 0, track.secs));
        }}
        style={{ position: "relative", marginTop: 16, height: 36, display: "flex", alignItems: "center", gap: 2, cursor: "pointer", touchAction: "none", outline: "none" }}
      >
        {bars.map((h, i) => {
          const played = (i + 0.5) / bars.length <= frac;
          return (
            <span
              key={i}
              style={{
                flex: 1,
                height: 6 + h * 28,
                borderRadius: 2,
                background: played ? t.accent : t.ink,
                opacity: played ? 1 : 0.22,
                boxShadow: played && i === Math.floor(frac * bars.length) ? t.accentGlow : "none",
              }}
            />
          );
        })}
      </div>
      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", marginTop: 4, fontFamily: MONO, fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
        <span>{mmss(pos)}</span>
        <span>-{mmss(left)}</span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 10, padding: "0 8px" }}>
        <button aria-label="Shuffle" aria-pressed={shuffle} onClick={() => setShuffle((v) => !v)} style={{ border: 0, background: "transparent", color: shuffle ? t.accent : t.muted, cursor: "pointer", padding: 6 }}>
          <svg {...icon} viewBox="0 0 24 24">
            <path d="M4 7h3.5l3.2 4M20 7h-3.2l-1.6 2" />
            <path d="M4 17h3.5l8.5-10H20" />
            <path d="m16 5 4 2-4 2M16 15l4 2-4 2" />
          </svg>
        </button>
        <button
          aria-label="Previous"
          onClick={() => {
            setIdx((i) => (i - 1 + TRACKS.length) % TRACKS.length);
            setPos(0);
          }}
          style={{ border: 0, background: "transparent", color: t.ink, cursor: "pointer", padding: 6 }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M6 6h2v12H6zM18 6v12L9 12z" />
          </svg>
        </button>
        <button
          aria-label={playing ? "Pause" : "Play"}
          aria-pressed={playing}
          onClick={() => setPlaying((v) => !v)}
          style={{
            width: 48,
            height: 48,
            borderRadius: 999,
            border: 0,
            background: t.accent,
            color: on,
            cursor: "pointer",
            display: "grid",
            placeItems: "center",
            boxShadow: t.accentGlow,
          }}
        >
          {playing ? (
            <svg width="16" height="16" viewBox="0 0 16 16" fill={on}>
              <path d="M4 2.5h2.6v11H4zM9.4 2.5H12v11H9.4z" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 16 16" fill={on}>
              <path d="M5 2.8v10.4a.4.4 0 0 0 .62.34l8-5.2a.4.4 0 0 0 0-.68l-8-5.2A.4.4 0 0 0 5 2.8z" />
            </svg>
          )}
        </button>
        <button
          aria-label="Next"
          onClick={() => {
            setIdx((i) => nextIndex(i, shuffle));
            setPos(0);
          }}
          style={{ border: 0, background: "transparent", color: t.ink, cursor: "pointer", padding: 6 }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M16 6h2v12h-2zM6 6l9 6-9 6z" />
          </svg>
        </button>
        <button aria-label="Repeat" aria-pressed={repeat} onClick={() => setRepeat((v) => !v)} style={{ border: 0, background: "transparent", color: repeat ? t.accent : t.muted, cursor: "pointer", padding: 6 }}>
          <svg {...icon} viewBox="0 0 24 24">
            <path d="M17 5h3v4" />
            <path d="M20 9a8 8 0 0 0-14.5-3M7 19H4v-4" />
            <path d="M4 15a8 8 0 0 0 14.5 3" />
          </svg>
        </button>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8, marginTop: 12 }}>
        <button
          aria-label={vol === 0 ? "Unmute" : "Mute"}
          onClick={() => {
            if (vol === 0) setVol(held || 70);
            else {
              setHeld(vol);
              setVol(0);
            }
          }}
          style={{ border: 0, background: "transparent", color: t.ink2, cursor: "pointer", padding: 0, display: "grid" }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 10v4h3l4 3V7L7 10H4z" />
            {vol === 0 ? <path d="m16 10 5 4M21 10l-5 4" /> : <path d="M16 9a4 4 0 0 1 0 6M18.5 7a7 7 0 0 1 0 10" />}
          </svg>
        </button>
        <div
          ref={volRef}
          role="slider"
          aria-label="Volume"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={vol}
          tabIndex={0}
          onPointerDown={(e) => down(e, setVolume)}
          onPointerMove={(e) => drag(e, setVolume)}
          onKeyDown={(e) => {
            const dir = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
            if (!dir) return;
            e.preventDefault();
            setVol((v) => {
              const n = clamp(v + dir * (e.shiftKey ? 10 : 2), 0, 100);
              if (n > 0) setHeld(n);
              return n;
            });
          }}
          style={{ position: "relative", flex: 1, height: 22, display: "flex", alignItems: "center", cursor: "pointer", touchAction: "none", outline: "none" }}
        >
          <div style={{ position: "absolute", left: 0, right: 0, height: 4, borderRadius: 999, background: t.raised }} />
          <div style={{ position: "absolute", left: 0, width: `${vol}%`, height: 4, borderRadius: 999, background: t.accent, boxShadow: t.accentGlow }} />
          <div style={{ position: "absolute", left: `calc(${vol}% - 7px)`, width: 14, height: 14, borderRadius: 999, background: "#fff", boxShadow: "0 1px 4px rgba(0,0,0,.45)" }} />
        </div>
        <span style={{ width: 22, textAlign: "right", fontFamily: MONO, fontSize: 11, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{vol}</span>
      </div>
    </div>
  );
}
