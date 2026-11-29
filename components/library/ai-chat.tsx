"use client";

// AI Chat — single file, no dependencies besides React 18+.
// Copy this file into your app as components/ai-chat.tsx and render <AiChat />.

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

type Msg = { role: "user" | "assistant"; text: string };

const THREAD: Msg[] = [
  { role: "user", text: "Why is my Postgres connection pool exhausting under load?" },
  {
    role: "assistant",
    text: "Most often it's long-lived transactions holding connections. Check pg_stat_activity for idle in transaction sessions, and make sure each request releases its client in a finally block. Lowering max to 20 with PgBouncer in front usually",
  },
];

export default function AiChat({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [draft, setDraft] = useState("");
  const [sent, setSent] = useState<Msg[]>([]);
  const all = [...THREAD, ...sent];

  const send = () => {
    const v = draft.trim();
    if (!v) return;
    setSent((s) => [...s, { role: "user", text: v }]);
    setDraft("");
  };

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        color: t.ink,
        fontFamily: SANS,
        fontSize: 12,
        overflow: "hidden",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "12px 16px",
          background: t.panel,
          borderBottom: `1px solid ${t.line}`,
        }}
      >
        <span style={{ width: 7, height: 7, borderRadius: 999, background: t.ok, boxShadow: `0 0 0 3px ${t.ok}22` }} />
        <span style={{ fontWeight: 600, fontSize: 13 }}>Assistant</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.muted }}>sonnet-4.5</span>
      </div>

      <div style={{ padding: 16, display: "grid", gap: 12, minHeight: 220 }}>
        {all.map((m, i) => {
          const isUser = m.role === "user";
          const streaming = !isUser && i === 1;
          return (
            <div
              key={i}
              style={{ display: "flex", flexDirection: "column", alignItems: isUser ? "flex-end" : "flex-start", gap: 4 }}
            >
              <span style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>
                {isUser ? "You" : "Assistant"}
              </span>
              <div
                style={{
                  maxWidth: "86%",
                  padding: "9px 12px",
                  borderRadius: isUser ? "12px 12px 3px 12px" : "12px 12px 12px 3px",
                  background: isUser ? t.accent : t.panel,
                  color: isUser ? (theme === "dark" ? "#111517" : "#ffffff") : t.ink,
                  border: isUser ? "none" : `1px solid ${t.line}`,
                  lineHeight: 1.55,
                  fontSize: 12,
                }}
              >
                {m.text}
                {streaming && (
                  <span
                    style={{
                      display: "inline-block",
                      width: 6,
                      height: 13,
                      marginLeft: 2,
                      verticalAlign: "-2px",
                      borderRadius: 1,
                      background: t.accent,
                      animation: "ac 1s steps(2) infinite",
                    }}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          display: "flex",
          gap: 14,
          padding: "8px 16px",
          borderTop: `1px solid ${t.line}`,
          fontFamily: MONO,
          fontSize: 10,
          color: t.muted,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        <span>in 1,284</span>
        <span>out 412</span>
        <span style={{ marginLeft: "auto" }}>$0.0094</span>
      </div>

      <div style={{ display: "flex", gap: 8, padding: "10px 12px 12px", borderTop: `1px solid ${t.line}` }}>
        <input
          aria-label="Message"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Ask a follow-up…"
          style={{
            flex: 1,
            minWidth: 0,
            background: t.panel,
            border: `1px solid ${t.line}`,
            borderRadius: 8,
            padding: "8px 10px",
            fontSize: 12,
            color: t.ink,
            fontFamily: SANS,
            outline: "none",
          }}
        />
        <button
          aria-label="Send message"
          onClick={send}
          style={{
            width: 34,
            border: "none",
            borderRadius: 8,
            background: draft.trim() ? t.accent : t.panel,
            color: draft.trim() ? (theme === "dark" ? "#111517" : "#ffffff") : t.muted,
            cursor: "pointer",
            display: "grid",
            placeItems: "center",
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 19V5M5 12l7-7 7 7" />
          </svg>
        </button>
      </div>

      <style>{`@keyframes ac{0%{opacity:1}50%{opacity:0}100%{opacity:1}}`}</style>
    </div>
  );
}
