"use client";

// Celebrations — single file, no dependencies besides React 18+.
// Copy this file into your app as components/celebrations.tsx and render <Celebrations />.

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

type Person = {
  id: string;
  initials: string;
  name: string;
  title: string;
  when: string;
  turns: number;
  days: number;
  pct: number;
  signed: number;
  shift: number;
};

const PEOPLE: Person[] = [
  { id: "olivia", initials: "OB", name: "Olivia", title: "Olivia's birthday", when: "Mon, Nov 30", turns: 29, days: 3, pct: 99, signed: 6, shift: 0 },
  { id: "jonah", initials: "JK", name: "Jonah", title: "Jonah's birthday", when: "Tue, Dec 9", turns: 34, days: 9, pct: 86, signed: 4, shift: 18 },
  { id: "priya", initials: "PS", name: "Priya", title: "Priya's work anniversary", when: "Wed, Dec 17", turns: 4, days: 17, pct: 72, signed: 8, shift: 32 },
  { id: "marco", initials: "MP", name: "Marco", title: "Marco's birthday", when: "Sun, Dec 28", turns: 31, days: 28, pct: 54, signed: 2, shift: 10 },
  { id: "hana", initials: "HS", name: "Hana", title: "Hana's birthday", when: "Sat, Jan 10", turns: 27, days: 41, pct: 38, signed: 1, shift: 24 },
];

function Cake({ color }: { color: string }) {
  return (
    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" aria-hidden>
      <path d="M4 14h16v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-5Z" />
      <path d="M4 14c2-2 4 2 6 0s4 2 6 0 4 2 4 0" />
      <path d="M12 8v3M12 4.5v.5" />
    </svg>
  );
}

