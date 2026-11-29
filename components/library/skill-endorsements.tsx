"use client";

// Skill Endorsements — single file, no dependencies besides React 18+.
// Copy this file into your app as components/skill-endorsements.tsx and render <SkillEndorsements />.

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

type Skill = { name: string; count: number; by: number[] };

const INITIAL: Skill[] = [
  { name: "Product strategy", count: 48, by: [226, 328, 150] },
  { name: "User research", count: 31, by: [36, 268] },
  { name: "SQL & analytics", count: 22, by: [190, 14] },
  { name: "Roadmapping", count: 17, by: [328] },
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
                    borderRadius: 999,
                    border: `1px solid ${on ? t.accent : t.line}`,
                    background: on ? `${t.accent}14` : "transparent",
                    color: on ? t.accent : t.ink2,
                    fontSize: 10.5,
                    fontWeight: 600,
                    fontFamily: MONO,
                    cursor: "pointer",
                    transition: "all .14s ease",
                  }}
                >
                  {on ? "✓ +1" : "+1"}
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
