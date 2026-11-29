"use client";

// Group Availability — single file, no dependencies besides React 18+.
// Copy this file into your app as components/group-availability.tsx and render <GroupAvailability />.

import { useRef, useState } from "react";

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

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const HOURS = ["9a", "10a", "11a", "12p", "1p", "2p", "3p", "4p", "5p"];
const FACES = ["AS", "BC", "CW", "DV"];

// Others already free, out of 4. You is the fifth.
const BASE: number[][] = [
  [1, 1, 2, 1, 2],
  [1, 2, 1, 2, 1],
  [2, 1, 2, 2, 1],
  [1, 2, 1, 1, 2],
  [2, 1, 2, 1, 1],
  [1, 2, 4, 1, 2],
  [1, 2, 4, 2, 1],
  [2, 1, 2, 1, 2],
  [1, 2, 1, 2, 1],
];

const YOU0: boolean[][] = [
  [false, false, false, false, false],
  [false, false, false, true, false],
  [false, false, false, true, false],
  [false, false, false, false, false],
  [false, false, false, false, false],
  [false, false, true, false, false],
  [false, true, true, false, false],
  [false, false, false, false, false],
  [false, false, false, false, false],
];

export default function GroupAvailability({
  theme = "dark",
  accent = { h: 41, s: 0.85, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100, alpha?: number) =>
    alpha === undefined ? `hsl(${accent.h} ${s}% ${l}%)` : `hsl(${accent.h} ${s}% ${l}% / ${alpha})`;
  const onAccent = t.dark ? "#0a0a0a" : "#ffffff";
  const [you, setYou] = useState(YOU0);
  const [proposed, setProposed] = useState(false);
  const paint = useRef<"on" | "off" | null>(null);

  function setCell(r: number, c: number, value: boolean) {
    setYou((grid) => grid.map((row, ri) => (ri === r ? row.map((cell, ci) => (ci === c ? value : cell)) : row)));
    setProposed(false);
  }

  let bestR = 0;
  let bestC = 2;
  let bestN = 0;
  you.forEach((row, r) => {
    row.forEach((cell, c) => {
      const n = (BASE[r]?.[c] ?? 0) + (cell ? 1 : 0);
      if (n > bestN) {
        bestN = n;
        bestR = r;
        bestC = c;
      }
    });
  });

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 14,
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
        <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(80% 40% at 50% 110%, ${A(62, accent.s * 100, 0.12)}, transparent 70%)` }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /></svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Team dinner</span>
        <div style={{ marginLeft: "auto", display: "flex" }}>
          {FACES.map((f, i) => (
            <span key={f} style={{ width: 22, height: 22, borderRadius: "50%", marginLeft: i === 0 ? 0 : -6, background: A(t.dark ? 64 - i * 4 : 50), color: onAccent, border: `2px solid ${t.bg}`, boxSizing: "border-box", display: "grid", placeItems: "center", fontSize: 7.5, fontWeight: 750 }}>{f}</span>
          ))}
        </div>
      </div>
      <div style={{ position: "relative", marginTop: 4, fontSize: 11, color: t.muted }}>Drag across the grid to mark when you’re free</div>

      <div
        style={{ position: "relative", marginTop: 10, userSelect: "none", touchAction: "none" }}
        onPointerLeave={() => { paint.current = null; }}
        onPointerUp={() => { paint.current = null; }}
      >
        <div style={{ display: "grid", gridTemplateColumns: "28px repeat(5, 1fr)", gap: 4, alignItems: "center" }}>
          <span />
          {DAYS.map((d) => <span key={d} style={{ textAlign: "center", fontSize: 10, color: t.muted }}>{d}</span>)}
          {HOURS.map((hour, r) => (
            <div key={hour} style={{ display: "contents" }}>
              <span style={{ fontSize: 9.5, color: t.muted }}>{hour}</span>
              {DAYS.map((day, c) => {
                const mine = you[r]?.[c] ?? false;
                const n = (BASE[r]?.[c] ?? 0) + (mine ? 1 : 0);
                const full = n >= 5;
                const hot = r === bestR && c === bestC;
                return (
                  <button
                    key={day + hour}
                    type="button"
                    aria-label={`${day} ${hour}, ${n} of 5 free${mine ? ", including you" : ""}`}
                    aria-pressed={mine}
                    onPointerDown={() => {
                      paint.current = mine ? "off" : "on";
                      setCell(r, c, paint.current === "on");
                    }}
                    onPointerEnter={() => {
                      if (paint.current) setCell(r, c, paint.current === "on");
                    }}
                    style={{
                      height: 16,
                      borderRadius: 4,
                      border: mine && !full ? `1px solid ${t.lineStrong}` : "1px solid transparent",
                      background: full ? t.accent : n >= 3 ? A(t.dark ? 36 : 80, 40) : t.raised,
                      boxShadow: full && hot ? `0 0 10px ${A(62, accent.s * 100, 0.55)}` : "none",
                      cursor: "pointer",
                      padding: 0,
                      position: "relative",
                    }}
                  >
                    {hot && (
                      <svg width="9" height="9" viewBox="0 0 24 24" aria-hidden style={{ position: "absolute", left: "50%", top: -8, transform: "translateX(-50%)" }}>
                        <path d="m4 16 2.2-7L12 12l5.8-3L20 16H4Z" fill={t.accent} />
                      </svg>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8, marginTop: 10, fontSize: 10, color: t.muted }}>
        <span>Fewer</span>
        {[0.25, 0.4, 0.6, 0.8, 1].map((o) => (
          <span key={o} style={{ width: 14, height: 6, borderRadius: 2, background: t.accent, opacity: o }} />
        ))}
        <span>All 5</span>
        <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 4 }}>
          <span style={{ width: 12, height: 8, borderRadius: 2, border: `1px solid ${t.lineStrong}` }} />
          You
        </span>
      </div>

      <div style={{ position: "relative", marginTop: 10, display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", borderRadius: 12, background: `linear-gradient(90deg, ${A(t.dark ? 22 : 94)}, transparent)`, border: `1px solid ${t.line}` }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 650 }}>
            <svg width="11" height="11" viewBox="0 0 24 24" aria-hidden><path d="m4 16 2.2-7L12 12l5.8-3L20 16H4Z" fill={t.accent} /></svg>
            {proposed ? "Proposed" : "Best"}: {DAYS[bestC]} {HOURS[bestR].replace("a", "am").replace("p", "pm")}
          </div>
          <div style={{ fontSize: 10.5, color: t.ink2, marginTop: 2 }}>{bestN} of 5 free{bestN === 5 ? ", everyone" : ""}</div>
        </div>
        <button
          type="button"
          onClick={() => setProposed(true)}
          style={{
            marginLeft: "auto",
            height: 30,
            padding: "0 12px",
            borderRadius: 999,
            border: 0,
            background: t.accent,
            color: onAccent,
            font: "inherit",
            fontSize: 11.5,
            fontWeight: 700,
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            boxShadow: `0 0 12px ${A(62, accent.s * 100, 0.4)}`,
            flex: "0 0 auto",
          }}
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="m5 12 14-7-4 16-3.2-6.2L5 12Z" /></svg>
          {proposed ? "Sent" : "Propose best"}
        </button>
      </div>
    </div>
  );
}
