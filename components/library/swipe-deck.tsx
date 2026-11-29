"use client";

// Swipe Deck — single file, no dependencies besides React 18+.
// Copy this file into your app as components/swipe-deck.tsx and render <SwipeDeck />.

import { useState } from "react";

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

type Profile = { name: string; age: number; role: string; city: string; hue: number; tags: string[] };
const PROFILES: Profile[] = [
  { name: "Sofia Mendes", age: 29, role: "Product designer", city: "Lisbon", hue: 345, tags: ["Figma", "Surfing", "Ceramics"] },
  { name: "Daniel Okoye", age: 33, role: "Staff engineer", city: "Lagos", hue: 152, tags: ["Rust", "Chess", "Jollof"] },
  { name: "Mei Tanaka", age: 27, role: "Data scientist", city: "Osaka", hue: 226, tags: ["Python", "Ramen", "Climbing"] },
  { name: "Lucas Berg", age: 31, role: "Founder", city: "Oslo", hue: 38, tags: ["Skiing", "SaaS", "Coffee"] },
];

export default function SwipeDeck({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [idx, setIdx] = useState(0);
  const [exit, setExit] = useState<"left" | "right" | null>(null);
  const [liked, setLiked] = useState(0);

  const act = (dir: "left" | "right") => {
    if (exit) return;
    setExit(dir);
    if (dir === "right") setLiked((n) => n + 1);
    setTimeout(() => {
      setIdx((i) => i + 1);
      setExit(null);
    }, 280);
  };

  const done = idx >= PROFILES.length;
  const visible = PROFILES.slice(idx, idx + 3);

  return (
    <div
      style={{
        width: 320,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>Discover</div>
        <span style={{ marginLeft: "auto", fontSize: 10.5, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums", display: "flex", alignItems: "center", gap: 4 }}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-label="Liked">
            <path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z" />
          </svg>
          {liked}
          <span style={{ marginLeft: 8 }}>
            {Math.min(idx + 1, PROFILES.length)}/{PROFILES.length}
          </span>
        </span>
      </div>

      <div style={{ position: "relative", height: 232, marginTop: 12 }}>
        {done && (
          <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", textAlign: "center", border: `1px dashed ${t.line}`, borderRadius: 14 }}>
            <div>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={t.ok} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: "block", margin: "0 auto" }}>
                <circle cx="12" cy="12" r="9" />
                <path d="M8 12.5l2.8 2.8L16 10" />
              </svg>
              <div style={{ fontSize: 13, fontWeight: 600, marginTop: 6 }}>You’re all caught up</div>
              <button onClick={() => { setIdx(0); setLiked(0); }} aria-label="Restart deck" style={{ marginTop: 8, border: 0, background: "transparent", color: t.accent, fontSize: 11, fontFamily: "inherit", cursor: "pointer" }}>
                Start over
              </button>
            </div>
          </div>
        )}
        {visible
          .map((p, depth) => ({ p, depth }))
          .reverse()
          .map(({ p, depth }) => {
            const top = depth === 0;
            const c = `hsl(${p.hue} 42% ${theme === "dark" ? 40 : 48}%)`;
            const tx = top && exit ? (exit === "right" ? 150 : -150) : 0;
            return (
              <div
                key={p.name}
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: 14,
                  background: t.bg,
                  border: `1px solid ${t.line}`,
                  overflow: "hidden",
                  transform: top ? `translateX(${tx}px) rotate(${tx / 12}deg)` : `translateY(${depth * 10}px) scale(${1 - depth * 0.05})`,
                  opacity: top && exit ? 0 : 1 - depth * 0.12,
                  transformOrigin: "bottom center",
                  transition: "transform 0.28s cubic-bezier(.3,.7,.3,1), opacity 0.28s",
                  zIndex: 10 - depth,
                }}
              >
                <div style={{ height: 142, background: c, position: "relative", display: "grid", placeItems: "center" }}>
                  <span style={{ fontSize: 44, fontWeight: 700, color: "rgba(255,255,255,.9)", letterSpacing: "-0.04em" }}>{p.name.split(" ").map((x) => x[0]).join("")}</span>
                  {top && exit && (
                    <span style={{ position: "absolute", top: 12, [exit === "right" ? "left" : "right"]: 12, border: `2px solid #fff`, color: "#fff", borderRadius: 6, padding: "1px 8px", fontSize: 13, fontWeight: 750, transform: `rotate(${exit === "right" ? -10 : 10}deg)` }}>
                      {exit === "right" ? "Like" : "Pass"}
                    </span>
                  )}
                </div>
                <div style={{ padding: "10px 13px" }}>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 7 }}>
                    <span style={{ fontSize: 15, fontWeight: 650, letterSpacing: "-0.02em" }}>{p.name}</span>
                    <span style={{ fontSize: 13, color: t.ink2, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{p.age}</span>
                  </div>
                  <div style={{ fontSize: 11, color: t.muted, marginTop: 1 }}>{p.role} in {p.city}</div>
                  <div style={{ display: "flex", gap: 5, marginTop: 8 }}>
                    {p.tags.map((tag) => (
                      <span key={tag} style={{ fontSize: 9.5, color: t.ink2, background: t.panel, border: `1px solid ${t.line}`, borderRadius: 4, padding: "2px 7px" }}>{tag}</span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
      </div>

      <div style={{ display: "flex", justifyContent: "center", gap: 18, marginTop: 30 }}>
        <button onClick={() => act("left")} disabled={done} aria-label="Pass" style={{ width: 44, height: 44, borderRadius: 12, border: `1px solid ${t.bad}55`, background: `${t.bad}10`, color: t.bad, cursor: done ? "not-allowed" : "pointer", opacity: done ? 0.4 : 1, display: "grid", placeItems: "center", padding: 0 }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        <button onClick={() => act("right")} disabled={done} aria-label="Like" style={{ width: 44, height: 44, borderRadius: 12, border: `1px solid ${t.ok}55`, background: `${t.ok}10`, color: t.ok, cursor: done ? "not-allowed" : "pointer", opacity: done ? 0.4 : 1, display: "grid", placeItems: "center", padding: 0 }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z" />
          </svg>
        </button>
      </div>
    </div>
  );
}
