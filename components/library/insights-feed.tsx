"use client";

// Insights Feed — single file, no dependencies besides React 18+.
// Copy this file into your app as components/insights-feed.tsx and render <InsightsFeed />.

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

type Insight = {
  id: number;
  kind: "win" | "risk" | "note";
  title: string;
  body: string;
  meta: string;
  action: string;
};

const INSIGHTS: Insight[] = [
  {
    id: 1,
    kind: "risk",
    title: "Checkout drop-off spiked 14% on mobile",
    body: "iOS sessions started failing at the payment step after yesterday's release.",
    meta: "detected 2h ago · 3,204 sessions",
    action: "View funnel",
  },
  {
    id: 2,
    kind: "win",
    title: "Annual plan conversion up 22%",
    body: "The pricing page redesign is converting better on returning visitors.",
    meta: "detected 6h ago · +$18.4k MRR",
    action: "See breakdown",
  },
  {
    id: 3,
    kind: "note",
    title: "Two cohorts look unusually retained",
    body: "Teams that invited 3+ members in week one retain 2.1× longer.",
    meta: "detected yesterday · W4 retention",
    action: "Open cohort",
  },
];

export default function InsightsFeed({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [dismissed, setDismissed] = useState<number[]>([]);

  const shown = INSIGHTS.filter((i) => !dismissed.includes(i.id));
  const tone = (k: Insight["kind"]) => (k === "risk" ? t.bad : k === "win" ? t.ok : t.accent);
  const icon = (k: Insight["kind"]) => (
    <svg width={9} height={9} viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {k === "risk" ? <path d="M5 1.8v3.8M5 8.2v.1" /> : k === "win" ? <path d="M5 8.4V1.8M2.2 4.6L5 1.8l2.8 2.8" /> : <path d="M5 4.6v3.6M5 1.8v.1" />}
    </svg>
  );

  return (
    <div
      style={{
        width: 356,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>Insights</div>
        <span
          style={{
            fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
            fontSize: 8.5,
            color: t.accent,
            border: `1px solid ${t.accent}55`,
            background: `${t.accent}10`,
            borderRadius: 4,
            padding: "1px 5px",
          }}
        >
          auto-detected
        </span>
        <span style={{ marginLeft: "auto", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 9.5, color: t.muted }}>
          {shown.length} new
        </span>
      </div>

      <div style={{ marginTop: 11, display: "grid", gap: 8 }}>
        {shown.map((i) => {
          const c = tone(i.kind);
          return (
            <div
              key={i.id}
              style={{
                borderRadius: 8,
                padding: "10px 11px",
                background: t.panel,
                position: "relative",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span
                  style={{
                    width: 15,
                    height: 15,
                    borderRadius: 4,
                    background: `${c}20`,
                    color: c,
                    display: "grid",
                    placeItems: "center",
                    flexShrink: 0,
                  }}
                >
                  {icon(i.kind)}
                </span>
                <span style={{ fontSize: 11, fontWeight: 580, lineHeight: 1.35 }}>{i.title}</span>
                <button
                  onClick={() => setDismissed((d) => [...d, i.id])}
                  aria-label="Dismiss insight"
                  style={{
                    marginLeft: "auto",
                    border: 0,
                    background: "transparent",
                    color: t.muted,
                    cursor: "pointer",
                    padding: 2,
                    display: "grid",
                    placeItems: "center",
                    alignSelf: "flex-start",
                  }}
                >
                  <svg width={10} height={10} viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" aria-hidden>
                    <path d="M2.5 2.5l5 5M7.5 2.5l-5 5" />
                  </svg>
                </button>
              </div>
              <div style={{ fontSize: 10.3, color: t.ink2, marginTop: 5, lineHeight: 1.5 }}>{i.body}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
                <span style={{ fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 8.5, color: t.muted }}>{i.meta}</span>
                <button
                  aria-label={i.action}
                  style={{
                    marginLeft: "auto",
                    border: 0,
                    background: "transparent",
                    padding: 0,
                    fontFamily: "inherit",
                    fontSize: 9.5,
                    color: c,
                    fontWeight: 550,
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  {i.action}
                </button>
              </div>
            </div>
          );
        })}

        {shown.length === 0 && (
          <div style={{ padding: "26px 0", textAlign: "center", fontSize: 11, color: t.muted }}>
            Nothing new. We&apos;ll flag anomalies as they appear.
            <button
              onClick={() => setDismissed([])}
              style={{
                display: "block",
                margin: "8px auto 0",
                border: `1px solid ${t.line}`,
                background: "transparent",
                color: t.ink2,
                borderRadius: 5,
                padding: "2px 8px",
                fontSize: 9.5,
                fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
                cursor: "pointer",
              }}
            >
              restore
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
