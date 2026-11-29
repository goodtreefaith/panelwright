"use client";

// Join Community — single file, no dependencies besides React 18+.
// Copy this file into your app as components/join-community.tsx and render <JoinCommunity />.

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

const POSTS = [
  { id: "spring", initials: "AS", title: "Spring easing cheat sheet", author: "Ava Stone", likes: 214, shift: 0 },
  { id: "loading", initials: "KM", title: "Loading states that feel fast", author: "Kenji Mori", likes: 132, shift: 18 },
];

export default function JoinCommunity({
  theme = "dark",
  accent = { h: 342, s: 0.72, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100, alpha?: number) =>
    alpha === undefined ? `hsl(${accent.h} ${s}% ${l}%)` : `hsl(${accent.h} ${s}% ${l}% / ${alpha})`;
  const onAccent = t.dark ? "#0a0a0a" : "#ffffff";
  const [joined, setJoined] = useState(false);
  const [likes, setLikes] = useState<Record<string, boolean>>({});
  const members = 12480 + (joined ? 1 : 0);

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
      <div style={{ position: "relative", height: 78, borderRadius: 12, overflow: "hidden", background: `linear-gradient(110deg, ${A(28)} 0%, ${A(48)} 42%, ${A(18)} 100%)` }}>
        <svg viewBox="0 0 360 78" width="100%" height="78" preserveAspectRatio="none" aria-hidden>
          <path d="M0 30 C 60 18, 90 48, 150 36 S 250 14, 360 32" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.2" />
          <path d="M0 44 C 70 30, 110 60, 180 46 S 280 28, 360 48" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
          <path d="M0 58 C 80 46, 140 70, 210 54 S 300 40, 360 60" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1.2" />
        </svg>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 10, marginTop: -16, padding: "0 6px" }}>
        <span style={{ width: 40, height: 40, borderRadius: 12, background: t.accent, color: onAccent, display: "grid", placeItems: "center", border: `3px solid ${t.bg}`, boxShadow: `0 0 14px ${A(62, accent.s * 100, 0.4)}` }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden><path d="M4 15c4-1 4-7 8-7s4 8 8 6" /></svg>
        </span>
        <span style={{ fontSize: 15, fontWeight: 680, letterSpacing: "-0.02em", paddingTop: 12 }}>Motion Makers</span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "flex-end", padding: "10px 6px 0" }}>
        <div>
          <div style={{ fontSize: 28, fontWeight: 640, letterSpacing: "-0.04em", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{members.toLocaleString()}</div>
          <div style={{ marginTop: 3, fontFamily: MONO, fontSize: 9, letterSpacing: "0.14em", color: t.muted }}>MEMBERS</div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: t.ink2, paddingBottom: 2 }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: t.accent }} />
          341 online
        </div>
      </div>

      <p style={{ position: "relative", margin: "10px 6px 0", fontSize: 12, lineHeight: 1.45, color: t.ink2 }}>
        Designers and developers sharing motion work, feedback and jobs.
      </p>

      <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 6, marginTop: 12 }}>
        {POSTS.map((post) => {
          const on = !!likes[post.id];
          const count = post.likes + (on ? 1 : 0);
          return (
            <div key={post.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 8px", borderRadius: 12, border: `1px solid ${t.line}`, background: t.sunken }}>
              <span style={{ width: 28, height: 28, borderRadius: "50%", background: A(t.dark ? 60 : 48, Math.max(40, accent.s * 100 - post.shift)), color: onAccent, display: "grid", placeItems: "center", fontSize: 9, fontWeight: 750, flex: "0 0 auto" }}>{post.initials}</span>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 640 }}>{post.title}</div>
                <div style={{ fontSize: 10, color: t.muted, marginTop: 1 }}>{post.author}</div>
              </div>
              <button type="button" onClick={() => setLikes((m) => ({ ...m, [post.id]: !m[post.id] }))} aria-pressed={on} style={{ border: 0, background: "transparent", color: on ? t.accent : t.muted, font: "inherit", fontSize: 11, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4 }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" aria-hidden><path d="M12 19s-6-3.6-6-8a3.4 3.4 0 0 1 6-2 3.4 3.4 0 0 1 6 2c0 4.4-6 8-6 8Z" /></svg>
                {count}
              </button>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => setJoined((v) => !v)}
        aria-pressed={joined}
        style={{
          position: "relative",
          marginTop: 12,
          width: "100%",
          height: 36,
          borderRadius: 10,
          border: 0,
          background: joined ? t.raised : t.accent,
          color: joined ? t.ink : onAccent,
          font: "inherit",
          fontSize: 13,
          fontWeight: 720,
          cursor: "pointer",
          boxShadow: joined ? "none" : `0 0 18px ${A(62, accent.s * 100, 0.45)}`,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
        }}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><circle cx="9" cy="8" r="3" /><path d="M3.5 19c.7-2.6 2.6-4 5.5-4s4.8 1.4 5.5 4" /><path d="M17 8v6M14 11h6" /></svg>
        {joined ? "Joined" : "Join Motion Makers"}
      </button>
    </div>
  );
}