export default function Celebrations({
  theme = "dark",
  accent = { h: 341, s: 0.73, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100, alpha?: number) =>
    alpha === undefined ? `hsl(${accent.h} ${s}% ${l}%)` : `hsl(${accent.h} ${s}% ${l}% / ${alpha})`;
  const onAccent = t.dark ? "#0a0a0a" : "#ffffff";
  const [id, setId] = useState("olivia");
  const [signed, setSigned] = useState<Record<string, boolean>>({});
  const person = PEOPLE.find((p) => p.id === id) ?? PEOPLE[0];
  const count = person.signed + (signed[person.id] ? 1 : 0);
  const r = 22;
  const c = 2 * Math.PI * r;
  const dash = (person.pct / 100) * c;
  const dots = Math.min(5, count);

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
        <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(90% 50% at 50% 100%, ${A(66, accent.s * 100, 0.14)}, transparent 70%)` }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
          <path d="M4 10h3l2-5 3 9 2-4h6" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="7" cy="17" r="1.4" />
          <circle cx="16" cy="6" r="1.2" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Celebrations</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>NEXT 45 DAYS</span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 10, marginTop: 14 }}>
        <span style={{ position: "relative", width: 36, height: 36 }}>
          <span style={{ width: 36, height: 36, borderRadius: "50%", background: t.accent, color: onAccent, display: "grid", placeItems: "center", fontSize: 11, fontWeight: 750 }}>
            {person.initials}
          </span>
          <span style={{ position: "absolute", right: -2, bottom: -2, width: 14, height: 14, borderRadius: "50%", background: t.bg, border: `1px solid ${t.line}`, display: "grid", placeItems: "center" }}>
            <Cake color={t.accent} />
          </span>
        </span>
        <div>
          <div style={{ fontSize: 13.5, fontWeight: 640, letterSpacing: "-0.02em" }}>{person.title}</div>
          <div style={{ fontSize: 10.5, color: t.muted, marginTop: 2 }}>
            {person.when} · turns {person.turns}
          </div>
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", marginTop: 14 }}>
        <div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
            <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{person.days}</span>
            <span style={{ fontSize: 12, color: t.ink2 }}>days to go</span>
          </div>
        </div>
        <div style={{ marginLeft: "auto", position: "relative", width: 58, height: 58 }}>
          <svg width="58" height="58" viewBox="0 0 58 58" aria-hidden>
            <circle cx="29" cy="29" r={r} fill="none" stroke={t.raised} strokeWidth="5" />
            <circle
              cx="29"
              cy="29"
              r={r}
              fill="none"
              stroke={t.accent}
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={`${dash} ${c}`}
              transform="rotate(-90 29 29)"
              style={{ filter: `drop-shadow(0 0 4px ${A(62, accent.s * 100, 0.6)})` }}
            />
          </svg>
          <span style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontFamily: MONO, fontSize: 11, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
            {person.pct}%
          </span>
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
        <div style={{ display: "flex" }}>
          {Array.from({ length: dots }).map((_, i) => (
            <span
              key={i}
              style={{
                width: 18,
                height: 18,
                borderRadius: "50%",
                marginLeft: i === 0 ? 0 : -6,
                background: A(t.dark ? 60 - i * 4 : 48, Math.max(40, accent.s * 100 - i * 8)),
                border: `2px solid ${t.bg}`,
                boxSizing: "border-box",
              }}
            />
          ))}
        </div>
        <span style={{ fontSize: 10.5, color: t.ink2 }}>{count} signed the card</span>
        <button
          type="button"
          onClick={() => setSigned((m) => ({ ...m, [person.id]: !m[person.id] }))}
          aria-pressed={!!signed[person.id]}
          style={{
            marginLeft: "auto",
            height: 28,
            padding: "0 12px",
            borderRadius: 999,
            border: 0,
            background: signed[person.id] ? t.raised : t.accent,
            color: signed[person.id] ? t.ink : onAccent,
            boxShadow: signed[person.id] ? "none" : `0 0 16px ${A(62, accent.s * 100, 0.4)}`,
            font: "inherit",
            fontSize: 11,
            fontWeight: 650,
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
          }}
        >
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden><path d="M12 19V5M12 5l-4 4M12 5l4 4" /><path d="M5 19h14" /></svg>
          {signed[person.id] ? "Signed" : "Sign card"}
        </button>
      </div>

      <div style={{ position: "relative", marginTop: 14, fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>COMING UP</div>
      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6, marginTop: 8 }}>
        {PEOPLE.map((p) => {
          const on = p.id === person.id;
          const face = A(t.dark ? 62 : 48, Math.max(45, accent.s * 100 - p.shift * 0.3));
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setId(p.id)}
              aria-pressed={on}
              style={{
                border: on ? `1px solid ${A(66, accent.s * 100, 0.7)}` : `1px solid ${t.line}`,
                background: on ? A(t.dark ? 24 : 94) : t.sunken,
                borderRadius: 10,
                padding: "8px 2px 7px",
                cursor: "pointer",
                font: "inherit",
                color: t.ink,
                boxShadow: on ? `0 0 16px ${A(62, accent.s * 100, 0.25)}` : "none",
              }}
            >
              <span style={{ position: "relative", width: 26, height: 26, margin: "0 auto", display: "grid" }}>
                <span style={{ width: 26, height: 26, borderRadius: "50%", background: face, color: onAccent, display: "grid", placeItems: "center", fontSize: 8, fontWeight: 750 }}>{p.initials}</span>
                <span style={{ position: "absolute", right: -3, bottom: -2, width: 12, height: 12, borderRadius: "50%", background: t.bg, display: "grid", placeItems: "center" }}>
                  <Cake color={t.accent} />
                </span>
              </span>
              <div style={{ marginTop: 6, fontSize: 9, fontWeight: 600 }}>{p.name}</div>
              <div style={{ fontFamily: MONO, fontSize: 10, fontWeight: 700, color: p.days <= 7 ? t.accent : t.ink2, fontVariantNumeric: "tabular-nums" }}>{p.days}d</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
