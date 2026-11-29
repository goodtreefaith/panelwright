"use client";

// Check-In Map — single file, no dependencies besides React 18+.
// Copy this file into your app as components/check-in-map.tsx and render <CheckInMap />.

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

type Place = { id: string; name: string; kind: string; x: number; y: number; count: number; dist: string };

const PLACES: Place[] = [
  { id: "a", name: "Blue Bottle Coffee", kind: "Café", x: 62, y: 38, count: 18, dist: "120 m" },
  { id: "b", name: "Dolores Park", kind: "Park", x: 24, y: 64, count: 42, dist: "340 m" },
  { id: "c", name: "Tartine Bakery", kind: "Bakery", x: 78, y: 70, count: 27, dist: "410 m" },
  { id: "d", name: "Mission Cliffs", kind: "Gym", x: 40, y: 24, count: 9, dist: "620 m" },
];

export default function CheckInMap({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [sel, setSel] = useState("a");
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const place = PLACES.find((p) => p.id === sel) ?? PLACES[0];
  const isIn = !!checked[place.id];
  const count = place.count + (isIn ? 1 : 0);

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
      <div style={{ position: "relative", height: 150, borderRadius: 10, overflow: "hidden", background: t.panel, border: `1px solid ${t.line}` }}>
        <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: 0 }}>
          <path d="M-5 30 C 20 28, 40 52, 70 46 S 100 55, 105 60" stroke={t.line} strokeWidth="5" fill="none" />
          <path d="M20 -5 C 25 30, 45 60, 40 105" stroke={t.line} strokeWidth="3.5" fill="none" />
          <path d="M70 -5 C 66 25, 82 60, 78 105" stroke={t.line} strokeWidth="2.5" fill="none" />
          <path d="M-5 80 L105 72" stroke={t.line} strokeWidth="2" fill="none" />
          <ellipse cx="20" cy="66" rx="14" ry="10" fill={t.ok} opacity="0.12" />
        </svg>

        <div style={{ position: "absolute", left: "50%", top: "52%", width: 10, height: 10, borderRadius: 999, background: t.accent, border: `2px solid ${t.bg}`, boxShadow: `0 0 0 6px ${t.accent}22`, transform: "translate(-50%,-50%)", boxSizing: "content-box" }} />

        {PLACES.map((p) => {
          const on = p.id === sel;
          const done = !!checked[p.id];
          return (
            <button
              key={p.id}
              aria-label={`Select ${p.name}`}
              onClick={() => setSel(p.id)}
              style={{ position: "absolute", left: `${p.x}%`, top: `${p.y}%`, transform: `translate(-50%, -100%) scale(${on ? 1.2 : 1})`, transformOrigin: "50% 100%", border: 0, background: "transparent", padding: 0, cursor: "pointer", transition: "transform .18s ease", zIndex: on ? 2 : 1 }}
            >
              <svg width="22" height="28" viewBox="0 0 22 28">
                <path d="M11 27C11 27 2 17 2 10.5a9 9 0 0 1 18 0C20 17 11 27 11 27z" fill={done ? t.ok : on ? t.accent : t.ink2} stroke={t.bg} strokeWidth="1.6" />
                <circle cx="11" cy="10.5" r="3.2" fill={t.bg} />
              </svg>
            </button>
          );
        })}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 13 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{place.name}</div>
          <div style={{ fontSize: 11, color: t.muted, marginTop: 1 }}>
            {place.kind}, {place.dist} away
          </div>
        </div>
        <div style={{ marginLeft: "auto", textAlign: "right", flexShrink: 0 }}>
          <div style={{ fontSize: 17, fontWeight: 600, fontFamily: MONO, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{count}</div>
          <div style={{ fontSize: 10, color: t.muted, marginTop: 2 }}>check-ins</div>
        </div>
      </div>

      <button
        aria-label={isIn ? `Undo check-in at ${place.name}` : `Check in at ${place.name}`}
        onClick={() => setChecked((c) => ({ ...c, [place.id]: !c[place.id] }))}
        style={{
          marginTop: 12,
          width: "100%",
          height: 33,
          borderRadius: 8,
          border: `1px solid ${isIn ? `${t.ok}66` : t.ink}`,
          background: isIn ? `${t.ok}14` : t.ink,
          color: isIn ? t.ok : t.bg,
          fontSize: 11.5,
          fontWeight: 550,
          fontFamily: "inherit",
          cursor: "pointer",
          transition: "all .16s ease",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
        }}
      >
        {isIn && (
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        )}
        {isIn ? "Checked in. Tap to undo" : "Check in here"}
      </button>
    </div>
  );
}
