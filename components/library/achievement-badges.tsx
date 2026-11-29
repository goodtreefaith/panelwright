"use client";

// Achievement Badges — single file, no dependencies besides React 18+.
// Copy this file into your app as components/achievement-badges.tsx and render <AchievementBadges />.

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

type IconName = "rocket" | "flame" | "chat" | "moon" | "hands" | "crown";

type Badge = {
  id: string;
  name: string;
  icon: IconName;
  earned: boolean;
  progress: number;
  detail: string;
  members: string;
  delta: string;
};

const BADGES: Badge[] = [
  { id: "ship", name: "First Ship", icon: "rocket", earned: true, progress: 100, detail: "Ship your first release", members: "64% of members", delta: "" },
  { id: "fire", name: "On Fire", icon: "flame", earned: true, progress: 100, detail: "Keep a 7-day streak", members: "18% of members", delta: "" },
  { id: "help", name: "Helper", icon: "chat", earned: false, progress: 80, detail: "Answer 10 questions", members: "21% of members", delta: "+ 20%" },
  { id: "owl", name: "Night Owl", icon: "moon", earned: true, progress: 100, detail: "Ship after midnight", members: "9% of members", delta: "" },
  { id: "team", name: "Team Player", icon: "hands", earned: false, progress: 40, detail: "Co-ship 5 projects", members: "33% of members", delta: "+ 10%" },
  { id: "legend", name: "Legend", icon: "crown", earned: false, progress: 15, detail: "Reach the top 1%", members: "2% of members", delta: "+ 5%" },
];

function Glyph({ name, color }: { name: IconName; color: string }) {
  const p = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  if (name === "rocket") {
    return (
      <svg {...p}>
        <path d="M14 4c3 3 4 7 4 10l-4 2-3-3 3-9Z" />
        <path d="M10 14 6 18M8 10 4 12l2 4 4-2" />
        <circle cx="14.5" cy="9.5" r="1" fill={color} stroke="none" />
      </svg>
    );
  }
  if (name === "flame") {
    return (
      <svg {...p}>
        <path d="M12 3s4.5 3.2 4.5 7.2A4.5 4.5 0 1 1 8 11c0-1.6 1.2-2.6 1.6-4.2C10.4 8 12 8.2 12 3Z" />
      </svg>
    );
  }
  if (name === "chat") {
    return (
      <svg {...p}>
        <path d="M7 16.5 4.5 19V8.5A3.5 3.5 0 0 1 8 5h5a3.5 3.5 0 0 1 3.5 3.5" />
        <path d="M10 19.5h6.2A3.3 3.3 0 0 0 19.5 16V11a3.5 3.5 0 0 0-3.5-3.5H11" />
      </svg>
    );
  }
  if (name === "moon") {
    return (
      <svg {...p}>
        <path d="M16 4.5A7.5 7.5 0 1 0 19 15 6.2 6.2 0 0 1 16 4.5Z" />
      </svg>
    );
  }
  if (name === "hands") {
    return (
      <svg {...p}>
        <path d="M8 13V9.5a1.7 1.7 0 0 1 3.4 0V13" />
        <path d="M11.4 12.2V8.8a1.7 1.7 0 0 1 3.4 0V13" />
        <path d="M7 13.2h10.2v2.2A4.2 4.2 0 0 1 13 19.5h-1.6A4.4 4.4 0 0 1 7 15.2v-2Z" />
      </svg>
    );
  }
  return (
    <svg {...p}>
      <path d="m4 16 2.2-7L12 12l5.8-3L20 16H4Z" />
      <path d="M6 16.5h12V19H6v-2.5Z" />
    </svg>
  );
}

