"use client";

// Split Expenses — single file, no dependencies besides React 18+.
// Copy this file into your app as components/split-expenses.tsx and render <SplitExpenses />.

import { useState } from "react";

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
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

type Person = { id: string; ini: string; bal: number };
type Expense = { id: number; title: string; note: string; amount: number; icon: "tag" | "cart" | "home" };

const PEOPLE: Person[] = [
  { id: "you", ini: "You", bal: -121 },
  { id: "al", ini: "AL", bal: 447 },
  { id: "bo", ini: "BO", bal: -73 },
  { id: "cp", ini: "CP", bal: -253 },
];

const BILLS: Expense[] = [
  { id: 1, title: "Ski rental", note: "Ben paid · split 3 ways", amount: 180, icon: "tag" },
  { id: 2, title: "Groceries", note: "You paid · split 4 ways", amount: 132, icon: "cart" },
  { id: 3, title: "Cabin booking", note: "Ava paid · split 4 ways", amount: 640, icon: "home" },
];

export default function SplitExpenses({
  theme = "dark",
  accent = { h: 149, s: 0.77, v: 0.87 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const on = t.dark ? "#042014" : "#fff";
  const [people, setPeople] = useState<Person[]>(PEOPLE);
  const [bills, setBills] = useState<Expense[]>(BILLS);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [settled, setSettled] = useState(false);

  const you = people.find((p) => p.id === "you") ?? people[0];
  const spent = bills.reduce((s, b) => s + b.amount, 0);
  const max = Math.max(...people.map((p) => Math.abs(p.bal)), 1);

  const add = () => {
    const n = Math.round(Number(amount));
    const name = title.trim();
    if (!name || !n) return;
    const share = Math.round(n / 4);
    setBills((rows) => [...rows, { id: Date.now(), title: name, note: "You paid · split 4 ways", amount: n, icon: "cart" }]);
    setPeople((rows) =>
      rows.map((p) => (p.id === "you" ? { ...p, bal: p.bal + (n - share) } : { ...p, bal: p.bal - share })),
    );
    setTitle("");
    setAmount("");
    setAdding(false);
    setSettled(false);
  };

  const settle = () => {
    setPeople((rows) => rows.map((p) => ({ ...p, bal: 0 })));
    setSettled(true);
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
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(90% 50% at 80% 0%, ${t.accent}16, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
          <path d="M3 18 9 8l4 6 3-4 5 8H3z" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Ski weekend</span>
        <span style={{ marginLeft: "auto", display: "flex" }}>
          {people.map((p, i) => (
            <span
              key={p.id}
              style={{
                width: 20,
                height: 20,
                marginLeft: i ? -6 : 0,
                borderRadius: "50%",
                background: t.accent,
                color: on,
                fontSize: p.ini === "You" ? 7 : 7.5,
                fontWeight: 750,
                display: "grid",
                placeItems: "center",
                boxShadow: `0 0 0 2px ${t.bg}`,
                position: "relative",
              }}
            >
              {p.ini === "You" ? "Y" : p.ini}
              <span style={{ position: "absolute", right: -1, bottom: -1, width: 6, height: 6, borderRadius: "50%", background: t.ok, boxShadow: `0 0 0 1.5px ${t.bg}` }} />
            </span>
          ))}
        </span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 8, marginTop: 10 }}>
        <span style={{ fontFamily: MONO, fontSize: 32, fontWeight: 600, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums" }}>
          ${Math.abs(you.bal)}
        </span>
        <span style={{ fontSize: 13, color: you.bal < 0 ? t.bad : t.ok }}>{you.bal < 0 ? "you owe" : you.bal > 0 ? "you are owed" : "settled"}</span>
      </div>
      <div style={{ position: "relative", marginTop: 2, fontSize: 11, color: t.muted }}>
        ${spent.toLocaleString()} spent · {bills.length} expenses
      </div>

      <div style={{ position: "relative", marginTop: 14, display: "flex", flexDirection: "column", gap: 8 }}>
        {people.map((p) => {
          const w = (Math.abs(p.bal) / max) * 46;
          const pos = p.bal >= 0;
          return (
            <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: "50%",
                  background: shadeLite(t.accent, t.dark),
                  color: on,
                  fontSize: p.ini === "You" ? 8 : 9,
                  fontWeight: 750,
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                }}
              >
                {p.ini === "You" ? "Y" : p.ini}
              </span>
              <div style={{ flex: 1, height: 10, position: "relative" }}>
                <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 1, background: t.lineStrong }} />
                {p.bal !== 0 && (
                  <div
                    style={{
                      position: "absolute",
                      top: 2,
                      height: 6,
                      borderRadius: 3,
                      width: `${w}%`,
                      left: pos ? "50%" : undefined,
                      right: pos ? undefined : "50%",
                      background: pos ? t.accent : t.bad,
                      boxShadow: pos ? t.accentGlow : "none",
                    }}
                  />
                )}
              </div>
              <span style={{ width: 52, textAlign: "right", fontFamily: MONO, fontSize: 11.5, fontWeight: 650, color: pos ? t.ok : t.bad, fontVariantNumeric: "tabular-nums" }}>
                {pos ? "+" : "−"}${Math.abs(p.bal)}
              </span>
            </div>
          );
        })}
      </div>

      <div style={{ position: "relative", marginTop: 12, borderTop: `1px solid ${t.line}` }}>
        {bills.map((b) => (
          <div key={b.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0", borderBottom: `1px solid ${t.line}` }}>
            <span style={{ width: 26, height: 26, borderRadius: 7, background: t.raised, color: t.ink2, display: "grid", placeItems: "center" }}>
              <BillIcon name={b.icon} />
            </span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ display: "block", fontSize: 12.5, fontWeight: 600 }}>{b.title}</span>
              <span style={{ display: "block", fontSize: 10, color: t.muted, marginTop: 1 }}>{b.note}</span>
            </span>
            <span style={{ fontFamily: MONO, fontSize: 12.5, fontWeight: 650, fontVariantNumeric: "tabular-nums" }}>${b.amount}</span>
          </div>
        ))}
      </div>

      {adding && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            add();
          }}
          style={{ position: "relative", display: "flex", gap: 6, marginTop: 10 }}
        >
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What for?"
            aria-label="Expense name"
            style={field(t)}
          />
          <input
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^\d]/g, ""))}
            placeholder="$"
            aria-label="Amount"
            inputMode="numeric"
            style={{ ...field(t), width: 64, flex: "none" }}
          />
          <button type="submit" style={{ border: 0, borderRadius: 8, background: t.accent, color: on, font: "inherit", fontSize: 11, fontWeight: 700, padding: "0 10px", cursor: "pointer" }}>
            Add
          </button>
        </form>
      )}

      <div style={{ position: "relative", display: "flex", gap: 8, marginTop: 12 }}>
        <button
          onClick={() => setAdding((v) => !v)}
          style={{
            flex: 1,
            borderRadius: 8,
            border: `1px solid ${t.line}`,
            background: "transparent",
            color: t.ink,
            font: "inherit",
            fontSize: 12,
            fontWeight: 600,
            padding: "9px 8px",
            cursor: "pointer",
          }}
        >
          + Add expense
        </button>
        <button
          onClick={settle}
          style={{
            flex: 1.15,
            border: 0,
            borderRadius: 8,
            background: settled ? t.raised : t.accent,
            color: settled ? t.ink2 : on,
            font: "inherit",
            fontSize: 12.5,
            fontWeight: 700,
            padding: "9px 8px",
            cursor: "pointer",
            boxShadow: settled ? "none" : t.accentGlow,
            display: "inline-flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 6,
          }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M7 7h11M16 4l3 3-3 3M17 17H6M8 14l-3 3 3 3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {settled ? "Settled" : "Settle up"}
        </button>
      </div>
    </div>
  );
}

function shadeLite(accent: string, dark: boolean) {
  return dark ? accent : accent;
}

function field(t: ReturnType<typeof kit>) {
  return {
    flex: 1,
    minWidth: 0,
    borderRadius: 8,
    border: `1px solid ${t.line}`,
    background: t.sunken,
    color: t.ink,
    font: "inherit",
    fontSize: 12,
    padding: "7px 8px",
    outline: "none",
  } as const;
}

function BillIcon({ name }: { name: Expense["icon"] }) {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      {name === "tag" && <path d="M3 12V4h8l10 10-8 8L3 12z" />}
      {name === "cart" && (
        <>
          <path d="M4 5h2l2 11h10l2-7H8" />
          <circle cx="9" cy="20" r="1.2" fill="currentColor" />
          <circle cx="17" cy="20" r="1.2" fill="currentColor" />
        </>
      )}
      {name === "home" && <path d="M4 11 12 4l8 7v8H4v-8z" />}
    </svg>
  );
}
