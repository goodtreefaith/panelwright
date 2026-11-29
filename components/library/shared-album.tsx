"use client";

// Shared Album — single file, no dependencies besides React 18+.
// Copy this file into your app as components/shared-album.tsx and render <SharedAlbum />.

import { useState } from "react";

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

function shade(a: Accent, l: number, s = a.s * 100) {
  return `hsl(${a.h} ${s}% ${l}%)`;
}

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

type Who = "M" | "L" | "N";
type Shot = { id: number; who: Who; likes: number; scene: "sun" | "peak" | "ridge" | "dune" | "arch" | "pyramid" };

const SEED: Shot[] = [
  { id: 1, who: "M", likes: 12, scene: "sun" },
  { id: 2, who: "L", likes: 8, scene: "peak" },
  { id: 3, who: "N", likes: 21, scene: "ridge" },
  { id: 4, who: "M", likes: 5, scene: "dune" },
  { id: 5, who: "L", likes: 14, scene: "arch" },
  { id: 6, who: "N", likes: 9, scene: "pyramid" },
];

const FILTERS: { id: "all" | Who; label: string }[] = [
  { id: "all", label: "All" },
  { id: "M", label: "Maya" },
  { id: "L", label: "Leo" },
  { id: "N", label: "Noor" },
];

export default function SharedAlbum({
  theme = "dark",
  accent = { h: 343, s: 0.73, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const on = t.dark ? "#2a0614" : "#fff";
  const [shots, setShots] = useState<Shot[]>(SEED);
  const [filter, setFilter] = useState<"all" | Who>("all");
  const [liked, setLiked] = useState<number[]>([]);

  const shown = shots.filter((s) => filter === "all" || s.who === filter);
  const masonry = filter === "all" && shown.length >= 6;

  const add = () => {
    const scenes: Shot["scene"][] = ["sun", "peak", "ridge", "dune", "arch", "pyramid"];
    const who: Who[] = ["M", "L", "N"];
    const scene = scenes[shots.length % scenes.length];
    const person = who[shots.length % who.length];
    setShots((rows) => [...rows, { id: Date.now(), who: person, likes: 0, scene }]);
  };

  const heart = (id: number) => {
    setLiked((cur) => (cur.includes(id) ? cur.filter((n) => n !== id) : [...cur, id]));
    setShots((rows) =>
      rows.map((s) => (s.id === id ? { ...s, likes: s.likes + (liked.includes(id) ? -1 : 1) } : s)),
    );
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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}16, transparent 58%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <circle cx="9" cy="10" r="1.4" />
          <path d="m3 16 5-4 4 3 3-2 6 4" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Lisbon trip</span>
        <button
          onClick={add}
          style={{
            marginLeft: "auto",
            border: 0,
            borderRadius: 8,
            background: t.accent,
            color: on,
            font: "inherit",
            fontSize: 11,
            fontWeight: 700,
            padding: "6px 10px",
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            boxShadow: t.accentGlow,
          }}
        >
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
            <path d="M12 4v10M8 10l4 4 4-4M5 20h14" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Add photos
        </button>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 8, marginTop: 12 }}>
        <span style={{ fontFamily: MONO, fontSize: 28, fontWeight: 600, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums" }}>{shots.length}</span>
        <span style={{ fontSize: 12, color: t.ink2 }}>photos · 4 people</span>
      </div>

      <div style={{ position: "relative", display: "flex", gap: 6, marginTop: 10 }}>
        {FILTERS.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              aria-pressed={active}
              style={{
                border: `1px solid ${active ? t.accent : t.line}`,
                background: active ? t.accentSoft : "transparent",
                color: t.ink,
                borderRadius: 8,
                padding: "3px 7px 3px 3px",
                font: "inherit",
                fontSize: 11,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
              }}
            >
              <span
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: "50%",
                  background: f.id === "all" ? "transparent" : shade(accent, 62),
                  color: f.id === "all" ? t.ink : on,
                  border: f.id === "all" ? `1px solid ${t.lineStrong}` : "0",
                  display: "grid",
                  placeItems: "center",
                  fontSize: 8,
                  fontWeight: 750,
                }}
              >
                {f.id === "all" ? "All" : f.id}
              </span>
              {f.id !== "all" && f.label}
            </button>
          );
        })}
      </div>

      <div
        style={{
          position: "relative",
          marginTop: 12,
          display: "grid",
          gridTemplateColumns: masonry ? "1.25fr 1fr 1fr" : "1fr 1fr",
          gridAutoRows: masonry ? "92px" : "110px",
          gap: 6,
        }}
      >
        {shown.map((shot, i) => {
          const span =
            masonry && i === 0
              ? { gridColumn: "1", gridRow: "1 / span 2" }
              : masonry && i === 1
                ? { gridColumn: "2 / span 2", gridRow: "1" }
                : masonry && i === 2
                  ? { gridColumn: "2 / span 2", gridRow: "2" }
                  : masonry
                    ? { gridColumn: `${i - 2}`, gridRow: "3" }
                    : {};
          return (
            <div
              key={shot.id}
              style={{
                ...span,
                position: "relative",
                borderRadius: 10,
                overflow: "hidden",
                background: `linear-gradient(165deg, ${shade(accent, 72 - (i % 3) * 6)} 0%, ${shade(accent, 46)} 100%)`,
                minHeight: 86,
              }}
            >
              <Scene scene={shot.scene} />
              <span
                style={{
                  position: "absolute",
                  left: 6,
                  bottom: 6,
                  width: 16,
                  height: 16,
                  borderRadius: "50%",
                  background: "rgba(0,0,0,0.35)",
                  color: "#fff",
                  fontSize: 8,
                  fontWeight: 750,
                  display: "grid",
                  placeItems: "center",
                }}
              >
                {shot.who}
              </span>
              <button
                onClick={() => heart(shot.id)}
                aria-label={`${shot.likes} likes`}
                aria-pressed={liked.includes(shot.id)}
                style={{
                  position: "absolute",
                  right: 6,
                  bottom: 6,
                  border: 0,
                  background: "transparent",
                  color: "#fff",
                  font: "inherit",
                  fontSize: 10,
                  fontFamily: MONO,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 3,
                  padding: 0,
                }}
              >
                <svg width="10" height="10" viewBox="0 0 24 24" fill={liked.includes(shot.id) ? "#fff" : "none"} stroke="#fff" strokeWidth="2" aria-hidden>
                  <path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z" />
                </svg>
                {shot.likes}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Scene({ scene }: { scene: Shot["scene"] }) {
  return (
    <svg viewBox="0 0 120 100" width="100%" height="100%" preserveAspectRatio="xMidYMax slice" aria-hidden style={{ position: "absolute", inset: 0 }}>
      {scene === "sun" && <circle cx="60" cy="42" r="10" fill="rgba(0,0,0,0.18)" />}
      {scene === "sun" && <path d="M0 68h120" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />}
      {scene === "peak" && <path d="M8 80 L40 36 L58 58 L78 28 L112 80Z" fill="rgba(255,255,255,0.28)" />}
      {scene === "ridge" && <path d="M0 78 L24 50 L46 66 L70 34 L96 60 L120 44 V100 H0Z" fill="rgba(0,0,0,0.16)" />}
      {scene === "dune" && <path d="M0 70 Q30 48 60 66 T120 58 V100 H0Z" fill="rgba(255,255,255,0.22)" />}
      {scene === "arch" && (
        <>
          <rect x="28" y="40" width="16" height="44" rx="8" fill="rgba(255,255,255,0.28)" />
          <rect x="72" y="48" width="14" height="36" rx="7" fill="rgba(0,0,0,0.16)" />
        </>
      )}
      {scene === "pyramid" && (
        <>
          <path d="M20 82 L46 40 L72 82Z" fill="rgba(255,255,255,0.28)" />
          <path d="M58 82 L86 48 L112 82Z" fill="rgba(0,0,0,0.15)" />
        </>
      )}
    </svg>
  );
}
