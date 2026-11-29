"use client";

// Model Router — single file, no dependencies besides React 18+.
// Copy this file into your app as components/model-router.tsx and render <ModelRouter />.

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

const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';
const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';

type Rule = { id: string; cond: string; from: string; to: string; hits: number };
type Split = { model: string; pct: number; color: string };

const RULES: Rule[] = [
  { id: "r1", cond: "est. cost > $0.02", from: "opus-4", to: "haiku-4.5", hits: 4120 },
  { id: "r2", cond: "prompt < 400 tokens", from: "sonnet-4.5", to: "haiku-4.5", hits: 18340 },
  { id: "r3", cond: "tag = code-review", from: "any", to: "sonnet-4.5", hits: 2210 },
  { id: "r4", cond: "upstream p99 > 2s", from: "sonnet-4.5", to: "gpt-4o-mini", hits: 312 },
];

export default function ModelRouter({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [on, setOn] = useState<Record<string, boolean>>({ r1: true, r2: true, r3: true, r4: false });

  const split: Split[] = [
    { model: "haiku-4.5", pct: 58, color: t.accent },
    { model: "sonnet-4.5", pct: 31, color: t.ok },
    { model: "opus-4", pct: 7, color: t.warn },
    { model: "gpt-4o-mini", pct: 4, color: t.muted },
  ];

  const label = { fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase" as const, fontFamily: MONO, color: t.muted };

  const chip = (m: string, strong: boolean) => (
    <span
      style={{
        fontFamily: MONO,
        fontSize: 10,
        color: strong ? t.accent : t.ink2,
        background: strong ? `${t.accent}14` : t.panel,
        border: `1px solid ${strong ? `${t.accent}55` : t.line}`,
        borderRadius: 5,
        padding: "2px 6px",
        whiteSpace: "nowrap",
      }}
    >
      {m}
    </span>
  );

  return (
    <div
      style={{
        width: 380,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        fontSize: 12,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontWeight: 600, fontSize: 13 }}>Model router</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          saved $412 this week
        </span>
      </div>

      <div style={{ ...label, marginTop: 14, marginBottom: 6 }}>Traffic split</div>
      <div style={{ display: "flex", height: 10, borderRadius: 999, overflow: "hidden", gap: 2 }}>
        {split.map((s) => (
          <div key={s.model} title={`${s.model} ${s.pct}%`} style={{ width: `${s.pct}%`, background: s.color, opacity: 0.9 }} />
        ))}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 12px", marginTop: 8 }}>
        {split.map((s) => (
          <span key={s.model} style={{ display: "flex", alignItems: "center", gap: 5, fontFamily: MONO, fontSize: 9.5, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>
            <span style={{ width: 6, height: 6, borderRadius: 2, background: s.color }} />
            {s.model} {s.pct}%
          </span>
        ))}
      </div>

      <div style={{ ...label, marginTop: 16, marginBottom: 4 }}>Routing rules</div>
      <div>
        {RULES.map((r, i) => {
          const enabled = on[r.id];
          return (
            <div
              key={r.id}
              style={{
                display: "grid",
                gridTemplateColumns: "1fr auto",
                alignItems: "center",
                gap: 10,
                padding: "9px 0",
                borderTop: `1px solid ${t.line}`,
                opacity: enabled ? 1 : 0.5,
                marginTop: i === 0 ? 0 : 0,
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 11.5, color: t.ink }}>
                  <span style={{ color: t.muted }}>if </span>
                  <span style={{ fontFamily: MONO, fontSize: 11 }}>{r.cond}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6 }}>
                  {chip(r.from, false)}
                  <svg width="22" height="10" viewBox="0 0 22 10" fill="none" stroke={t.accent} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 5h19M16 1l4 4-4 4" />
                  </svg>
                  {chip(r.to, true)}
                  <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
                    {r.hits.toLocaleString("en-US")}
                  </span>
                </div>
              </div>
              <button
                role="switch"
                aria-checked={enabled}
                aria-label={`Toggle rule ${r.cond}`}
                onClick={() => setOn((s) => ({ ...s, [r.id]: !s[r.id] }))}
                style={{
                  width: 28,
                  height: 16,
                  borderRadius: 999,
                  border: "none",
                  background: enabled ? t.accent : t.line,
                  position: "relative",
                  cursor: "pointer",
                  padding: 0,
                }}
              >
                <span
                  style={{
                    position: "absolute",
                    top: 2,
                    left: enabled ? 14 : 2,
                    width: 12,
                    height: 12,
                    borderRadius: 999,
                    background: "#ffffff",
                    transition: "left .15s",
                  }}
                />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
