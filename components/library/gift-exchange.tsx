"use client";

// Gift Exchange — single file, no dependencies besides React 18+.
// Copy this file into your app as components/gift-exchange.tsx and render <GiftExchange />.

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

type Person = { name: string; hue: number };

const PEOPLE: Person[] = [
  { name: "Hana", hue: 328 },
  { name: "Idris", hue: 212 },
  { name: "Jules", hue: 150 },
  { name: "Kemi", hue: 36 },
  { name: "Leo", hue: 268 },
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
        <div style={{ fontSize: 12.5, fontWeight: 600 }}>Secret Santa 🎁</div>
        <span style={{ marginLeft: "auto", fontSize: 9.5, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>$25 limit · Dec 19</span>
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
              <span style={{ color: t.muted, fontSize: 11 }}>→</span>
              {drawn ? (
                <button
                  aria-label={show ? `Hide who ${p.name} drew` : `Reveal who ${p.name} drew`}
                  onClick={() => setPeek(show ? null : i)}
                  style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6, height: 24, padding: "0 9px", borderRadius: 999, border: `1px solid ${show ? `${t.accent}55` : t.line}`, background: show ? "transparent" : t.panel, color: show ? t.ink : t.muted, fontSize: 10.5, fontFamily: show ? "inherit" : MONO, cursor: "pointer", minWidth: 76, justifyContent: "center" }}
                >
                  {show ? (
                    <>
                      {avatar(target, 14)}
                      <b>{target.name}</b>
                    </>
                  ) : (
                    "•••• reveal"
                  )}
                </button>
              ) : (
                <span style={{ marginLeft: "auto", fontSize: 10, fontFamily: MONO, color: t.muted }}>not drawn</span>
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
      <div style={{ marginTop: 8, textAlign: "center", fontSize: 9.5, color: t.muted, fontFamily: MONO }}>
        {drawn ? "tap a pill to peek — only you should look" : "nobody can draw themselves"}
      </div>
    </div>
  );
}
