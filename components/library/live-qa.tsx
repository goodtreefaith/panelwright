"use client";

// Live Q&A — single file, no dependencies besides React 18+.
// Copy this file into your app as components/live-qa.tsx and render <LiveQA />.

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

type Answer = { by: string; hue: number; text: string; host: boolean };
type Question = { id: number; asker: string; text: string; votes: number; answers: Answer[] };

const INITIAL: Question[] = [
  {
    id: 1,
    asker: "devon_k",
    text: "How do you decide when to rewrite vs. refactor a legacy service?",
    votes: 86,
    answers: [
      { by: "Ruth Alvarez", hue: 262, host: true, text: "I rewrite only when the data model is wrong. If it's just ugly code, strangle it piece by piece behind a stable interface." },
      { by: "Chen Wei", hue: 168, host: false, text: "Seconding this. A rewrite also resets your bug count to zero, but not your users' expectations." },
    ],
  },
  { id: 2, asker: "mireille", text: "What's one metric you'd stop tracking tomorrow?", votes: 41, answers: [] },
  { id: 3, asker: "olu_t", text: "Do you hire for slope or for current skill?", votes: 23, answers: [] },
];

export default function LiveQA({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [qs, setQs] = useState<Question[]>(INITIAL);
  const [voted, setVoted] = useState<Record<number, boolean>>({});

  const vote = (id: number) => {
    const was = !!voted[id];
    setVoted((v) => ({ ...v, [id]: !was }));
    setQs((list) => list.map((q) => (q.id === id ? { ...q, votes: q.votes + (was ? -1 : 1) } : q)));
  };

  const sorted = [...qs].sort((a, b) => b.votes - a.votes);

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 9, fontFamily: MONO, letterSpacing: "0.1em", textTransform: "uppercase", color: t.bad, border: `1px solid ${t.bad}44`, background: `${t.bad}10`, borderRadius: 4, padding: "2px 6px" }}>
          <span style={{ width: 5, height: 5, borderRadius: 999, background: t.bad, animation: "lqblink 1.4s ease-in-out infinite" }} />
          live
        </span>
        <div style={{ fontSize: 12.5, fontWeight: 600 }}>Ask Ruth anything</div>
        <span style={{ marginLeft: "auto", fontSize: 9.5, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{qs.length} questions</span>
      </div>

      <div style={{ marginTop: 12, display: "grid", gap: 8 }}>
        {sorted.map((q, i) => {
          const on = !!voted[q.id];
          return (
            <div key={q.id} style={{ display: "flex", gap: 10, padding: "10px 10px 10px 8px", border: `1px solid ${i === 0 ? `${t.accent}44` : t.line}`, background: i === 0 ? `${t.accent}08` : t.bg, borderRadius: 10 }}>
              <button
                aria-label={`${on ? "Remove upvote from" : "Upvote"} question by ${q.asker}`}
                aria-pressed={on}
                onClick={() => vote(q.id)}
                style={{ width: 34, alignSelf: "flex-start", display: "flex", flexDirection: "column", alignItems: "center", gap: 1, padding: "4px 0", border: `1px solid ${on ? t.accent : t.line}`, background: on ? `${t.accent}14` : t.panel, color: on ? t.accent : t.ink2, borderRadius: 7, cursor: "pointer", fontFamily: MONO, fontVariantNumeric: "tabular-nums", flexShrink: 0 }}
              >
                <svg width="10" height="8" viewBox="0 0 10 8" fill="currentColor">
                  <path d="M5 0l5 8H0z" />
                </svg>
                <span style={{ fontSize: 11, fontWeight: 600 }}>{q.votes}</span>
              </button>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: 11.5, fontWeight: 550, lineHeight: 1.4 }}>{q.text}</div>
                <div style={{ fontSize: 9.5, fontFamily: MONO, color: t.muted, marginTop: 3 }}>@{q.asker}</div>
                {q.answers.map((a) => (
                  <div key={a.by} style={{ display: "flex", gap: 7, marginTop: 8, paddingTop: 8, borderTop: `1px solid ${t.line}` }}>
                    <span style={{ width: 20, height: 20, borderRadius: 999, background: `hsl(${a.hue} 48% 52%)`, color: "#fff", fontSize: 8, fontWeight: 700, display: "grid", placeItems: "center", flexShrink: 0 }}>
                      {a.by.split(" ").map((p) => p[0]).join("")}
                    </span>
                    <div>
                      <div style={{ fontSize: 10.5, fontWeight: 600 }}>
                        {a.by}
                        {a.host && <span style={{ marginLeft: 5, fontSize: 8, fontFamily: MONO, letterSpacing: "0.08em", textTransform: "uppercase", background: t.ink, color: t.bg, borderRadius: 3, padding: "1px 4px", verticalAlign: 1 }}>host</span>}
                      </div>
                      <div style={{ fontSize: 10.5, color: t.ink2, marginTop: 2, lineHeight: 1.5 }}>{a.text}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <style>{`@keyframes lqblink{0%,100%{opacity:1}50%{opacity:.3}}`}</style>
    </div>
  );
}
