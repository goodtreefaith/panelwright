"use client";

// Model Compare — single file, no dependencies besides React 18+.
// Copy this file into your app as components/model-compare.tsx and render <ModelCompare />.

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

type Col = {
  id: string;
  model: string;
  text: string;
  latency: number;
  tokens: number;
  cost: number;
};

const COLS: Col[] = [
  {
    id: "a",
    model: "sonnet-4.5",
    text: "Use a token bucket keyed by org_id. Refill at the plan's rate, cap burst at 2×, and return a Retry-After header computed from the bucket deficit.",
    latency: 1240,
    tokens: 184,
    cost: 0.0031,
  },
  {
    id: "b",
    model: "gpt-4o-mini",
    text: "Implement rate limiting with a sliding window counter in Redis. Increment per request, expire after 60s, and reject with 429 when the count passes the limit.",
    latency: 640,
    tokens: 162,
    cost: 0.0004,
  },
];

export default function ModelCompare({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [winner, setWinner] = useState("a");

  const label = {
    fontSize: 10,
    letterSpacing: "0.12em",
    textTransform: "uppercase" as const,
    fontFamily: MONO,
    color: t.muted,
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
      <div style={{ fontWeight: 600, fontSize: 13 }}>Compare models</div>
      <div
        style={{
          marginTop: 10,
          padding: "8px 10px",
          background: t.panel,
          border: `1px solid ${t.line}`,
          borderRadius: 8,
          fontSize: 11.5,
          color: t.ink2,
          lineHeight: 1.5,
        }}
      >
        <span style={{ ...label, marginRight: 6 }}>Prompt</span>
        How should I rate limit a multi-tenant API?
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 12 }}>
        {COLS.map((c) => {
          const win = c.id === winner;
          return (
            <button
              key={c.id}
              aria-label={`Pick ${c.model} as winner`}
              onClick={() => setWinner(c.id)}
              style={{
                textAlign: "left",
                cursor: "pointer",
                font: "inherit",
                color: "inherit",
                background: win ? `${t.accent}0f` : t.bg,
                border: `1px solid ${win ? t.accent : t.line}`,
                borderRadius: 10,
                padding: 10,
                display: "flex",
                flexDirection: "column",
                gap: 8,
                minWidth: 0,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 6, minHeight: 18 }}>
                <span style={{ fontFamily: MONO, fontSize: 10.5, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {c.model}
                </span>
                {win && (
                  <span
                    style={{
                      marginLeft: "auto",
                      display: "flex",
                      alignItems: "center",
                      gap: 3,
                      fontSize: 9,
                      fontFamily: MONO,
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                      color: t.accent,
                    }}
                  >
                    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m20 6-11 11-5-5" />
                    </svg>
                    best
                  </span>
                )}
              </div>
              <div style={{ fontSize: 11, lineHeight: 1.5, color: t.ink2, minHeight: 100 }}>{c.text}</div>
              <div
                style={{
                  display: "grid",
                  gap: 3,
                  paddingTop: 8,
                  borderTop: `1px solid ${t.line}`,
                  fontFamily: MONO,
                  fontSize: 10,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                <Stat t={t} k="latency" v={`${c.latency} ms`} good={c.latency === Math.min(...COLS.map((x) => x.latency))} />
                <Stat t={t} k="tokens" v={String(c.tokens)} good={false} />
                <Stat t={t} k="cost" v={`$${c.cost.toFixed(4)}`} good={c.cost === Math.min(...COLS.map((x) => x.cost))} />
              </div>
            </button>
          );
        })}
      </div>

      <div style={{ marginTop: 10, fontSize: 10.5, color: t.muted, textAlign: "center" }}>
        Tap a column to mark it as the winner
      </div>
    </div>
  );
}

function Stat({ t, k, v, good }: { t: (typeof THEME)["light"]; k: string; v: string; good: boolean }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between" }}>
      <span style={{ color: t.muted }}>{k}</span>
      <span style={{ color: good ? t.ok : t.ink2 }}>{v}</span>
    </div>
  );
}
