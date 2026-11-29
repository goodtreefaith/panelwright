"use client";

// Collab Playlist — single file, no dependencies besides React 18+.
// Copy this file into your app as components/collab-playlist.tsx and render <CollabPlaylist />.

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

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

type Track = { id: string; title: string; artist: string; time: string; votes: number; by: string; shift: number; mine?: boolean };

const QUEUE: Track[] = [
  { id: "neon", title: "Neon Rivers", artist: "Luman Park", time: "3:34", votes: 6, by: "M", shift: 0 },
  { id: "paper", title: "Paper Planes", artist: "The Overcasts", time: "3:07", votes: 4, by: "J", shift: 16, mine: true },
  { id: "slow", title: "Slow Burn", artist: "Kala", time: "4:01", votes: 3, by: "R", shift: 28 },
  { id: "glass", title: "Glasshouse", artist: "Moss & Echo", time: "3:18", votes: 1, by: "T", shift: 8 },
];

const SUGGESTED: Track[] = [
  { id: "after", title: "Afterglow", artist: "Nova Lines", time: "3:22", votes: 0, by: "A", shift: 12 },
  { id: "copper", title: "Copper Sky", artist: "Delta June", time: "2:58", votes: 0, by: "C", shift: 22 },
];

export default function CollabPlaylist({
  theme = "dark",
  accent = { h: 17, s: 0.85, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100, alpha?: number) =>
    alpha === undefined ? `hsl(${accent.h} ${s}% ${l}%)` : `hsl(${accent.h} ${s}% ${l}% / ${alpha})`;
  const onAccent = t.dark ? "#0a0a0a" : "#ffffff";
  const [playing, setPlaying] = useState(true);
  const [queue, setQueue] = useState<Track[]>(QUEUE);
  const [suggested, setSuggested] = useState<Track[]>(SUGGESTED);
  const [voted, setVoted] = useState("paper");

  function vote(id: string) {
    setVoted(id);
    setQueue((list) => {
      const next = list.map((tr) => (tr.id === id ? { ...tr, votes: tr.votes + 1, mine: true } : tr));
      next.sort((a, b) => b.votes - a.votes);
      return next;
    });
  }

  function add(id: string) {
    const track = suggested.find((s) => s.id === id);
    if (!track) return;
    setSuggested((list) => list.filter((s) => s.id !== id));
    setQueue((list) => [...list, track]);
  }

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 14,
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
        <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(80% 40% at 50% 110%, ${A(62, accent.s * 100, 0.14)}, transparent 70%)` }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M9 18V6l10-2v12" />
          <circle cx="7" cy="18" r="2.2" />
          <circle cx="17" cy="16" r="2.2" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Friday office mix</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>{queue.length} QUEUED</span>
      </div>

      <div style={{ position: "relative", marginTop: 12, padding: 10, borderRadius: 14, background: t.sunken, border: `1px solid ${t.line}`, display: "grid", gridTemplateColumns: "44px 1fr auto", gap: 10, alignItems: "center" }}>
        <span style={{ width: 44, height: 44, borderRadius: 10, background: `linear-gradient(145deg, ${A(68)}, ${A(36)})`, display: "grid", placeItems: "center", boxShadow: `0 0 14px ${A(62, accent.s * 100, 0.35)}` }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={onAccent} strokeWidth="1.7" aria-hidden>
            <circle cx="12" cy="12" r="8" />
            <circle cx="12" cy="12" r="2.2" fill={onAccent} />
          </svg>
        </span>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 5, fontFamily: MONO, fontSize: 8.5, letterSpacing: "0.08em", color: t.accent }}>
            <span style={{ width: 6, height: 8, display: "inline-flex", alignItems: "flex-end", gap: 1 }}>
              <span style={{ width: 2, height: playing ? 8 : 3, background: t.accent, borderRadius: 1 }} />
              <span style={{ width: 2, height: playing ? 5 : 3, background: t.accent, borderRadius: 1 }} />
            </span>
            NOW PLAYING
          </div>
          <div style={{ fontSize: 13, fontWeight: 650, letterSpacing: "-0.02em", marginTop: 2 }}>Midnight Static</div>
          <div style={{ fontSize: 10, color: t.muted }}>Vela · added by You</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <button type="button" aria-label={playing ? "Pause" : "Play"} onClick={() => setPlaying((v) => !v)} style={{ width: 32, height: 32, borderRadius: "50%", border: 0, background: t.accent, color: onAccent, cursor: "pointer", display: "grid", placeItems: "center", boxShadow: `0 0 12px ${A(62, accent.s * 100, 0.45)}` }}>
            {playing ? (
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
            ) : (
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M8 5v14l12-7L8 5Z" /></svg>
            )}
          </button>
          <button type="button" aria-label="Next" style={{ width: 26, height: 26, borderRadius: "50%", border: `1px solid ${t.lineStrong}`, background: "transparent", color: t.ink, cursor: "pointer", display: "grid", placeItems: "center" }}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M6 5v14l9-7L6 5Z" /><rect x="17" y="5" width="2" height="14" /></svg>
          </button>
        </div>
        <div style={{ gridColumn: "1 / -1", display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontFamily: MONO, fontSize: 9, color: t.muted }}>1:05</span>
          <div style={{ flex: 1, height: 4, borderRadius: 3, background: t.raised, position: "relative", overflow: "hidden" }}>
            <div aria-hidden style={{ position: "absolute", inset: 0, backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 4px)` }} />
            <div style={{ position: "relative", width: "34%", height: "100%", background: t.accent, borderRadius: 3 }} />
          </div>
          <span style={{ fontFamily: MONO, fontSize: 9, color: t.muted }}>3:12</span>
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", marginTop: 14, fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
        <span>UP NEXT</span>
        <span style={{ letterSpacing: "0.04em", textTransform: "none", fontFamily: SANS, fontSize: 10 }}>vote to move tracks up</span>
      </div>

      <div style={{ position: "relative", marginTop: 6 }}>
        {queue.map((tr, i) => {
          const hot = voted === tr.id;
          return (
            <div key={tr.id} style={{ display: "grid", gridTemplateColumns: "16px 36px 1fr auto", gap: 8, alignItems: "center", padding: "6px 2px" }}>
              <span style={{ fontFamily: MONO, fontSize: 11, color: t.muted }}>{i + 1}</span>
              <span style={{ position: "relative", width: 34, height: 34 }}>
                <span style={{ width: 34, height: 34, borderRadius: 8, display: "block", background: `linear-gradient(150deg, ${A(64, Math.max(40, accent.s * 100 - tr.shift))}, ${A(34)})` }} />
                <span style={{ position: "absolute", right: -4, bottom: -3, width: 14, height: 14, borderRadius: "50%", background: A(58, Math.max(40, accent.s * 100 - tr.shift)), color: onAccent, border: `2px solid ${t.bg}`, fontSize: 7, fontWeight: 750, display: "grid", placeItems: "center" }}>{tr.by}</span>
              </span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 620 }}>{tr.title}</div>
                <div style={{ fontSize: 10, color: t.muted }}>{tr.artist} · {tr.time}</div>
              </div>
              <button
                type="button"
                onClick={() => vote(tr.id)}
                aria-label={`Vote ${tr.title}`}
                style={{
                  minWidth: 28,
                  height: 32,
                  borderRadius: 8,
                  border: hot ? "none" : `1px solid ${t.line}`,
                  background: hot ? t.accent : "transparent",
                  color: hot ? onAccent : t.ink2,
                  cursor: "pointer",
                  font: "inherit",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 0,
                  boxShadow: hot ? `0 0 10px ${A(62, accent.s * 100, 0.4)}` : "none",
                }}
              >
                <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden><path d="m6 14 6-6 6 6" /></svg>
                <span style={{ fontFamily: MONO, fontSize: 10, fontWeight: 700 }}>{tr.votes}</span>
              </button>
            </div>
          );
        })}
      </div>

      {suggested.length > 0 && (
        <>
          <div style={{ position: "relative", marginTop: 8, fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>SUGGESTED</div>
          <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 8 }}>
            {suggested.map((s) => (
              <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 8px", borderRadius: 10, border: `1px solid ${t.line}`, background: t.sunken }}>
                <span style={{ width: 26, height: 26, borderRadius: 6, background: `linear-gradient(150deg, ${A(64)}, ${A(36)})`, flex: "0 0 auto" }} />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 11, fontWeight: 620 }}>{s.title}</div>
                  <div style={{ fontSize: 9.5, color: t.muted }}>{s.artist}</div>
                </div>
                <button type="button" aria-label={`Add ${s.title}`} onClick={() => add(s.id)} style={{ width: 20, height: 20, borderRadius: 6, border: `1px solid ${t.lineStrong}`, background: "transparent", color: t.ink, cursor: "pointer", fontSize: 14, lineHeight: 1 }}>+</button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
