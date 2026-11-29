"use client";

// Seat Picker — single file, no dependencies besides React 18+.
// Copy this file into your app as components/seat-picker.tsx and render <SeatPicker />.

import { useState, type ReactNode } from "react";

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

type Cell = "s" | "p" | "t" | "w" | ".";
const ROWS = ["A", "B", "C", "D", "E", "F", "G"];
const MAP: Cell[][] = [
  ["s", "t", ".", "t", "t", "s", "t", "t", "s", ".", "t", "s"],
  ["t", "s", ".", "t", "s", "t", "t", "s", "t", ".", "s", "t"],
  ["s", "s", ".", "t", "s", "s", "s", "s", "s", ".", "s", "s"],
  ["s", "s", ".", "p", "p", "p", "p", "p", "s", ".", "s", "t"],
  ["s", "t", ".", "p", "p", "p", "p", "p", "p", ".", "s", "s"],
  ["t", "s", ".", "s", "t", "s", "t", "s", "s", ".", "t", "s"],
  ["w", "s", ".", "t", "t", "s", "s", "t", "t", ".", "s", "w"],
];
const PRICE = { s: 16, p: 24, w: 16, t: 0, ".": 0 };

function bestIds(party: number) {
  const scored: { id: string; score: number }[] = [];
  MAP.forEach((row, r) => {
    row.forEach((cell, c) => {
      if (cell === "t" || cell === ".") return;
      const score = (cell === "p" ? 30 : 0) + (8 - Math.abs(c - 5.5)) - r * 0.4;
      scored.push({ id: `${r}-${c}`, score });
    });
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, party).map((s) => s.id);
}

export default function SeatPicker({
  theme = "dark",
  accent = { h: 254, s: 0.58, v: 0.99 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [party, setParty] = useState(2);
  const [selected, setSelected] = useState<string[]>([]);
  const [booked, setBooked] = useState(false);

  const cost = selected.reduce((sum, id) => {
    const [r, c] = id.split("-").map(Number);
    const cell = MAP[r]?.[c] ?? "s";
    return sum + PRICE[cell];
  }, 0);
  const ready = selected.length === party && party > 0;
  const left = party - selected.length;

  const setPartyTo = (n: number) => {
    const next = Math.min(8, Math.max(1, n));
    setParty(next);
    setBooked(false);
    setSelected((sel) => sel.slice(0, next));
  };
  const toggle = (id: string) => {
    setBooked(false);
    setSelected((sel) => {
      if (sel.includes(id)) return sel.filter((s) => s !== id);
      if (sel.length >= party) return sel;
      return [...sel, id];
    });
  };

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
        position: "relative",
        overflow: "hidden",
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
      }}
    >
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "flex-start", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden style={{ marginTop: 2 }}>
          <rect x="3" y="4" width="18" height="14" rx="2" />
          <path d="M8 20h8" stroke={t.bg} strokeWidth="2" />
        </svg>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Starfall: Night Shift</div>
          <div style={{ marginTop: 2, fontSize: 10.5, color: t.muted }}>Today · 19:40 · Screen 4</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 2, padding: 2, borderRadius: 8, background: t.raised, border: `1px solid ${t.line}` }}>
          <button type="button" aria-label="Fewer seats" onClick={() => setPartyTo(party - 1)} style={step}>−</button>
          <span style={{ minWidth: 14, textAlign: "center", fontFamily: MONO, fontSize: 12 }}>{party}</span>
          <button type="button" aria-label="More seats" onClick={() => setPartyTo(party + 1)} style={step}>+</button>
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 12 }}>
        <svg width="100%" height="36" viewBox="0 0 320 36" aria-hidden>
          <path d="M36 30 Q160 -6 284 30" fill="none" stroke={t.accent} strokeWidth="7" opacity="0.28" />
          <path d="M36 30 Q160 -6 284 30" fill="none" stroke={t.accent} strokeWidth="2.5" />
        </svg>
        <div style={{ textAlign: "center", marginTop: -4, fontFamily: MONO, fontSize: 8, letterSpacing: "0.16em", color: t.muted }}>SCREEN</div>
      </div>

      <div style={{ position: "relative", display: "grid", gap: 4, marginTop: 8 }}>
        {MAP.map((row, r) => (
          <div key={ROWS[r]} style={{ display: "grid", gridTemplateColumns: "12px repeat(2, 1fr) 8px repeat(6, 1fr) 8px repeat(2, 1fr) 12px", gap: 3, alignItems: "center" }}>
            <span style={{ fontFamily: MONO, fontSize: 8, color: t.muted }}>{ROWS[r]}</span>
            {row.map((cell, c) => {
              if (cell === ".") return <span key={c} />;
              const id = `${r}-${c}`;
              const on = selected.includes(id);
              const taken = cell === "t";
              return (
                <button
                  key={c}
                  type="button"
                  disabled={taken}
                  aria-label={`${taken ? "Taken" : on ? "Selected" : "Available"} seat ${ROWS[r]}${c + 1}`}
                  aria-pressed={on}
                  onClick={() => toggle(id)}
                  style={{
                    height: 16,
                    borderRadius: 4,
                    padding: 0,
                    cursor: taken ? "default" : "pointer",
                    border: on ? "none" : `1px solid ${cell === "p" ? t.accent : t.lineStrong}`,
                    background: on ? t.accent : taken ? "transparent" : t.raised,
                    boxShadow: on ? t.accentGlow : "none",
                    color: taken ? t.muted : "#141414",
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  {taken && <span style={{ fontSize: 8, lineHeight: 1 }}>×</span>}
                  {cell === "w" && !on && (
                    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke={t.ink2} strokeWidth="2" aria-hidden>
                      <circle cx="12" cy="5" r="2" />
                      <path d="M5 10h14M12 10v5l-4 6M12 15l4 6" />
                    </svg>
                  )}
                </button>
              );
            })}
            <span style={{ fontFamily: MONO, fontSize: 8, color: t.muted, textAlign: "right" }}>{ROWS[r]}</span>
          </div>
        ))}
      </div>

      <div style={{ position: "relative", display: "flex", justifyContent: "center", gap: 10, marginTop: 10, fontSize: 9, color: t.muted }}>
        <Legend swatch={<span style={{ width: 10, height: 8, borderRadius: 2, border: `1px solid ${t.lineStrong}`, background: t.raised }} />} label="Available" />
        <Legend swatch={<span style={{ width: 10, height: 8, borderRadius: 2, border: `1px solid ${t.accent}` }} />} label="Premium" />
        <Legend swatch={<span style={{ width: 10, height: 8, borderRadius: 2, background: t.accent }} />} label="Selected" />
        <Legend swatch={<span style={{ fontSize: 10, lineHeight: 1 }}>×</span>} label="Taken" />
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8, marginTop: 12 }}>
        <span style={{ flex: 1, fontSize: 12, color: t.ink2 }}>{ready ? `${party} seats ready` : `Pick ${party} seat${party === 1 ? "" : "s"}`}</span>
        <button
          type="button"
          aria-label="Best available seats"
          onClick={() => {
            setBooked(false);
            setSelected(bestIds(party));
          }}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            borderRadius: 999,
            border: `1px solid ${t.line}`,
            background: t.raised,
            color: t.ink,
            font: "inherit",
            fontSize: 11,
            padding: "6px 10px",
            cursor: "pointer",
          }}
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
            <path d="m12 2 2.2 6.6H21l-5.4 4 2 6.4L12 15.8 6.4 19l2-6.4L3 8.6h6.8L12 2Z" />
          </svg>
          Best available
        </button>
      </div>

      <button
        type="button"
        aria-label={booked ? "Seats booked" : ready ? `Confirm seats for $${cost}` : `Choose ${left} more seats`}
        disabled={!ready || booked}
        onClick={() => setBooked(true)}
        style={{
          position: "relative",
          width: "100%",
          marginTop: 8,
          height: 36,
          borderRadius: 10,
          border: `1px solid ${ready ? "transparent" : t.line}`,
          background: booked || ready ? t.accent : t.raised,
          color: booked || ready ? "#141414" : t.muted,
          font: "inherit",
          fontSize: 12.5,
          fontWeight: 650,
          cursor: ready && !booked ? "pointer" : "default",
          boxShadow: ready ? t.accentGlow : "none",
        }}
      >
        {booked ? "Booked" : ready ? `Confirm · $${cost}` : `Choose ${left} more seat${left === 1 ? "" : "s"}`}
      </button>
    </div>
  );
}

function Legend({ swatch, label }: { swatch: ReactNode; label: string }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
      {swatch}
      {label}
    </span>
  );
}

const step = {
  width: 20,
  height: 20,
  border: 0,
  borderRadius: 5,
  background: "transparent",
  color: "inherit",
  fontFamily: "inherit",
  fontSize: 13,
  cursor: "pointer",
} as const;
