"use client";

// Skill Endorsements — single file, no dependencies besides React 18+.
// Copy this file into your app as components/skill-endorsements.tsx and render <SkillEndorsements />.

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

type Skill = { name: string; count: number; people: string[]; mine: boolean };

const SEED: Skill[] = [
  { name: "Product design", count: 48, people: ["A", "B", "CP"], mine: false },
  { name: "Prototyping", count: 31, people: ["E", "FM"], mine: false },
  { name: "Design systems", count: 29, people: ["A", "DN"], mine: false },
  { name: "User research", count: 14, people: ["FI", "BO"], mine: false },
];

export default function SkillEndorsements({
  theme = "dark",
  accent = { h: 40, s: 0.85, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const on = t.dark ? "#1a1204" : "#fff";
  const [skills, setSkills] = useState<Skill[]>(SEED);
  const [open, setOpen] = useState<string | null>(null);
  const [draft, setDraft] = useState("");

  const total = skills.reduce((s, sk) => s + sk.count, 0);
  const max = Math.max(...skills.map((s) => s.count)) || 1;

  const endorse = (name: string) => {
    setSkills((rows) =>
      rows.map((sk) => {
        if (sk.name !== name) return sk;
        const mine = !sk.mine;
        return {
          ...sk,
          mine,
          count: sk.count + (mine ? 1 : -1),
          people: mine ? ["Y", ...sk.people].slice(0, 3) : sk.people.filter((p) => p !== "Y"),
        };
      }),
    );
  };

  const add = () => {
    const name = draft.trim();
    if (!name || skills.some((s) => s.name.toLowerCase() === name.toLowerCase())) return;
    setSkills((rows) => [...rows, { name, count: 1, people: ["Y"], mine: true }]);
    setDraft("");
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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 80% -10%, ${t.accent}18, transparent 55%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
          <path d="m12 3 2.2 4.6 5 .7-3.6 3.5.9 5.2L12 14.8 7.5 17l.9-5.2L4.8 8.3l5-.7L12 3z" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Maya Chen&apos;s skills</span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "flex-end", gap: 10, marginTop: 10 }}>
        <div>
          <div style={{ fontFamily: MONO, fontSize: 36, fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{total}</div>
          <div style={{ marginTop: 4, fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>
            ENDORSEMENTS · {skills.length} SKILLS
          </div>
        </div>
        <div
          style={{
            marginLeft: "auto",
            width: 44,
            height: 44,
            borderRadius: "50%",
            background: t.accent,
            color: on,
            display: "grid",
            placeItems: "center",
            fontWeight: 750,
            boxShadow: t.accentGlow,
          }}
        >
          MC
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 14, display: "flex", flexDirection: "column", gap: 12 }}>
        {skills.map((sk, i) => {
          const marks = 24;
          const fill = Math.round((sk.count / max) * marks * 0.86);
          return (
            <div key={sk.name}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 12, fontFamily: MONO, fontSize: 10, color: t.muted }}>{i + 1}</span>
                <button
                  onClick={() => setOpen(open === sk.name ? null : sk.name)}
                  style={{ border: 0, background: "transparent", color: t.ink, font: "inherit", fontSize: 12.5, fontWeight: 620, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4, padding: 0 }}
                >
                  {sk.name}
                  <svg width="8" height="8" viewBox="0 0 10 10" fill="none" stroke={t.muted} strokeWidth="1.4" aria-hidden>
                    <path d="M2 3.5 5 6.5 8 3.5" />
                  </svg>
                </button>
                <span style={{ marginLeft: "auto", display: "flex" }}>
                  {sk.people.map((p, n) => (
                    <span
                      key={p}
                      style={{
                        width: 18,
                        height: 18,
                        marginLeft: n === 0 ? 0 : -6,
                        borderRadius: "50%",
                        background: shade(accent, 62 - n * 8),
                        color: on,
                        fontSize: 7,
                        fontWeight: 750,
                        display: "grid",
                        placeItems: "center",
                        boxShadow: `0 0 0 1.5px ${t.bg}`,
                      }}
                    >
                      {p}
                    </span>
                  ))}
                </span>
                <button
                  onClick={() => endorse(sk.name)}
                  aria-pressed={sk.mine}
                  aria-label={`Endorse ${sk.name}`}
                  style={{
                    border: `1px solid ${sk.mine ? t.accent : t.line}`,
                    background: sk.mine ? t.accentSoft : "transparent",
                    color: sk.mine ? t.accent : t.ink2,
                    borderRadius: 7,
                    width: 22,
                    height: 22,
                    cursor: "pointer",
                    display: "grid",
                    placeItems: "center",
                    padding: 0,
                  }}
                >
                  {sk.mine ? (
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden>
                      <path d="M5 12.5 10 17l9-10" />
                    </svg>
                  ) : (
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  )}
                </button>
                <span style={{ width: 22, textAlign: "right", fontFamily: MONO, fontSize: 12, fontWeight: 650, fontVariantNumeric: "tabular-nums" }}>{sk.count}</span>
              </div>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 8, margin: "6px 0 0 20px" }}>
                {Array.from({ length: marks }, (_, k) => (
                  <span
                    key={k}
                    style={{
                      width: 2,
                      height: k % 5 === 0 ? 8 : 4,
                      borderRadius: 1,
                      background: k < fill ? t.accent : t.lineStrong,
                      boxShadow: k === fill - 1 ? `0 0 6px ${t.accent}` : "none",
                    }}
                  />
                ))}
              </div>
              {open === sk.name && (
                <div style={{ margin: "6px 0 0 20px", fontSize: 10.5, color: t.muted }}>
                  {sk.people.join(", ")} {sk.mine ? "and you" : ""}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
        style={{ position: "relative", marginTop: 14, display: "flex", gap: 8 }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Suggest a skill (e.g. Illustration)"
          aria-label="Suggest a skill"
          style={{
            flex: 1,
            borderRadius: 10,
            border: `1px solid ${t.line}`,
            background: t.sunken,
            color: t.ink,
            font: "inherit",
            fontSize: 12,
            padding: "8px 10px",
            outline: "none",
          }}
        />
        <button
          type="submit"
          style={{
            borderRadius: 8,
            border: `1px solid ${t.line}`,
            background: t.raised,
            color: t.ink,
            font: "inherit",
            fontSize: 12,
            fontWeight: 650,
            padding: "0 12px",
            cursor: "pointer",
          }}
        >
          + Add
        </button>
      </form>
    </div>
  );
}
