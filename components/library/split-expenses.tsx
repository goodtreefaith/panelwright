"use client";

// Split Expenses — single file, no dependencies besides React 18+.
// Copy this file into your app as components/split-expenses.tsx and render <SplitExpenses />.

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

type Person = { id: string; name: string; hue: number; paid: number; items: string };

const PEOPLE: Person[] = [
  { id: "m", name: "Maya", hue: 340, paid: 212.4, items: "Dinner and tip" },
  { id: "j", name: "Jonas", hue: 212, paid: 0, items: "Wine and dessert" },
  { id: "p", name: "Priya", hue: 150, paid: 0, items: "Mains" },
  { id: "d", name: "Dan", hue: 36, paid: 0, items: "Mains and cab" },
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
        <div style={{ fontSize: 12.5, fontWeight: 600 }}>Nobu dinner, Nov 22</div>
        <span style={{ marginLeft: "auto", fontSize: 10.5, color: t.muted }}>Paid by Maya</span>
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
                <div style={{ fontSize: 10.5, color: t.muted }}>{even ? "Equal share" : p.items}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 12, fontWeight: 600, fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: done ? t.muted : t.ink, textDecoration: settled[p.id] ? "line-through" : "none" }}>{money(share(p))}</div>
                <div style={{ fontSize: 10, color: payer ? t.ok : done ? t.ok : t.warn }}>{payer ? "paid" : done ? "settled" : "owes Maya"}</div>
              </div>
            </div>
          );
        })}
      </div>

      <button
        onClick={() => setSettled(allDone ? {} : Object.fromEntries(owing.map((p) => [p.id, true])))}
        aria-label={allDone ? "Reopen split" : "Settle up"}
        style={{ marginTop: 12, width: "100%", height: 34, border: 0, borderRadius: 8, background: allDone ? t.ok : t.ink, color: t.bg, fontSize: 11.5, fontWeight: 550, fontFamily: "inherit", cursor: "pointer", transition: "background .15s", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
      >
        {allDone && (
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        )}
        {allDone ? "All settled. Tap to reopen" : `Settle up ${money(outstanding)}`}
      </button>
    </div>
  );
}