export default function AchievementBadges({
  theme = "dark",
  accent = { h: 40, s: 0.83, v: 0.99 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100, alpha?: number) =>
    alpha === undefined ? `hsl(${accent.h} ${s}% ${l}%)` : `hsl(${accent.h} ${s}% ${l}% / ${alpha})`;
  const onAccent = t.dark ? "#0a0a0a" : "#ffffff";
  const [sel, setSel] = useState("help");
  const badge = BADGES.find((b) => b.id === sel) ?? BADGES[2];
  const earned = BADGES.filter((b) => b.earned).length;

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
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            background: `radial-gradient(120% 80% at 50% -20%, ${A(66, accent.s * 100, 0.09)}, transparent 60%)`,
          }}
        />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <circle cx="12" cy="9" r="5" />
          <path d="M8.5 13.5 7 21l5-2.2L17 21l-1.5-7.5" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Achievements</span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 8, marginTop: 14 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
          {earned}
        </span>
        <span style={{ fontSize: 12, color: t.ink2 }}>of {BADGES.length} unlocked</span>
      </div>

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginTop: 16 }}>
        {BADGES.map((b) => {
          const on = sel === b.id;
          const ink = b.earned ? onAccent : t.accent;
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => setSel(b.id)}
              aria-pressed={on}
              style={{
                border: on ? `1px solid ${t.lineStrong}` : "1px solid transparent",
                background: "transparent",
                borderRadius: 12,
                padding: "8px 4px 6px",
                cursor: "pointer",
                color: t.ink,
                font: "inherit",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 6,
              }}
            >
              <span style={{ position: "relative", width: 48, height: 52, display: "grid", placeItems: "center" }}>
                <svg width="48" height="52" viewBox="0 0 48 52" aria-hidden style={{ position: "absolute", inset: 0 }}>
                  <polygon
                    points="24,2 45,14 45,38 24,50 3,38 3,14"
                    fill={b.earned ? t.accent : "transparent"}
                    stroke={b.earned || on ? t.accent : t.muted}
                    strokeWidth={on && !b.earned ? 1.7 : 1.15}
                    opacity={b.earned ? 1 : on ? 0.95 : 0.45}
                    style={{ filter: b.earned ? `drop-shadow(0 0 7px ${A(62, accent.s * 100, 0.55)})` : "none" }}
                  />
                </svg>
                <Glyph name={b.icon} color={ink} />
              </span>
              <span style={{ fontSize: 10, color: b.earned || on ? t.ink : t.muted, fontWeight: 500 }}>{b.name}</span>
            </button>
          );
        })}
      </div>

      <div
        style={{
          position: "relative",
          marginTop: 8,
          padding: "10px 12px 12px",
          borderRadius: 12,
          background: t.sunken,
          border: `1px solid ${t.line}`,
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
          <span style={{ fontSize: 12.5, fontWeight: 600 }}>{badge.name}</span>
          <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{badge.progress}%</span>
        </div>
        <div style={{ marginTop: 3, fontSize: 10.5, color: t.ink2 }}>
          {badge.detail} <span style={{ color: t.muted }}>· {badge.members}</span>
        </div>
        <div style={{ position: "relative", marginTop: 10, height: 18 }}>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: badge.delta ? 52 : 0,
              top: 5,
              height: 7,
              borderRadius: 4,
              background: t.raised,
              overflow: "hidden",
            }}
          >
            <div
              aria-hidden
              style={{
                position: "absolute",
                inset: 0,
                backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 5px)`,
              }}
            />
            <div
              style={{
                position: "relative",
                width: `${badge.progress}%`,
                height: "100%",
                borderRadius: 4,
                background: t.accent,
                boxShadow: `0 0 12px ${A(62, accent.s * 100, 0.45)}`,
              }}
            />
          </div>
          {badge.delta && (
            <span
              style={{
                position: "absolute",
                right: 0,
                top: 0,
                height: 18,
                padding: "0 7px",
                borderRadius: 9,
                background: t.accent,
                color: onAccent,
                fontSize: 9.5,
                fontWeight: 700,
                display: "grid",
                placeItems: "center",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {badge.delta}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
