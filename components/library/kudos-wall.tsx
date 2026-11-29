"use client";

// Kudos Wall — single file, no dependencies besides React 18+.
// Copy this file into your app as components/kudos-wall.tsx and render <KudosWall />.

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

const PEOPLE = [
  { id: "maya", initials: "M", name: "Maya", shift: 0 },
  { id: "leo", initials: "L", name: "Leo", shift: 16 },
  { id: "noor", initials: "N", name: "Noor", shift: 28 },
  { id: "sam", initials: "S", name: "Sam", shift: 8 },
];

const KINDS = ["Craft", "Ships it", "Kindness", "Ownership"] as const;
type Kind = (typeof KINDS)[number];

type Card = { id: string; to: string; toInit: string; from: string; kind: Kind; body: string; plus: number; shift: number };

const SEED: Card[] = [
  { id: "c1", to: "Noor", toInit: "N", from: "Leo", kind: "Ships it", body: "Zero-downtime deploy on a Friday. Legend.", plus: 6, shift: 20 },
  { id: "c2", to: "Maya", toInit: "M", from: "Sam", kind: "Craft", body: "That podium glow? Chef's kiss.", plus: 4, shift: 0 },
];

function KindIcon({ kind, color }: { kind: Kind; color: string }) {
  const p = { width: 10, height: 10, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: 2, strokeLinecap: "round" as const, "aria-hidden": true };
  if (kind === "Craft") return <svg {...p}><path d="m12 3 2 6 6 .5-4.6 4 1.6 6L12 16l-5 3.5 1.6-6L4 9.5 10 9 12 3Z" /></svg>;
  if (kind === "Ships it") return <svg {...p}><path d="M12 19V6M12 6l4 4M12 6 8 10" /></svg>;
  if (kind === "Kindness") return <svg {...p}><path d="M12 19s-6-3.6-6-8a3.4 3.4 0 0 1 6-2 3.4 3.4 0 0 1 6 2c0 4.4-6 8-6 8Z" /></svg>;
  return <svg {...p}><path d="M12 3 5 6v6c0 4.5 3 7 7 9 4-2 7-4.5 7-9V6l-7-3Z" /></svg>;
}

export default function KudosWall({
  theme = "dark",
  accent = { h: 17, s: 0.84, v: 0.98 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100, alpha?: number) =>
    alpha === undefined ? `hsl(${accent.h} ${s}% ${l}%)` : `hsl(${accent.h} ${s}% ${l}% / ${alpha})`;
  const onAccent = t.dark ? "#0a0a0a" : "#ffffff";
  const [who, setWho] = useState("maya");
  const [kind, setKind] = useState<Kind>("Craft");
  const [text, setText] = useState("");
  const [cards, setCards] = useState(SEED);
  const [sent, setSent] = useState(0);
  const person = PEOPLE.find((p) => p.id === who) ?? PEOPLE[0];

  function send() {
    const body = text.trim();
    if (!body) return;
    setCards((list) => [{ id: `n${list.length}`, to: person.name, toInit: person.initials, from: "You", kind, body, plus: 0, shift: person.shift }, ...list]);
    setText("");
    setSent((n) => n + 1);
  }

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
        <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(80% 40% at 20% 0%, ${A(66, accent.s * 100, 0.1)}, transparent 60%)` }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden><path d="M12 3s4.5 3.2 4.5 7.2A4.5 4.5 0 1 1 8 11c0-1.6 1.2-2.6 1.6-4.2C10.4 8 12 8.2 12 3Z" /></svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Give kudos</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>{2 + sent} THIS WEEK</span>
      </div>

      <div style={{ position: "relative", marginTop: 12, padding: 10, borderRadius: 12, background: t.sunken, border: `1px solid ${t.line}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>TO</span>
          {PEOPLE.map((p) => {
            const on = p.id === who;
            return (
              <button key={p.id} type="button" onClick={() => setWho(p.id)} aria-pressed={on} style={{ border: 0, background: "transparent", padding: 0, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4, color: t.ink, font: "inherit", fontSize: 11 }}>
                <span style={{ width: 20, height: 20, borderRadius: "50%", background: A(t.dark ? 62 : 48, Math.max(42, accent.s * 100 - p.shift)), color: onAccent, display: "grid", placeItems: "center", fontSize: 8, fontWeight: 750, boxShadow: on ? `0 0 0 2px ${t.bg}, 0 0 0 3.5px ${t.accent}` : "none" }}>{p.initials}</span>
                {p.name}
              </button>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
          {KINDS.map((k) => {
            const on = kind === k;
            return (
              <button key={k} type="button" onClick={() => setKind(k)} aria-pressed={on} style={{ height: 24, padding: "0 8px", borderRadius: 999, border: on ? "none" : `1px solid ${t.line}`, background: on ? t.accent : "transparent", color: on ? onAccent : t.ink2, font: "inherit", fontSize: 10.5, fontWeight: 620, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4 }}>
                <KindIcon kind={k} color={on ? onAccent : t.accent} />
                {k}
              </button>
            );
          })}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          style={{ display: "flex", gap: 6, marginTop: 8 }}
        >
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder={`Say thanks to ${person.name}...`} aria-label="Kudos message" style={{ flex: 1, height: 32, borderRadius: 8, border: `1px solid ${t.line}`, background: t.bg, color: t.ink, font: "inherit", fontSize: 12, padding: "0 10px", outline: "none" }} />
          <button type="submit" style={{ height: 32, padding: "0 10px", borderRadius: 8, border: 0, background: "transparent", color: text.trim() ? t.accent : t.muted, font: "inherit", fontSize: 12, fontWeight: 650, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4 }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="m5 12 14-7-4 16-3.2-6.2L5 12Z" /></svg>
            Send
          </button>
        </form>
      </div>

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 10 }}>
        {cards.slice(0, 4).map((card) => (
          <div key={card.id} style={{ borderRadius: 12, border: `1px solid ${t.line}`, background: t.sunken, padding: 10, minHeight: 108, display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11 }}>
              <span style={{ width: 18, height: 18, borderRadius: "50%", background: A(t.dark ? 60 : 48, Math.max(40, accent.s * 100 - card.shift)), color: onAccent, display: "grid", placeItems: "center", fontSize: 8, fontWeight: 750 }}>{card.toInit}</span>
              <b style={{ fontWeight: 650 }}>{card.to}</b>
              <span style={{ color: t.muted }}>from {card.from}</span>
            </div>
            <div style={{ marginTop: 6, display: "inline-flex", alignItems: "center", gap: 4, color: t.accent, fontSize: 10.5, fontWeight: 640 }}>
              <KindIcon kind={card.kind} color={t.accent} />
              {card.kind}
            </div>
            <div style={{ marginTop: 6, fontSize: 12, lineHeight: 1.4, fontWeight: 600 }}>{card.body}</div>
            <button
              type="button"
              onClick={() => setCards((list) => list.map((c) => (c.id === card.id ? { ...c, plus: c.plus + 1 } : c)))}
              style={{ marginTop: "auto", alignSelf: "flex-start", border: 0, background: "transparent", color: t.muted, font: "inherit", fontSize: 11, cursor: "pointer", padding: "8px 0 0" }}
            >
              + {card.plus}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
