"use client";

// Agent Trace — single file, no dependencies besides React 18+.
// Copy this file into your app as components/agent-trace.tsx and render <AgentTrace />.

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

type Kind = "think" | "tool" | "observe" | "answer";
type Step = { kind: Kind; title: string; body: string; tokens: number; ms: number };

const STEPS: Step[] = [
  { kind: "think", title: "Plan", body: "User wants the refund rate for EU orders last week. Query the orders table, then compute the ratio.", tokens: 142, ms: 880 },
  { kind: "tool", title: "sql_query", body: "SELECT count(*) FILTER (WHERE refunded) / count(*)::float FROM orders WHERE region = 'EU' AND created_at > now() - interval '7 days'", tokens: 96, ms: 412 },
  { kind: "observe", title: "Result", body: "0.0382  (1,204 orders, 46 refunded)", tokens: 38, ms: 64 },
  { kind: "answer", title: "Answer", body: "EU refund rate last week was 3.8% — 46 of 1,204 orders.", tokens: 54, ms: 530 },
];

export default function AgentTrace({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number | null>(null);

  const color = (k: Kind) => (k === "think" ? t.muted : k === "tool" ? t.accent : k === "observe" ? t.warn : t.ok);
  const total = STEPS.reduce((a, s) => a + s.ms, 0);
  const totalTok = STEPS.reduce((a, s) => a + s.tokens, 0);

  const icon = (k: Kind) => {
    const common = { width: 11, height: 11, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
    if (k === "think") return <svg {...common}><circle cx="12" cy="12" r="3" /><path d="M12 3v3M12 18v3M3 12h3M18 12h3" /></svg>;
    if (k === "tool") return <svg {...common}><path d="m8 7-5 5 5 5M16 7l5 5-5 5" /></svg>;
    if (k === "observe") return <svg {...common}><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>;
    return <svg {...common}><path d="m20 6-11 11-5-5" /></svg>;
  };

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
        <span style={{ fontWeight: 600, fontSize: 13 }}>Agent trace</span>
        <span style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted, border: `1px solid ${t.line}`, borderRadius: 4, padding: "1px 5px" }}>
          run_7f2c
        </span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          {(total / 1000).toFixed(2)}s · {totalTok} tok
        </span>
      </div>

      <div style={{ marginTop: 14 }}>
        {STEPS.map((s, i) => {
          const c = color(s.kind);
          const last = i === STEPS.length - 1;
          const active = hover === i;
          return (
            <div
              key={i}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              style={{ display: "grid", gridTemplateColumns: "22px 1fr", gap: 10 }}
            >
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <span
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 999,
                    display: "grid",
                    placeItems: "center",
                    color: c,
                    border: `1.5px solid ${c}`,
                    background: active ? `${c}22` : t.bg,
                    flexShrink: 0,
                  }}
                >
                  {icon(s.kind)}
                </span>
                {!last && <span style={{ flex: 1, width: 1.5, background: t.line, marginTop: 3, marginBottom: 3 }} />}
              </div>
              <div style={{ paddingBottom: last ? 0 : 14, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 22 }}>
                  <span style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: c }}>{s.kind}</span>
                  <span style={{ fontFamily: MONO, fontSize: 10.5, color: t.ink2 }}>{s.title}</span>
                  <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
                    {s.ms}ms · {s.tokens}t
                  </span>
                </div>
                <div
                  style={{
                    marginTop: 4,
                    fontSize: 11,
                    lineHeight: 1.5,
                    color: s.kind === "answer" ? t.ink : t.ink2,
                    fontFamily: s.kind === "tool" || s.kind === "observe" ? MONO : SANS,
                    background: s.kind === "tool" || s.kind === "observe" ? t.panel : "transparent",
                    border: s.kind === "tool" || s.kind === "observe" ? `1px solid ${t.line}` : "none",
                    borderRadius: 6,
                    padding: s.kind === "tool" || s.kind === "observe" ? "6px 8px" : 0,
                    wordBreak: "break-word",
                  }}
                >
                  {s.body}
                </div>
                <div style={{ marginTop: 6, height: 2, borderRadius: 999, background: t.panel, overflow: "hidden" }}>
                  <div style={{ width: `${(s.ms / (total || 1)) * 100}%`, height: "100%", background: c, opacity: active ? 1 : 0.55 }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
