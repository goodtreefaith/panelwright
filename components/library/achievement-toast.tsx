"use client";

// Achievement Toast — single file, no dependencies besides React 18+.
// Copy this file into your app as components/achievement-toast.tsx and render <AchievementToast />.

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

type Ach = { title: string; desc: string; pts: number; emoji: string; hue: number };
const ACHS: Ach[] = [
  { title: "First Deploy", desc: "Shipped your first project to production", pts: 50, emoji: "🚀", hue: 226 },
  { title: "Night Owl", desc: "Merged a PR after midnight", pts: 25, emoji: "🦉", hue: 268 },
  { title: "Bug Squasher", desc: "Closed 25 issues in a single month", pts: 120, emoji: "🐛", hue: 152 },
];

export default function AchievementToast({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [i, setI] = useState(0);
  const [key, setKey] = useState(0);
  const [total, setTotal] = useState(1840);
  const a = ACHS[i];

  const unlock = () => {
    const next = (i + 1) % ACHS.length;
    setI(next);
    setKey((k) => k + 1);
    setTotal((n) => n + ACHS[next].pts);
  };

  const c = `hsl(${a.hue} 55% 55%)`;

  return (
    <div style={{ width: 340, fontFamily: SANS, boxSizing: "border-box" }}>
      <div
        key={key}
        style={{
          position: "relative",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          gap: 12,
          background: t.bg,
          border: `1px solid ${t.line}`,
          borderRadius: 13,
          padding: "12px 14px 12px 12px",
          boxShadow: `0 14px 30px -18px ${c}`,
          animation: "atin 0.45s cubic-bezier(.2,1.1,.3,1)",
          color: t.ink,
        }}
      >
        <div style={{ position: "absolute", left: -30, top: -30, width: 100, height: 100, borderRadius: 999, background: c, opacity: 0.1 }} />
        <div
          style={{
            position: "relative",
            width: 44,
            height: 44,
            borderRadius: 12,
            background: `linear-gradient(145deg, ${c}, hsl(${a.hue + 40} 55% 45%))`,
            display: "grid",
            placeItems: "center",
            fontSize: 22,
            flexShrink: 0,
            boxShadow: `inset 0 1px 0 rgba(255,255,255,.35), 0 6px 12px -6px ${c}`,
            animation: "atpop 0.6s cubic-bezier(.2,1.4,.3,1)",
          }}
        >
          {a.emoji}
        </div>
        <div style={{ position: "relative", minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: c, fontWeight: 600 }}>Achievement unlocked</div>
          <div style={{ fontSize: 13.5, fontWeight: 600, letterSpacing: "-0.01em", marginTop: 2 }}>{a.title}</div>
          <div style={{ fontSize: 10.5, color: t.muted, marginTop: 1, lineHeight: 1.4 }}>{a.desc}</div>
        </div>
        <div style={{ position: "relative", textAlign: "right", flexShrink: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 700, fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: t.ink }}>+{a.pts}</div>
          <div style={{ fontSize: 9, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>pts</div>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", marginTop: 9, gap: 8 }}>
        <span style={{ fontSize: 10, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{total.toLocaleString()} pts total</span>
        <button
          onClick={unlock}
          aria-label="Unlock next achievement"
          style={{ marginLeft: "auto", border: `1px solid ${t.line}`, background: t.bg, color: t.ink2, borderRadius: 6, padding: "3px 9px", fontSize: 9.5, fontFamily: MONO, cursor: "pointer" }}
        >
          + unlock next
        </button>
      </div>
      <style>{`@keyframes atin{from{opacity:0;transform:translateY(-10px) scale(.96)}to{opacity:1;transform:none}}@keyframes atpop{0%{transform:scale(.5) rotate(-12deg)}100%{transform:none}}`}</style>
    </div>
  );
}
