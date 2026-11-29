"use client";

// Achievement Badges — single file, no dependencies besides React 18+.
// Copy this file into your app as components/achievement-badges.tsx and render <AchievementBadges />.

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

type Badge = { key: string; name: string; emoji: string; hue: number; earned: boolean; how: string; progress?: string };
const BADGES: Badge[] = [
  { key: "first", name: "First Post", emoji: "✍️", hue: 226, earned: true, how: "Published your first post" },
  { key: "streak", name: "7-Day Streak", emoji: "🔥", hue: 28, earned: true, how: "Checked in 7 days in a row" },
  { key: "helper", name: "Helper", emoji: "🤝", hue: 152, earned: true, how: "Answered 10 questions" },
  { key: "rocket", name: "Shipper", emoji: "🚀", hue: 268, earned: true, how: "Deployed 5 projects" },
  { key: "century", name: "Century", emoji: "💯", hue: 352, earned: false, how: "Reach 100 posts", progress: "64 / 100" },
  { key: "mentor", name: "Mentor", emoji: "🎓", hue: 190, earned: false, how: "Mentor 3 teammates", progress: "1 / 3" },
  { key: "owl", name: "Night Owl", emoji: "🦉", hue: 38, earned: false, how: "Ship after midnight", progress: "0 / 1" },
  { key: "star", name: "All-Star", emoji: "⭐", hue: 48, earned: false, how: "Earn 10 badges", progress: "4 / 10" },
];

export default function AchievementBadges({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [sel, setSel] = useState<string>("first");
  const earned = BADGES.filter((b) => b.earned).length;
  const b = BADGES.find((x) => x.key === sel) ?? BADGES[0];

  return (
    <div
      style={{
        width: 340,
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
        <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>Badges</div>
        <span style={{ marginLeft: "auto", fontSize: 11, fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: t.muted }}>
          <b style={{ color: t.ink }}>{earned}</b> / {BADGES.length} earned
        </span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginTop: 14 }}>
        {BADGES.map((x) => {
          const c = `hsl(${x.hue} 55% 55%)`;
          const on = sel === x.key;
          return (
            <button
              key={x.key}
              onClick={() => setSel(x.key)}
              aria-label={`${x.name} badge, ${x.earned ? "earned" : "locked"}`}
              style={{ all: "unset", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}
            >
              <span
                style={{
                  position: "relative",
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  display: "grid",
                  placeItems: "center",
                  fontSize: 22,
                  background: x.earned ? `linear-gradient(145deg, ${c}, hsl(${x.hue + 35} 55% 44%))` : t.panel,
                  border: `1px solid ${x.earned ? c : t.line}`,
                  boxShadow: on ? `0 0 0 2px ${t.bg}, 0 0 0 4px ${x.earned ? c : t.muted}` : x.earned ? `0 6px 12px -8px ${c}` : "none",
                  transition: "box-shadow 0.15s",
                }}
              >
                <span style={{ filter: x.earned ? "none" : "grayscale(1)", opacity: x.earned ? 1 : 0.35 }}>{x.emoji}</span>
                {!x.earned && (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={t.muted} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", right: 3, bottom: 3 }}>
                    <path d="M7 11V8a5 5 0 0110 0v3M5 11h14v9H5z" />
                  </svg>
                )}
              </span>
              <span style={{ fontSize: 9.5, color: x.earned ? t.ink2 : t.muted, textAlign: "center", lineHeight: 1.2 }}>{x.name}</span>
            </button>
          );
        })}
      </div>

      <div style={{ marginTop: 14, background: t.panel, border: `1px solid ${t.line}`, borderRadius: 10, padding: "9px 11px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 600 }}>{b.name}</span>
          <span style={{ fontSize: 9, fontFamily: MONO, letterSpacing: "0.1em", textTransform: "uppercase", color: b.earned ? t.ok : t.muted }}>{b.earned ? "earned" : "locked"}</span>
          {b.progress && <span style={{ marginLeft: "auto", fontSize: 10.5, fontFamily: MONO, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>{b.progress}</span>}
        </div>
        <div style={{ fontSize: 10.5, color: t.muted, marginTop: 2 }}>{b.how}</div>
      </div>
    </div>
  );
}
