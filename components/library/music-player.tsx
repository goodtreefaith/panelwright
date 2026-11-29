"use client";

// Music Player — single file, no dependencies besides React 18+.
// Copy this file into your app as components/music-player.tsx and render <MusicPlayer />.

import { useEffect, useRef, useState } from "react";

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

type Track = { title: string; artist: string; album: string; secs: number; from: string; to: string };

const TRACKS: Track[] = [
  { title: "Night Drive", artist: "Halcyon Bloom", album: "Low Tide Hours", secs: 214, from: "#0a6c86", to: "#b8322a" },
  { title: "Paper Lanterns", artist: "Mina Okafor", album: "Small Fires", secs: 187, from: "#1b7f4c", to: "#3f9aa8" },
  { title: "Glass Harbor", artist: "The Quiet Engine", album: "Signal / Noise", secs: 243, from: "#9a6200", to: "#c2611f" },
];

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function Ico({ d, size = 16 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export default function MusicPlayer({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [pos, setPos] = useState(87);
  const [vol, setVol] = useState(70);
  const barRef = useRef<HTMLDivElement>(null);
  const drag = useRef(false);

  const tr = TRACKS[idx];

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setPos((p) => {
        if (p + 1 >= tr.secs) {
          setIdx((i) => (i + 1) % TRACKS.length);
          return 0;
        }
        return p + 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [playing, tr.secs]);

  const seek = (clientX: number) => {
    const el = barRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setPos(Math.round(Math.max(0, Math.min(1, (clientX - r.left) / (r.width || 1))) * tr.secs));
  };
  const go = (dir: number) => {
    setIdx((i) => (i + dir + TRACKS.length) % TRACKS.length);
    setPos(0);
  };
  const frac = pos / (tr.secs || 1);

  const btn = {
    border: "none",
    background: "transparent",
    color: t.ink,
    cursor: "pointer",
    padding: 8,
    display: "grid",
    placeItems: "center",
    borderRadius: 999,
  } as const;

  return (
    <div
      style={{
        width: 320,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          width: "100%",
          aspectRatio: "16 / 10",
          borderRadius: 10,
          background: `linear-gradient(135deg, ${tr.from}, ${tr.to})`,
          position: "relative",
          overflow: "hidden",
          transition: "background 0.4s ease",
        }}
      >
        <svg width="100%" height="100%" viewBox="0 0 280 175" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0, opacity: 0.35 }}>
          <circle cx="210" cy="40" r="90" fill="none" stroke="#fff" strokeWidth="1" />
          <circle cx="210" cy="40" r="60" fill="none" stroke="#fff" strokeWidth="1" />
          <circle cx="210" cy="40" r="30" fill="none" stroke="#fff" strokeWidth="1" />
          <circle cx="40" cy="170" r="70" fill="none" stroke="#fff" strokeWidth="1" />
        </svg>
        <div style={{ position: "absolute", left: 12, bottom: 10, color: "#fff", fontFamily: MONO, fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", opacity: 0.9 }}>
          {tr.album}
        </div>
        <div style={{ position: "absolute", right: 12, top: 10, color: "#fff", fontFamily: MONO, fontSize: 10, opacity: 0.85 }}>
          {idx + 1}/{TRACKS.length}
        </div>
      </div>

      <div style={{ marginTop: 14 }}>
        <div style={{ fontSize: 15, fontWeight: 600, letterSpacing: "-0.01em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{tr.title}</div>
        <div style={{ fontSize: 11.5, color: t.muted, marginTop: 1 }}>{tr.artist}</div>
      </div>

      <div style={{ marginTop: 14 }}>
        <div
          ref={barRef}
          role="slider"
          aria-label="Track position"
          aria-valuemin={0}
          aria-valuemax={tr.secs}
          aria-valuenow={pos}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") setPos((p) => Math.min(tr.secs, p + 5));
            if (e.key === "ArrowLeft") setPos((p) => Math.max(0, p - 5));
          }}
          onPointerDown={(e) => {
            drag.current = true;
            (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
            seek(e.clientX);
          }}
          onPointerMove={(e) => drag.current && seek(e.clientX)}
          onPointerUp={() => (drag.current = false)}
          onPointerCancel={() => (drag.current = false)}
          style={{ position: "relative", height: 16, display: "flex", alignItems: "center", cursor: "pointer", touchAction: "none", outline: "none" }}
        >
          <div style={{ position: "absolute", left: 0, right: 0, height: 4, borderRadius: 999, background: t.panel }} />
          <div style={{ position: "absolute", left: 0, width: `${frac * 100}%`, height: 4, borderRadius: 999, background: t.accent }} />
          <div style={{ position: "absolute", left: `calc(${frac * 100}% - 6px)`, width: 12, height: 12, borderRadius: 999, background: t.bg, border: `2px solid ${t.accent}`, boxShadow: "0 1px 3px rgba(0,0,0,.2)" }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          <span>{mmss(pos)}</span>
          <span>−{mmss(tr.secs - pos)}</span>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginTop: 6 }}>
        <button aria-label="Previous track" onClick={() => go(-1)} style={btn}>
          <Ico d="M3 2.5h1.8v11H3zM14 2.8v10.4a.5.5 0 0 1-.8.4L6.2 8.4a.5.5 0 0 1 0-.8l7-5.2a.5.5 0 0 1 .8.4z" size={18} />
        </button>
        <button
          aria-label={playing ? "Pause" : "Play"}
          onClick={() => setPlaying((p) => !p)}
          style={{ ...btn, width: 46, height: 46, padding: 0, background: t.ink, color: t.bg }}
        >
          {playing ? <Ico d="M4 2.5h2.8v11H4zM9.2 2.5H12v11H9.2z" size={18} /> : <Ico d="M4.5 2.6v10.8a.5.5 0 0 0 .76.43l8.7-5.4a.5.5 0 0 0 0-.86l-8.7-5.4a.5.5 0 0 0-.76.43z" size={18} />}
        </button>
        <button aria-label="Next track" onClick={() => go(1)} style={btn}>
          <Ico d="M13 2.5h-1.8v11H13zM2 2.8v10.4a.5.5 0 0 0 .8.4l7-5.2a.5.5 0 0 0 0-.8l-7-5.2a.5.5 0 0 0-.8.4z" size={18} />
        </button>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10, color: t.muted }}>
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
          <path d="M2.5 6v4h2.6L9 12.8V3.2L5.1 6z" fill="currentColor" />
          {vol > 0 && <path d="M11 5.8a3.2 3.2 0 0 1 0 4.4" />}
          {vol > 55 && <path d="M12.6 4a5.6 5.6 0 0 1 0 8" />}
        </svg>
        <input
          type="range"
          min={0}
          max={100}
          value={vol}
          onChange={(e) => setVol(Number(e.target.value))}
          aria-label="Volume"
          style={{ flex: 1, accentColor: t.accent }}
        />
        <span style={{ width: 24, textAlign: "right", fontFamily: MONO, fontSize: 10, fontVariantNumeric: "tabular-nums" }}>{vol}</span>
      </div>
    </div>
  );
}
