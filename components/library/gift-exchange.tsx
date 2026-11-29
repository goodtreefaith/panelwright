"use client";

// Gift Exchange — single file, no dependencies besides React 18+.
// Copy this file into your app as components/gift-exchange.tsx and render <GiftExchange />.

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

type Person = { id: string; initials: string; name: string; you?: boolean; shift: number };

const SEED: Person[] = [
  { id: "you", initials: "Y", name: "You", you: true, shift: 0 },
  { id: "ava", initials: "AS", name: "Ava", shift: 14 },
  { id: "ben", initials: "BO", name: "Ben", shift: 26 },
  { id: "cleo", initials: "CP", name: "Cleo", shift: 8 },
  { id: "dev", initials: "DR", name: "Dev", shift: 18 },
];

const BUDGETS = [20, 30, 50, 75];

function daysUntil(iso: string) {
  const target = new Date(`${iso}T00:00:00Z`).getTime();
  const now = Date.UTC(2026, 10, 27);
  return Math.max(0, Math.round((target - now) / 86400000));
}

function shuffle<T>(list: T[]) {
  const next = [...list];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const a = next[i];
    const b = next[j];
    if (a && b) {
      next[i] = b;
      next[j] = a;
    }
  }
  return next;
}

export default function GiftExchange({
  theme = "dark",
  accent = { h: 18, s: 0.87, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100, alpha?: number) =>
    alpha === undefined ? `hsl(${accent.h} ${s}% ${l}%)` : `hsl(${accent.h} ${s}% ${l}% / ${alpha})`;
  const onAccent = t.dark ? "#0a0a0a" : "#ffffff";
  const [people, setPeople] = useState<Person[]>(SEED);
  const [name, setName] = useState("");
  const [budget, setBudget] = useState(30);
  const [date, setDate] = useState("2026-12-21");
  const [pairs, setPairs] = useState<{ from: string; to: string }[] | null>(null);
  const days = daysUntil(date);

  function add() {
    const trimmed = name.trim();
    if (!trimmed) return;
    const initials = trimmed.split(/\s+/).map((part) => part[0] ?? "").join("").slice(0, 2).toUpperCase() || "N";
    setPeople((list) => [...list, { id: `${trimmed}-${list.length}`, initials, name: trimmed, shift: list.length * 11 }]);
    setName("");
    setPairs(null);
  }

  function draw() {
    if (people.length < 2) return;
    const order = shuffle(people);
    const next = order.map((person, i) => {
      const target = order[(i + 1) % order.length];
      return { from: person.name, to: target ? target.name : person.name };
    });
    const you = next.find((pair) => pair.from === "You");
    const rest = next.filter((pair) => pair.from !== "You");
    setPairs(you ? [you, ...rest] : next);
  }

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
        <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(80% 40% at 50% 110%, ${A(62, accent.s * 100, 0.16)}, transparent 70%)` }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinejoin="round" aria-hidden>
          <rect x="4" y="10" width="16" height="10" rx="1.4" />
          <path d="M12 10v10M4 14h16" />
          <path d="M12 10c-2-4-6-4-6-1.5S10 10 12 10c2-4 6-4 6-1.5S14 10 12 10Z" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Studio gift swap</span>
        <span style={{ marginLeft: "auto", height: 18, padding: "0 7px", borderRadius: 999, background: t.accentSoft, color: t.accent, fontSize: 10, fontWeight: 650, display: "inline-flex", alignItems: "center" }}>{people.length} people</span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "flex-end", marginTop: 12 }}>
        <div>
          <div style={{ fontSize: 32, fontWeight: 620, letterSpacing: "-0.04em", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{days}</div>
          <div style={{ marginTop: 4, fontFamily: MONO, fontSize: 8.5, letterSpacing: "0.08em", color: t.muted }}>DAYS TO THE SWAP · {new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).toUpperCase()}</div>
        </div>
        <div style={{ marginLeft: "auto", textAlign: "right" }}>
          <div style={{ fontSize: 22, fontWeight: 650, letterSpacing: "-0.03em" }}>${budget}</div>
          <div style={{ fontFamily: MONO, fontSize: 8.5, letterSpacing: "0.12em", color: t.muted }}>BUDGET</div>
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", flexWrap: "wrap", gap: 6, marginTop: 14 }}>
        {people.map((p) => (
          <span key={p.id} style={{ display: "inline-flex", alignItems: "center", gap: 5, height: 24, padding: "0 6px 0 3px", borderRadius: 999, background: t.raised, border: `1px solid ${t.line}`, fontSize: 11 }}>
            <span style={{ width: 18, height: 18, borderRadius: "50%", background: A(t.dark ? 60 : 48, Math.max(42, accent.s * 100 - p.shift)), color: onAccent, display: "grid", placeItems: "center", fontSize: 7.5, fontWeight: 750 }}>{p.initials}</span>
            {p.name}
            {!p.you && (
              <button type="button" aria-label={`Remove ${p.name}`} onClick={() => { setPeople((list) => list.filter((x) => x.id !== p.id)); setPairs(null); }} style={{ border: 0, background: "transparent", color: t.muted, cursor: "pointer", padding: 0, fontSize: 12, lineHeight: 1 }}>×</button>
            )}
          </span>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
        style={{ position: "relative", display: "flex", gap: 6, marginTop: 8 }}
      >
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Add a name..." aria-label="Add a name" style={{ flex: 1, height: 32, borderRadius: 8, border: `1px solid ${t.line}`, background: t.sunken, color: t.ink, font: "inherit", fontSize: 12, padding: "0 10px", outline: "none" }} />
        <button type="submit" style={{ height: 32, padding: "0 10px", borderRadius: 8, border: `1px solid ${t.line}`, background: t.raised, color: t.ink, font: "inherit", fontSize: 12, cursor: "pointer" }}>+ Add</button>
      </form>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8, marginTop: 12 }}>
        <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted, width: 72 }}>BUDGET</span>
        <div style={{ display: "flex", gap: 4 }}>
          {BUDGETS.map((n) => {
            const on = budget === n;
            return (
              <button key={n} type="button" onClick={() => setBudget(n)} aria-pressed={on} style={{ height: 24, padding: "0 8px", borderRadius: 7, border: on ? "none" : `1px solid ${t.line}`, background: on ? t.accent : "transparent", color: on ? onAccent : t.ink2, font: "inherit", fontSize: 11, fontWeight: 650, cursor: "pointer" }}>${n}</button>
            );
          })}
        </div>
      </div>
      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
        <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted, width: 72 }}>SWAP DAY</span>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 28, padding: "0 8px", borderRadius: 8, border: `1px solid ${t.line}`, background: t.raised, color: t.ink }}>
          <input type="date" value={date} onChange={(e) => { setDate(e.target.value || date); setPairs(null); }} aria-label="Swap day" style={{ border: 0, background: "transparent", color: t.ink, font: "inherit", fontFamily: MONO, fontSize: 11, outline: "none", colorScheme: t.dark ? "dark" : "light" }} />
        </label>
      </div>

      {pairs && (
        <div style={{ position: "relative", marginTop: 10, display: "flex", flexDirection: "column", gap: 4 }}>
          {pairs.map((pair) => (
            <div key={pair.from} style={{ fontSize: 11.5, color: t.ink2 }}>
              <b style={{ color: pair.from === "You" ? t.accent : t.ink }}>{pair.from}</b> draws <b style={{ color: t.ink }}>{pair.to}</b>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={draw}
        disabled={people.length < 2}
        style={{
          position: "relative",
          marginTop: 14,
          width: "100%",
          height: 36,
          borderRadius: 10,
          border: 0,
          background: t.accent,
          color: onAccent,
          font: "inherit",
          fontSize: 13,
          fontWeight: 700,
          cursor: people.length < 2 ? "default" : "pointer",
          opacity: people.length < 2 ? 0.5 : 1,
          boxShadow: `0 0 18px ${A(62, accent.s * 100, 0.45)}`,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
        }}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M4 8h16M7 8c0-3 2.2-5 5-5" /><path d="M16 16H4M14 16c0 3-2 5-5 5" /></svg>
        Draw names
      </button>
    </div>
  );
}
