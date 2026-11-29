"use client";

// Profile Strength — single file, no dependencies besides React 18+.
// Copy this file into your app as components/profile-strength.tsx and render <ProfileStrength />.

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

type Item = { id: string; label: string; pts: number; done: boolean };

const INITIAL: Item[] = [
  { id: "photo", label: "Add a profile photo", pts: 15, done: true },
  { id: "headline", label: "Write a headline", pts: 15, done: true },
  { id: "about", label: "Fill in your About section", pts: 20, done: true },
  { id: "skills", label: "List at least 5 skills", pts: 20, done: false },
  { id: "exp", label: "Add your current role", pts: 15, done: true },
  { id: "links", label: "Link your portfolio", pts: 15, done: false },
];

export default function ProfileStrength({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [items, setItems] = useState<Item[]>(INITIAL);

  const total = items.reduce((n, i) => n + i.pts, 0) || 1;
  const got = items.reduce((n, i) => n + (i.done ? i.pts : 0), 0);
  const pct = Math.round((got / total) * 100);
  const level = pct >= 100 ? "All-star" : pct >= 70 ? "Strong" : pct >= 40 ? "Intermediate" : "Beginner";
  const c = pct >= 100 ? t.ok : pct >= 70 ? t.accent : t.warn;

  const R = 38;
  const C = 2 * Math.PI * R;

  const toggle = (id: string) => setItems((list) => list.map((i) => (i.id === id ? { ...i, done: !i.done } : i)));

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
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ position: "relative", width: 92, height: 92, flexShrink: 0 }}>
          <svg width="92" height="92" viewBox="0 0 92 92" style={{ transform: "rotate(-90deg)" }}>
            <circle cx="46" cy="46" r={R} fill="none" stroke={t.line} strokeWidth="7" />
            <circle cx="46" cy="46" r={R} fill="none" stroke={c} strokeWidth="7" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct / 100)} style={{ transition: "stroke-dashoffset .4s ease, stroke .25s ease" }} />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", textAlign: "center" }}>
            <div>
              <div style={{ fontSize: 22, fontWeight: 600, fontFamily: MONO, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.03em", lineHeight: 1 }}>
                {pct}
                <span style={{ fontSize: 11, color: t.muted }}>%</span>
              </div>
            </div>
          </div>
        </div>
        <div>
          <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Profile strength</div>
          <div style={{ fontSize: 17, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 3, color: c }}>{level}</div>
          <div style={{ fontSize: 10.5, color: t.ink2, marginTop: 3, lineHeight: 1.45 }}>
            {pct >= 100 ? "Your profile is complete." : "Profiles at 100% get 3× more views."}
          </div>
        </div>
      </div>

      <div style={{ marginTop: 14, display: "grid", gap: 3 }}>
        {items.map((i) => (
          <button
            key={i.id}
            role="checkbox"
            aria-checked={i.done}
            aria-label={`${i.label}, ${i.pts} points`}
            onClick={() => toggle(i.id)}
            style={{ display: "flex", alignItems: "center", gap: 9, width: "100%", textAlign: "left", padding: "6px 6px", border: 0, borderRadius: 7, background: "transparent", cursor: "pointer", fontFamily: "inherit", color: t.ink }}
          >
            <span style={{ width: 16, height: 16, borderRadius: 999, flexShrink: 0, display: "grid", placeItems: "center", background: i.done ? t.ok : "transparent", border: i.done ? 0 : `1.5px solid ${t.line}`, color: "#fff", transition: "all .15s" }}>
              {i.done && (
                <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              )}
            </span>
            <span style={{ flex: 1, fontSize: 11.5, color: i.done ? t.muted : t.ink, textDecoration: i.done ? "line-through" : "none" }}>{i.label}</span>
            <span style={{ fontSize: 10, fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: i.done ? t.muted : t.accent }}>+{i.pts}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
