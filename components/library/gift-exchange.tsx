"use client";

// Gift Exchange — single file, no dependencies besides React 18+.
// Copy this file into your app as components/gift-exchange.tsx and render <GiftExchange />.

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

type Person = { name: string; hue: number };

const PEOPLE: Person[] = [
  { name: "Hana", hue: 340 },
  { name: "Idris", hue: 212 },
  { name: "Jules", hue: 150 },
  { name: "Kemi", hue: 36 },
  { name: "Leo", hue: 14 },
];

// Fixed derangements so nobody draws themselves.
const DRAWS: number[][] = [
  [1, 2, 3, 4, 0],
  [2, 3, 4, 0, 1],
  [3, 4, 0, 1, 2],
];

export default function GiftExchange({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [seed, setSeed] = useState(0);
  const [drawn, setDrawn] = useState(false);
  const [peek, setPeek] = useState<number | null>(null);

  const map = DRAWS[seed % DRAWS.length];
  const avatar = (p: Person, size = 28) => (
    <span style={{ width: size, height: size, borderRadius: 999, background: `hsl(${p.hue} 48% 52%)`, color: "#fff", display: "grid", placeItems: "center", fontSize: size * 0.38, fontWeight: 700, flexShrink: 0 }}>
      {p.name[0]}
    </span>
  );

  const draw = () => {
    setSeed((s) => s + 1);
    setDrawn(true);
    setPeek(null);
  };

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
        <div style={{ fontSize: 12.5, fontWeight: 600 }}>Secret Santa</div>
        <span style={{ marginLeft: "auto", fontSize: 11, color: t.muted, fontVariantNumeric: "tabular-nums" }}>$25 limit, exchange Dec 19</span>
      </div>

      <div style={{ display: "flex", marginTop: 11 }}>
        {PEOPLE.map((p, i) => (
          <span key={p.name} style={{ marginLeft: i ? -7 : 0, boxShadow: `0 0 0 2px ${t.bg}`, borderRadius: 999 }}>
            {avatar(p, 26)}
          </span>
        ))}
        <span style={{ marginLeft: 10, alignSelf: "center", fontSize: 10.5, color: t.muted }}>{PEOPLE.length} in the draw</span>
      </div>

      <div style={{ marginTop: 12, border: `1px solid ${t.line}`, borderRadius: 10, overflow: "hidden" }}>
        {PEOPLE.map((p, i) => {
          const target = PEOPLE[map[i]];
          const show = drawn && peek === i;
          return (
            <div key={p.name} style={{ display: "flex", alignItems: "center", gap: 9, padding: "8px 10px", borderTop: i ? `1px solid ${t.line}` : 0, background: show ? `${t.accent}0c` : t.bg }}>
              {avatar(p, 24)}
              <span style={{ fontSize: 11.5, fontWeight: 550, width: 44 }}>{p.name}</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={t.muted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
              {drawn ? (
                <button
                  aria-label={show ? `Hide who ${p.name} drew` : `Reveal who ${p.name} drew`}
                  onClick={() => setPeek(show ? null : i)}
                  style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6, height: 24, padding: "0 9px", borderRadius: 6, border: `1px solid ${show ? `${t.accent}55` : t.line}`, background: show ? "transparent" : t.panel, color: show ? t.ink : t.muted, fontSize: 10.5, fontFamily: "inherit", cursor: "pointer", minWidth: 76, justifyContent: "center" }}
                >
                  {show ? (
                    <>
                      {avatar(target, 14)}
                      <b>{target.name}</b>
                    </>
                  ) : (
                    "Reveal"
                  )}
                </button>
              ) : (
                <span style={{ marginLeft: "auto", fontSize: 10.5, color: t.muted }}>Not drawn yet</span>
              )}
            </div>
          );
        })}
      </div>

      <button
        onClick={draw}
        aria-label={drawn ? "Re-draw names" : "Draw names"}
        style={{ marginTop: 12, width: "100%", height: 34, border: 0, borderRadius: 8, background: t.ink, color: t.bg, fontSize: 11.5, fontWeight: 550, fontFamily: "inherit", cursor: "pointer" }}
      >
        {drawn ? "Re-draw names" : "Draw names"}
      </button>
      <div style={{ marginTop: 8, textAlign: "center", fontSize: 10.5, color: t.muted }}>
        {drawn ? "Tap Reveal to peek. Only you should look." : "Nobody can draw their own name."}
      </div>
    </div>
  );
}
