"use client";

// Empty Inbox — single file, no dependencies besides React 18+.
// Copy this file into your app as components/empty-inbox.tsx and render <EmptyInbox />.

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

export default function EmptyInbox({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [composing, setComposing] = useState(false);
  const [cleared, setCleared] = useState(128);

  return (
    <div
      style={{
        width: 320,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
        textAlign: "center",
      }}
    >
      <div style={{ display: "flex", alignItems: "center" }}>
        <span style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Inbox</span>
        <span style={{ marginLeft: "auto", fontSize: 10, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>0 unread</span>
      </div>

      <div style={{ position: "relative", width: 96, height: 84, margin: "18px auto 0" }}>
        <div
          style={{
            position: "absolute",
            inset: "8px 6px 0",
            borderRadius: "10px 10px 14px 14px",
            background: t.panel,
            border: `1px solid ${t.line}`,
          }}
        />
        <svg width="96" height="84" viewBox="0 0 96 84" fill="none" style={{ position: "absolute", inset: 0 }}>
          <path d="M14 46l10-24a6 6 0 015.5-3.6h37a6 6 0 015.5 3.6L82 46" stroke={t.muted} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M14 46h22a8 8 0 0016 0h30v18a6 6 0 01-6 6H20a6 6 0 01-6-6z" fill={t.bg} stroke={t.muted} strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M40 30l6 6 11-12" stroke={t.ok} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span style={{ position: "absolute", left: -4, top: 6, width: 6, height: 6, borderRadius: 999, background: t.accent, opacity: 0.55 }} />
        <span style={{ position: "absolute", right: 0, top: 0, width: 9, height: 9, borderRadius: 999, background: t.ok, opacity: 0.35 }} />
        <span style={{ position: "absolute", right: -10, top: 36, width: 4, height: 4, borderRadius: 999, background: t.warn, opacity: 0.6 }} />
      </div>

      <div style={{ fontSize: 16, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 14 }}>Inbox zero. Nice work.</div>
      <div style={{ fontSize: 11.5, color: t.ink2, marginTop: 5, lineHeight: 1.5, padding: "0 10px" }}>
        You cleared <span style={{ fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: t.ink }}>{cleared}</span> messages this week. New mentions and
        replies will land here.
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 15, justifyContent: "center" }}>
        <button
          onClick={() => {
            setComposing((c) => !c);
            setCleared((n) => n + (composing ? 0 : 1));
          }}
          aria-label="Compose message"
          style={{
            border: 0,
            background: t.ink,
            color: t.bg,
            borderRadius: 8,
            padding: "8px 14px",
            fontSize: 11.5,
            fontWeight: 550,
            fontFamily: "inherit",
            cursor: "pointer",
          }}
        >
          {composing ? "Drafting…" : "Compose message"}
        </button>
        <button
          aria-label="View archive"
          style={{
            border: `1px solid ${t.line}`,
            background: "transparent",
            color: t.ink2,
            borderRadius: 8,
            padding: "8px 12px",
            fontSize: 11.5,
            fontFamily: "inherit",
            cursor: "pointer",
          }}
        >
          View archive
        </button>
      </div>

      {composing && (
        <div
          style={{
            marginTop: 12,
            textAlign: "left",
            background: t.panel,
            border: `1px solid ${t.line}`,
            borderRadius: 9,
            padding: "8px 10px",
            fontSize: 10.5,
            color: t.muted,
            animation: "eiin 0.22s ease",
          }}
        >
          <span style={{ fontFamily: MONO }}>To:</span> <span style={{ color: t.ink2 }}>design-team@acme.co</span>
        </div>
      )}
      <style>{`@keyframes eiin{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}
