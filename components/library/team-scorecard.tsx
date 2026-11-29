"use client";

// Team Scorecard — single file, no dependencies besides React 18+.
// Copy this file into your app as components/team-scorecard.tsx and render <TeamScorecard />.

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

function shade(a: Accent, l: number, s = a.s * 100) {
  return `hsl(${a.h} ${s}% ${l}%)`;
}

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

type Goal = { text: string; done: boolean };
type Person = { ini: string; name: string; role: string; goals: Goal[] };

const TEAM: Person[] = [
  {
    ini: "AT",
    name: "Anna Tanner",
    role: "Design",
    goals: [
      { text: "Ship onboarding redesign", done: true },
      { text: "Run 5 user interviews", done: true },
      { text: "Publish icon set v2", done: false },
    ],
  },
  {
    ini: "BO",
    name: "Ben Ortiz",
    role: "Engineering",
    goals: [
      { text: "Cut checkout latency", done: true },
      { text: "Ship billing v2", done: true },
      { text: "Migrate webhooks", done: true },
      { text: "Close on-call gaps", done: false },
    ],
  },
  {
    ini: "CW",
    name: "Chloe Wu",
    role: "Research",
    goals: [
      { text: "Interview 8 customers", done: true },
      { text: "Publish the Q3 readout", done: true },
      { text: "Rewrite empty states", done: true },
      { text: "Test the pricing page", done: false },
      { text: "Share the journey map", done: false },
    ],
  },
  {
    ini: "DP",
    name: "Dev Patel",
    role: "Product",
    goals: [
      { text: "Lock the Q4 roadmap", done: true },
      { text: "Spec notifications", done: true },
      { text: "Approve the brand kit", done: true },
    ],
  },
];

export default function TeamScorecard({
  theme = "dark",
  accent = { h: 257, s: 0.61, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const on = t.dark ? "#120818" : "#fff";
  const [people, setPeople] = useState(TEAM);
  const [sel, setSel] = useState(0);
  const person = people[sel] ?? people[0];
  const doneGoals = people.reduce((s, p) => s + p.goals.filter((g) => g.done).length, 0);
  const allGoals = people.reduce((s, p) => s + p.goals.length, 0) || 1;
  const teamDone = Math.min(12, Math.round((doneGoals / allGoals) * 12));
  const teamPct = Math.round((teamDone / 12) * 100);
  const dots = Math.round((teamDone / 12) * 6);

  const toggle = (gi: number) => {
    setPeople((rows) =>
      rows.map((p, i) =>
        i === sel ? { ...p, goals: p.goals.map((g, j) => (j === gi ? { ...g, done: !g.done } : g)) } : p,
      ),
    );
  };

  const pctOf = (p: Person) => Math.round((p.goals.filter((g) => g.done).length / (p.goals.length || 1)) * 100);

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(100% 50% at 50% 100%, ${t.accent}18, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <circle cx="12" cy="12" r="8" />
          <path d="m8.5 12.2 2.4 2.3 4.6-5" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Team performance</span>
        <span style={{ marginLeft: "auto", fontSize: 10, fontWeight: 700, color: t.accent, background: t.accentSoft, borderRadius: 6, padding: "3px 8px" }}>
          {teamPct >= 80 ? "Ahead" : teamPct >= 50 ? "On track" : "Behind"}
        </span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "flex-end", marginTop: 10 }}>
        <div>
          <div style={{ fontFamily: MONO, fontSize: 34, fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{teamPct}%</div>
          <div style={{ marginTop: 4, fontSize: 11.5, color: t.ink2 }}>{teamDone} of 12 goals done · Q3</div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 5, paddingBottom: 6 }}>
          {Array.from({ length: 6 }, (_, i) => (
            <span
              key={i}
              style={{
                width: 9,
                height: 9,
                borderRadius: "50%",
                background: i < dots ? t.accent : "transparent",
                border: `1.5px solid ${i < dots ? t.accent : t.lineStrong}`,
                boxShadow: i === dots - 1 ? t.accentGlow : "none",
              }}
            />
          ))}
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", gap: 8, marginTop: 14 }}>
        {people.map((p, i) => {
          const pct = pctOf(p);
          const active = i === sel;
          const r = 22;
          const circ = 2 * Math.PI * r;
          return (
            <button
              key={p.ini}
              onClick={() => setSel(i)}
              aria-pressed={active}
              style={{
                flex: 1,
                border: `1px solid ${active ? t.accent : t.line}`,
                background: active ? t.accentSoft : "transparent",
                borderRadius: 12,
                padding: "8px 4px 7px",
                cursor: "pointer",
                color: t.ink,
                font: "inherit",
                boxShadow: active ? t.accentGlow : "none",
              }}
            >
              <svg width="54" height="54" viewBox="0 0 54 54" aria-hidden>
                <circle cx="27" cy="27" r={r} fill="none" stroke={t.lineStrong} strokeWidth="3" strokeDasharray="2.2 2.6" />
                <circle
                  cx="27"
                  cy="27"
                  r={r}
                  fill="none"
                  stroke={t.accent}
                  strokeWidth="3"
                  strokeDasharray={`${(pct / 100) * circ} ${circ}`}
                  strokeLinecap="butt"
                  transform="rotate(-90 27 27)"
                  opacity={active ? 1 : 0.45}
                />
                <circle cx="27" cy="27" r="14" fill={shade(accent, t.dark ? 28 : 88)} />
                <text x="27" y="30" textAnchor="middle" fill={active ? t.accent : t.ink} fontSize="8" fontWeight="700" fontFamily={SANS}>
                  {p.ini}
                </text>
              </svg>
              <div style={{ fontSize: 11, fontWeight: 640 }}>{p.name.split(" ")[0]}</div>
              <div style={{ fontFamily: MONO, fontSize: 10, color: active ? t.accent : t.muted }}>{pct}%</div>
            </button>
          );
        })}
      </div>

      <div
        style={{
          position: "relative",
          marginTop: 12,
          borderRadius: 14,
          border: `1px solid ${t.line}`,
          background: t.dark ? "rgba(255,255,255,0.025)" : t.sunken,
          padding: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 28, height: 28, borderRadius: "50%", background: t.accent, color: on, display: "grid", placeItems: "center", fontSize: 9, fontWeight: 750 }}>{person.ini}</span>
          <span>
            <span style={{ display: "block", fontSize: 13, fontWeight: 650 }}>{person.name}</span>
            <span style={{ display: "block", fontSize: 11, color: t.muted, marginTop: 1 }}>
              {person.role} · {person.goals.filter((g) => g.done).length} of {person.goals.length} goals
            </span>
          </span>
        </div>
        <div style={{ marginTop: 8 }}>
          {person.goals.map((g, i) => (
            <button
              key={g.text}
              onClick={() => toggle(i)}
              aria-pressed={g.done}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: 8,
                border: 0,
                background: "transparent",
                color: g.done ? t.ink : t.ink2,
                font: "inherit",
                fontSize: 12.5,
                textAlign: "left",
                padding: "6px 0",
                cursor: "pointer",
              }}
            >
              <span
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: "50%",
                  border: `1.5px solid ${g.done ? t.accent : t.muted}`,
                  background: g.done ? t.accent : "transparent",
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                }}
              >
                {g.done && (
                  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke={on} strokeWidth="3.4" aria-hidden>
                    <path d="M5 12.5 10 17l9-10" />
                  </svg>
                )}
              </span>
              {g.text}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
