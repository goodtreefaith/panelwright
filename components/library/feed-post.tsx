"use client";

// Feed Post — single file, no dependencies besides React 18+.
// Copy this file into your app as components/feed-post.tsx and render <FeedPost />.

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = "ui-monospace, monospace";

const compact = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n));

export default function FeedPost({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [shares, setShares] = useState(41);
  const likes = 1284 + (liked ? 1 : 0);

  const action = (active: boolean, color: string): React.CSSProperties => ({
    display: "flex",
    alignItems: "center",
    gap: 5,
    border: 0,
    background: "transparent",
    cursor: "pointer",
    padding: "4px 6px",
    margin: "0 -6px",
    borderRadius: 6,
    color: active ? color : t.muted,
    fontSize: 10.5,
    fontFamily: MONO,
    fontVariantNumeric: "tabular-nums",
    transition: "color .15s",
  });

  return (
    <div
      style={{
        width: 340,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 14,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
        <div style={{ width: 34, height: 34, borderRadius: 999, background: "hsl(330 52% 54%)", color: "#fff", display: "grid", placeItems: "center", fontSize: 11, fontWeight: 700, flexShrink: 0 }}>
          SK
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 12, fontWeight: 600 }}>Sana Kobayashi</div>
          <div style={{ fontSize: 9.5, color: t.muted, fontFamily: MONO }}>@sanak · 3h · Kyoto</div>
        </div>
        <button aria-label="More options" style={{ marginLeft: "auto", border: 0, background: "transparent", color: t.muted, cursor: "pointer", fontSize: 16, letterSpacing: 1, lineHeight: 1 }}>
          ···
        </button>
      </div>

      <div style={{ fontSize: 12, color: t.ink2, marginTop: 10, lineHeight: 1.55 }}>
        Spent the weekend hiking the Kumano Kodo. Six hours, one wrong turn, and the best onigiri of my life at a tiny tea house near Takijiri.
      </div>

      <div
        style={{
          position: "relative",
          height: 150,
          marginTop: 10,
          borderRadius: 10,
          overflow: "hidden",
          background: `linear-gradient(180deg, hsl(205 70% 78%) 0%, hsl(30 80% 82%) 55%, hsl(150 30% 38%) 55%, hsl(160 34% 26%) 100%)`,
          border: `1px solid ${t.line}`,
        }}
      >
        <div style={{ position: "absolute", left: 22, top: 22, width: 24, height: 24, borderRadius: 999, background: "hsl(42 100% 80%)", boxShadow: "0 0 24px hsl(42 100% 80%)" }} />
        <svg width="100%" height="100%" viewBox="0 0 300 150" preserveAspectRatio="none" style={{ position: "absolute", inset: 0 }}>
          <path d="M0 83 L60 48 L105 74 L170 28 L235 70 L300 52 L300 150 L0 150 Z" fill="hsl(170 28% 34%)" opacity="0.65" />
          <path d="M0 100 L70 76 L130 98 L200 70 L300 96 L300 150 L0 150 Z" fill="hsl(160 32% 24%)" />
        </svg>
        <span style={{ position: "absolute", right: 8, bottom: 8, fontSize: 9, fontFamily: MONO, color: "#fff", background: "rgba(0,0,0,.45)", borderRadius: 4, padding: "2px 6px" }}>1 / 4</span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 10 }}>
        <button aria-label={liked ? "Unlike" : "Like"} aria-pressed={liked} onClick={() => setLiked((l) => !l)} style={action(liked, t.bad)}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill={liked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
            <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
          </svg>
          {compact(likes)}
        </button>
        <button aria-label="Comments" style={action(false, t.accent)}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
            <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
          </svg>
          86
        </button>
        <button aria-label="Share" onClick={() => setShares((s) => s + 1)} style={action(false, t.ok)}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v13" />
          </svg>
          {shares}
        </button>
        <button aria-label={saved ? "Remove bookmark" : "Bookmark"} aria-pressed={saved} onClick={() => setSaved((s) => !s)} style={{ ...action(saved, t.accent), marginLeft: "auto", marginRight: -6 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
            <path d="M6 3h12v18l-6-4-6 4V3z" />
          </svg>
        </button>
      </div>
    </div>
  );
}
