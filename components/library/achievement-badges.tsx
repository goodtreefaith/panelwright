"use client";

// Achievement Badges — single file, no dependencies besides React 18+.
// Copy this file into your app as components/achievement-badges.tsx and render <AchievementBadges />.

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

// Simple 24x24 stroke icons, drawn with currentColor.
const ICONS: Record<string, string> = {
  pen: "M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4",
  flame: "M12 3c1 3 4 5 4 9a4 4 0 01-8 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 0-8z",
  hands: "M8 12l3 3 5-5M3 12l4-4 3 1 2-1 3 0 6 4-4 4M7 8l-4 4 5 5h3",
  rocket: "M14 4c3 0 6 3 6 6l-7 7-6-6 7-7zM7 11l-3 1 2 2M13 17l-1 3-2-2M15 9h.01",
  hundred: "M4 8v8M8 8h3v8H8zM14 8h4v8h-4z",
  cap: "M2 9l10-5 10 5-10 5-10-5zM6 11v5c3 2 9 2 12 0v-5",
  moon: "M20 14A8 8 0 1110 4a6 6 0 0010 10z",
  star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z",
};

type Badge = { key: string; name: string; icon: string; hue: number; earned: boolean; how: string; progress?: string };
const BADGES: Badge[] = [
  { key: "first", name: "First Post", icon: "pen", hue: 205, earned: true, how: "Published your first post" },
  { key: "streak", name: "7-Day Streak", icon: "flame", hue: 22, earned: true, how: "Checked in 7 days in a row" },
  { key: "helper", name: "Helper", icon: "hands", hue: 152, earned: true, how: "Answered 10 questions" },
  { key: "rocket", name: "Shipper", icon: "rocket", hue: 190, earned: true, how: "Deployed 5 projects" },
  { key: "century", name: "Century", icon: "hundred", hue: 352, earned: false, how: "Reach 100 posts", progress: "64 / 100" },
  { key: "mentor", name: "Mentor", icon: "cap", hue: 200, earned: false, how: "Mentor 3 teammates", progress: "1 / 3" },
  { key: "owl", name: "Night Owl", icon: "moon", hue: 38, earned: false, how: "Ship after midnight", progress: "0 / 1" },
  { key: "star", name: "All-Star", icon: "star", hue: 48, earned: false, how: "Earn 10 badges", progress: "4 / 10" },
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
          const c = `hsl(${x.hue} 60% ${theme === "dark" ? 62 : 40}%)`;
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
                  color: x.earned ? c : t.muted,
                  background: x.earned ? `hsl(${x.hue} 60% 50% / 0.13)` : t.panel,
                  border: `1px solid ${x.earned ? `hsl(${x.hue} 60% 50% / 0.35)` : t.line}`,
                  boxShadow: on ? `0 0 0 2px ${t.bg}, 0 0 0 4px ${x.earned ? c : t.muted}` : "none",
                  transition: "box-shadow 0.15s",
                }}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: x.earned ? 1 : 0.45 }} aria-hidden="true">
                  <path d={ICONS[x.icon]} />
                </svg>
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
          <span style={{ fontSize: 10.5, color: b.earned ? t.ok : t.muted }}>{b.earned ? "Earned" : "Locked"}</span>
          {b.progress && <span style={{ marginLeft: "auto", fontSize: 10.5, fontFamily: MONO, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>{b.progress}</span>}
        </div>
        <div style={{ fontSize: 10.5, color: t.muted, marginTop: 2 }}>{b.how}</div>
      </div>
    </div>
  );
}
