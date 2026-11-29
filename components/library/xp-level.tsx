"use client";

// XP Level — single file, no dependencies besides React 18+.
// Copy this file into your app as components/xp-level.tsx and render <XpLevel />.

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

const TITLES: string[] = ["Rookie", "Explorer", "Builder", "Maker", "Architect", "Veteran", "Legend"];
const need = (lvl: number) => 500 + lvl * 250;

export default function XpLevel({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [level, setLevel] = useState(7);
  const [xp, setXp] = useState(1720);
  const [flash, setFlash] = useState(0);
  const cap = need(level);
  const pct = Math.min(100, (xp / (cap || 1)) * 100);
  const title = TITLES[Math.min(TITLES.length - 1, Math.floor(level / 2))];

  const gain = (n: number) => {
    const total = xp + n;
    if (total >= cap) {
      setLevel((l) => l + 1);
      setXp(total - cap);
      setFlash((f) => f + 1);
    } else {
      setXp(total);
    }
  };

  return (
    <div
      style={{
        width: 330,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div key={flash} style={{ position: "relative", width: 52, height: 58, flexShrink: 0, animation: flash ? "xlpop 0.5s cubic-bezier(.2,1.4,.3,1)" : "none" }}>
          <svg width="52" height="58" viewBox="0 0 52 58">
            <defs>
              <linearGradient id="xlg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={t.accent} />
                <stop offset="100%" stopColor="hsl(268 60% 58%)" />
              </linearGradient>
            </defs>
            <path d="M26 2l21 11v26L26 56 5 39V13z" fill="url(#xlg)" />
            <path d="M26 2l21 11v26L26 56 5 39V13z" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1" />
          </svg>
          <span style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: "#fff", fontSize: 20, fontWeight: 700, fontFamily: MONO, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.04em" }}>{level}</span>
        </div>
        <div>
          <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Level {level}</div>
          <div style={{ fontSize: 17, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 1 }}>{title}</div>
          <div style={{ fontSize: 10.5, color: t.muted, marginTop: 1 }}>Top 12% of all builders</div>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "baseline", marginTop: 16 }}>
        <span style={{ fontSize: 22, fontWeight: 700, fontFamily: MONO, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.03em" }}>{xp.toLocaleString()}</span>
        <span style={{ fontSize: 11, color: t.muted, fontFamily: MONO, marginLeft: 5, fontVariantNumeric: "tabular-nums" }}>/ {cap.toLocaleString()} XP</span>
        <span style={{ marginLeft: "auto", fontSize: 11, fontFamily: MONO, color: t.accent, fontVariantNumeric: "tabular-nums" }}>{Math.round(pct)}%</span>
      </div>
      <div style={{ height: 8, borderRadius: 999, background: t.panel, border: `1px solid ${t.line}`, marginTop: 8, overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", borderRadius: 999, background: `linear-gradient(90deg, ${t.accent}, hsl(268 60% 62%))`, transition: "width 0.4s cubic-bezier(.2,.9,.25,1)" }} />
      </div>
      <div style={{ fontSize: 10.5, color: t.muted, marginTop: 6, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
        {(cap - xp).toLocaleString()} XP to level {level + 1}
      </div>

      <div style={{ display: "flex", gap: 6, marginTop: 13 }}>
        {[
          ["Ship a feature", 120],
          ["Review PR", 40],
          ["Daily check-in", 15],
        ].map(([label, n]) => (
          <button
            key={String(label)}
            onClick={() => gain(Number(n))}
            aria-label={`${label}, plus ${n} XP`}
            style={{ flex: 1, border: `1px solid ${t.line}`, background: t.panel, color: t.ink2, borderRadius: 8, padding: "6px 4px", fontSize: 10, fontFamily: "inherit", cursor: "pointer", lineHeight: 1.3 }}
          >
            {label}
            <div style={{ fontFamily: MONO, color: t.ok, fontWeight: 600, fontVariantNumeric: "tabular-nums", marginTop: 1 }}>+{n}</div>
          </button>
        ))}
      </div>
      <style>{`@keyframes xlpop{0%{transform:scale(.6) rotate(-10deg)}100%{transform:none}}`}</style>
    </div>
  );
}
