"use client";

// Vinyl Deck — single file, no dependencies besides React 18+.
// Copy this file into your app as components/vinyl-deck.tsx and render <VinylDeck />.

import { useState } from "react";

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

type Side = { label: string; track: string; artist: string; rpm: number; color: string };

const SIDES: Side[] = [
  { label: "Side A", track: "Low Tide Hours", artist: "Halcyon Bloom", rpm: 33, color: "#c0453a" },
  { label: "Side B", track: "Small Fires", artist: "Mina Okafor", rpm: 45, color: "#4b5bd6" },
];

export default function VinylDeck({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [playing, setPlaying] = useState(true);
  const [side, setSide] = useState(0);
  const s = SIDES[side];

  const size = 200;
  const c = size / 2;
  const spinSecs = 60 / s.rpm; // one revolution per rotation period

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
      <style>{`
        @keyframes vd-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>

      <div style={{ position: "relative", height: 214, background: t.panel, borderRadius: 12, border: `1px solid ${t.line}`, overflow: "hidden" }}>
        <svg width="100%" height="100%" viewBox="0 0 288 214" style={{ display: "block" }}>
          <g transform="translate(10 7)">
            <g
              style={{
                transformOrigin: `${c}px ${c}px`,
                animation: `vd-spin ${spinSecs}s linear infinite`,
                animationPlayState: playing ? "running" : "paused",
              }}
            >
              <circle cx={c} cy={c} r="98" fill="#16151a" />
              {[90, 82, 74, 66, 58, 50, 42].map((r) => (
                <circle key={r} cx={c} cy={c} r={r} fill="none" stroke="#2a2830" strokeWidth="0.8" />
              ))}
              <path d={`M ${c} ${c} L ${c + 98} ${c} A 98 98 0 0 0 ${c + 49} ${c - 84.9} Z`} fill="#fff" opacity="0.04" />
              <path d={`M ${c} ${c} L ${c - 98} ${c} A 98 98 0 0 0 ${c - 49} ${c + 84.9} Z`} fill="#fff" opacity="0.04" />
              <circle cx={c} cy={c} r="32" fill={s.color} />
              <circle cx={c} cy={c} r="32" fill="none" stroke="#fff" strokeOpacity="0.25" />
              <text x={c} y={c - 6} textAnchor="middle" fontSize="6.5" fill="#fff" fontFamily={MONO} letterSpacing="1">{s.label.toUpperCase()}</text>
              <text x={c} y={c + 6} textAnchor="middle" fontSize="6" fill="#fff" opacity="0.8" fontFamily={MONO}>{s.rpm} RPM</text>
              <circle cx={c} cy={c} r="3" fill={t.panel} />
            </g>
          </g>

          {/* tonearm */}
          <g style={{ transformOrigin: "262px 30px", transform: `rotate(${playing ? 24 : -4}deg)`, transition: "transform 0.7s cubic-bezier(.4,.1,.2,1)" }}>
            <circle cx="262" cy="30" r="12" fill={t.line} stroke={t.muted} strokeWidth="1" />
            <circle cx="262" cy="30" r="5" fill={t.muted} />
            <line x1="262" y1="30" x2="262" y2="150" stroke={t.ink2} strokeWidth="3" strokeLinecap="round" />
            <path d="M 262 150 L 262 166 L 252 172 L 252 154 Z" fill={t.ink} />
          </g>
        </svg>
      </div>

      <div style={{ display: "flex", alignItems: "center", marginTop: 14 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: playing ? t.ok : t.muted }}>
            {playing ? "● Now spinning" : "Paused"}
          </div>
          <div style={{ fontSize: 14, fontWeight: 600, marginTop: 3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.track}</div>
          <div style={{ fontSize: 11.5, color: t.muted }}>{s.artist}</div>
        </div>
        <button
          aria-label={playing ? "Lift needle and pause" : "Drop needle and play"}
          onClick={() => setPlaying((p) => !p)}
          style={{
            marginLeft: "auto",
            width: 42,
            height: 42,
            borderRadius: 999,
            border: "none",
            background: t.ink,
            color: t.bg,
            cursor: "pointer",
            display: "grid",
            placeItems: "center",
            flexShrink: 0,
          }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            {playing ? <path d="M4 2.5h2.8v11H4zM9.2 2.5H12v11H9.2z" /> : <path d="M4.5 2.6v10.8a.5.5 0 0 0 .76.43l8.7-5.4a.5.5 0 0 0 0-.86l-8.7-5.4a.5.5 0 0 0-.76.43z" />}
          </svg>
        </button>
      </div>

      <div style={{ display: "flex", gap: 4, marginTop: 12, background: t.panel, padding: 3, borderRadius: 8 }}>
        {SIDES.map((x, i) => (
          <button
            key={x.label}
            aria-label={`Flip to ${x.label}`}
            onClick={() => setSide(i)}
            style={{
              flex: 1,
              border: "none",
              borderRadius: 6,
              padding: "5px 0",
              fontSize: 10.5,
              fontFamily: MONO,
              cursor: "pointer",
              background: side === i ? t.bg : "transparent",
              color: side === i ? t.ink : t.muted,
              boxShadow: side === i ? `0 0 0 1px ${t.line}` : "none",
            }}
          >
            {x.label} · {x.rpm}
          </button>
        ))}
      </div>
    </div>
  );
}
