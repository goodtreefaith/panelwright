"use client";

// Seat Picker — single file, no dependencies besides React 18+.
// Copy this file into your app as components/seat-picker.tsx and render <SeatPicker />.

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

const ROWS: string[] = ["A", "B", "C", "D", "E", "F", "G"];
const PER_SIDE = 5;
const MAX_PICK = 4;
const PRICES: Record<string, number> = { A: 78, B: 78, C: 64, D: 64, E: 52, F: 52, G: 42 };
const TAKEN = new Set<string>([
  "A3", "A4", "A7", "B2", "B3", "B6", "B7", "B8", "C5", "C6", "D1", "D2", "D9", "D10",
  "E4", "E5", "E6", "E7", "F2", "F8", "G1", "G3", "G10",
]);

export default function SeatPicker({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [picked, setPicked] = useState<string[]>(["D5", "D6"]);

  const toggle = (id: string) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= MAX_PICK ? p : [...p, id]));
  const total = picked.reduce((a, id) => a + (PRICES[id[0]] ?? 0), 0);
  const left = ROWS.length * PER_SIDE * 2 - TAKEN.size;

  const seat = (id: string) => {
    const isTaken = TAKEN.has(id);
    const isPicked = picked.includes(id);
    const bg = isTaken ? t.line : isPicked ? t.accent : t.panel;
    return (
      <button
        key={id}
        aria-label={`Seat ${id}${isTaken ? ", taken" : isPicked ? ", selected" : ", available"}`}
        aria-pressed={isPicked}
        disabled={isTaken}
        onClick={() => toggle(id)}
        style={{
          width: 20,
          height: 20,
          padding: 0,
          borderRadius: "6px 6px 3px 3px",
          border: `1px solid ${isPicked ? t.accent : isTaken ? "transparent" : t.line}`,
          background: bg,
          color: isPicked ? t.bg : t.muted,
          fontSize: 7.5,
          fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
          cursor: isTaken ? "not-allowed" : "pointer",
          opacity: isTaken ? 0.55 : 1,
          transform: isPicked ? "translateY(-1px)" : "none",
          transition: "background 0.12s ease, transform 0.12s ease",
        }}
      >
        {isTaken ? (
          ""
        ) : isPicked ? (
          <svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: "block", margin: "0 auto" }}>
            <path d="M3 8.5 L6.5 12 L13 4.5" />
          </svg>
        ) : (
          id.slice(1)
        )}
      </button>
    );
  };

  const legend = (label: string, color: string, border: string) => (
    <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 10.5, color: t.ink2 }}>
      <span style={{ width: 10, height: 10, borderRadius: "3px 3px 2px 2px", background: color, border: `1px solid ${border}` }} />
      {label}
    </span>
  );

  return (
    <div
      style={{
        width: 344,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>Choose seats</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontVariantNumeric: "tabular-nums" }}>
          {left} left · max {MAX_PICK}
        </span>
      </div>

      <div style={{ marginTop: 12 }}>
        <svg width="100%" height="22" viewBox="0 0 310 22" preserveAspectRatio="none" style={{ display: "block" }}>
          <path d="M20 18 Q155 -2 290 18" fill="none" stroke={t.muted} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
        <div style={{ textAlign: "center", fontSize: 9, letterSpacing: "0.2em", textTransform: "uppercase", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', color: t.muted, marginTop: -2 }}>
          Stage
        </div>
      </div>

      <div style={{ display: "grid", gap: 5, marginTop: 10, justifyContent: "center" }}>
        {ROWS.map((r) => (
          <div key={r} style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{ width: 12, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 9, color: t.muted }}>{r}</span>
            <div style={{ display: "flex", gap: 4 }}>{Array.from({ length: PER_SIDE }, (_, i) => seat(`${r}${i + 1}`))}</div>
            <div style={{ width: 14 }} />
            <div style={{ display: "flex", gap: 4 }}>{Array.from({ length: PER_SIDE }, (_, i) => seat(`${r}${i + 1 + PER_SIDE}`))}</div>
            <span style={{ width: 24, textAlign: "right", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 9, color: t.muted }}>${PRICES[r]}</span>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 14, marginTop: 14 }}>
        {legend("Available", t.panel, t.line)}
        {legend("Selected", t.accent, t.accent)}
        {legend("Taken", t.line, "transparent")}
      </div>

      <div style={{ display: "flex", alignItems: "center", marginTop: 12, paddingTop: 12, borderTop: `1px solid ${t.line}` }}>
        <div>
          <div style={{ fontSize: 11.5, color: t.ink2, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>{picked.length ? [...picked].sort().join(", ") : "No seats selected"}</div>
          <div style={{ fontSize: 18, fontWeight: 600, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums" }}>${total}</div>
        </div>
        <button
          aria-label="Continue to checkout"
          disabled={picked.length === 0}
          style={{
            marginLeft: "auto",
            height: 34,
            padding: "0 16px",
            borderRadius: 8,
            border: "none",
            background: t.accent,
            color: t.bg,
            fontSize: 12,
            fontWeight: 600,
            cursor: picked.length ? "pointer" : "default",
            opacity: picked.length ? 1 : 0.4,
            fontFamily: "inherit",
          }}
        >
          Continue
        </button>
      </div>
    </div>
  );
}
