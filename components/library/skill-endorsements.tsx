"use client";

// Skill Endorsements — single file, no dependencies besides React 18+.
// Copy this file into your app as components/skill-endorsements.tsx and render <SkillEndorsements />.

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

type Skill = { name: string; count: number; by: number[] };

const INITIAL: Skill[] = [
  { name: "Product strategy", count: 48, by: [226, 340, 150] },
  { name: "User research", count: 31, by: [36, 14] },
  { name: "SQL & analytics", count: 22, by: [190, 28] },
  { name: "Roadmapping", count: 17, by: [340] },
  { name: "Stakeholder mgmt", count: 9, by: [] },
];

export default function SkillEndorsements({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [skills, setSkills] = useState<Skill[]>(INITIAL);
  const [mine, setMine] = useState<Record<string, boolean>>({ "User research": true });

  const toggle = (name: string) => {
    const was = !!mine[name];
    setMine((m) => ({ ...m, [name]: !was }));
    setSkills((list) => list.map((s) => (s.name === name ? { ...s, count: s.count + (was ? -1 : 1) } : s)));
  };

  const max = Math.max(...skills.map((s) => s.count)) || 1;
  const sorted = [...skills].sort((a, b) => b.count - a.count);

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
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 12.5, fontWeight: 600 }}>Skills &amp; endorsements</div>
        <span style={{ marginLeft: "auto", fontSize: 9.5, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          {skills.reduce((n, s) => n + s.count, 0)} total
        </span>
      </div>

      <div style={{ marginTop: 10 }}>
        {sorted.map((s, i) => {
          const on = !!mine[s.name];
          return (
            <div key={s.name} style={{ padding: "9px 0", borderTop: i ? `1px solid ${t.line}` : 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 11.5, fontWeight: 550 }}>{s.name}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
                    <div style={{ display: "flex" }}>
                      {s.by.slice(0, 3).map((h, k) => (
                        <span key={k} style={{ width: 14, height: 14, borderRadius: 999, background: `hsl(${h} 48% 52%)`, border: `1.5px solid ${t.bg}`, marginLeft: k ? -5 : 0, boxSizing: "content-box" }} />
                      ))}
                    </div>
                    <span style={{ fontSize: 10, fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: t.muted }}>
                      {s.count} endorsement{s.count === 1 ? "" : "s"}
                    </span>
                  </div>
                </div>
                <button
                  aria-label={`${on ? "Remove endorsement for" : "Endorse"} ${s.name}`}
                  aria-pressed={on}
                  onClick={() => toggle(s.name)}
                  style={{
                    height: 26,
                    padding: "0 10px",
                    borderRadius: 6,
                    border: `1px solid ${on ? t.accent : t.line}`,
                    background: on ? `${t.accent}14` : "transparent",
                    color: on ? t.accent : t.ink2,
                    fontSize: 10.5,
                    fontWeight: 600,
                    fontFamily: MONO,
                    cursor: "pointer",
                    transition: "all .14s ease",
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  {on && (
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                  )}
                  +1
                </button>
              </div>
              <div style={{ height: 3, borderRadius: 999, background: t.panel, marginTop: 7, overflow: "hidden" }}>
                <div style={{ width: `${(s.count / max) * 100}%`, height: "100%", background: on ? t.accent : t.line, borderRadius: 999, transition: "width .3s ease, background .2s" }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
