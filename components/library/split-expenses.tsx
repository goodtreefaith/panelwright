"use client";

// Split Expenses — single file, no dependencies besides React 18+.
// Copy this file into your app as components/split-expenses.tsx and render <SplitExpenses />.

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

type Person = { id: string; name: string; hue: number; paid: number; items: string };

const PEOPLE: Person[] = [
  { id: "m", name: "Maya", hue: 328, paid: 212.4, items: "Dinner · tip" },
  { id: "j", name: "Jonas", hue: 212, paid: 0, items: "Wine · dessert" },
  { id: "p", name: "Priya", hue: 150, paid: 0, items: "Mains" },
  { id: "d", name: "Dan", hue: 36, paid: 0, items: "Mains · cab" },
];

const TOTAL = 212.4;
const money = (n: number) => `$${n.toFixed(2)}`;

export default function SplitExpenses({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [even, setEven] = useState(true);
  const [settled, setSettled] = useState<Record<string, boolean>>({});

  const weights: Record<string, number> = even ? { m: 1, j: 1, p: 1, d: 1 } : { m: 1.3, j: 1.1, p: 0.8, d: 0.8 };
  const wsum = Object.values(weights).reduce((a, b) => a + b, 0) || 1;
  const share = (p: Person) => (TOTAL * weights[p.id]) / wsum;

  const owing = PEOPLE.filter((p) => p.paid === 0);
  const outstanding = owing.reduce((n, p) => n + (settled[p.id] ? 0 : share(p)), 0);
  const allDone = owing.every((p) => settled[p.id]);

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
      <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
        <div style={{ fontSize: 12.5, fontWeight: 600 }}>Nobu dinner · Nov 22</div>
        <span style={{ marginLeft: "auto", fontSize: 10, fontFamily: MONO, color: t.muted }}>paid by Maya</span>
      </div>
      <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontFamily: MONO, fontVariantNumeric: "tabular-nums", marginTop: 6 }}>{money(TOTAL)}</div>

      <div style={{ display: "flex", gap: 2, padding: 2, marginTop: 10, border: `1px solid ${t.line}`, borderRadius: 8, background: t.panel }}>
        {[
          { v: true, label: "Split evenly" },
          { v: false, label: "By items" },
        ].map((o) => (
          <button
            key={o.label}
            aria-label={o.label}
            onClick={() => setEven(o.v)}
            style={{ flex: 1, border: 0, borderRadius: 6, padding: "5px 0", fontSize: 10.5, fontWeight: 550, fontFamily: "inherit", cursor: "pointer", background: even === o.v ? t.bg : "transparent", color: even === o.v ? t.ink : t.muted, boxShadow: even === o.v ? `0 0 0 1px ${t.line}` : "none" }}
          >
            {o.label}
          </button>
        ))}
      </div>

      <div style={{ marginTop: 8 }}>
        {PEOPLE.map((p) => {
          const payer = p.paid > 0;
          const done = payer || !!settled[p.id];
          return (
            <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 0", borderBottom: `1px solid ${t.line}` }}>
              <span style={{ width: 26, height: 26, borderRadius: 999, background: `hsl(${p.hue} 48% 52%)`, color: "#fff", display: "grid", placeItems: "center", fontSize: 10, fontWeight: 700, flexShrink: 0 }}>{p.name[0]}</span>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: 11.5, fontWeight: 550 }}>{p.name}</div>
                <div style={{ fontSize: 9.5, color: t.muted, fontFamily: MONO }}>{even ? "equal share" : p.items}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 12, fontWeight: 600, fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: done ? t.muted : t.ink, textDecoration: settled[p.id] ? "line-through" : "none" }}>{money(share(p))}</div>
                <div style={{ fontSize: 9, fontFamily: MONO, color: payer ? t.ok : done ? t.ok : t.warn }}>{payer ? "paid" : done ? "settled" : "owes Maya"}</div>
              </div>
            </div>
          );
        })}
      </div>

      <button
        onClick={() => setSettled(allDone ? {} : Object.fromEntries(owing.map((p) => [p.id, true])))}
        aria-label={allDone ? "Reopen split" : "Settle up"}
        style={{ marginTop: 12, width: "100%", height: 34, border: 0, borderRadius: 8, background: allDone ? t.ok : t.ink, color: allDone ? "#fff" : t.bg, fontSize: 11.5, fontWeight: 550, fontFamily: "inherit", cursor: "pointer", transition: "background .15s" }}
      >
        {allDone ? "✓ All settled · tap to reopen" : `Settle up ${money(outstanding)}`}
      </button>
    </div>
  );
}
