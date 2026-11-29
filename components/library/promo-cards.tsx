"use client";

// Promo Cards — single file, no dependencies besides React 18+.
// Copy this file into your app as components/promo-cards.tsx and render <PromoCards />.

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

const PROMOS = [
  {
    eyebrow: "Limited · ends Friday",
    title: "Two months free on annual",
    body: "Switch to yearly billing and keep the same seats. No migration, no downtime.",
    cta: "Upgrade to annual",
  },
  {
    eyebrow: "New feature",
    title: "Agent traces are here",
    body: "See every step your AI agent takes, with token counts and tool calls inline.",
    cta: "Try it in beta",
  },
];

export default function PromoCards({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [i, setI] = useState(0);
  const [closed, setClosed] = useState(false);
  const p = PROMOS[i];

  if (closed) {
    return (
      <div
        style={{
          width: 336,
          padding: 22,
          border: `1px dashed ${t.line}`,
          borderRadius: 14,
          textAlign: "center",
          color: t.muted,
          fontSize: 11.5,
          fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
          boxSizing: "border-box",
        }}
      >
        promo dismissed ·{" "}
        <button
          onClick={() => setClosed(false)}
          style={{ border: 0, background: "transparent", color: t.accent, cursor: "pointer", font: "inherit" }}
        >
          show again
        </button>
      </div>
    );
  }

  return (
    <div style={{ width: 336, fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif', boxSizing: "border-box" }}>
      <div
        key={i}
        style={{
          position: "relative",
          background: `linear-gradient(140deg, ${t.panel}, ${t.bg})`,
          border: `1px solid ${t.line}`,
          borderRadius: 14,
          padding: 16,
          overflow: "hidden",
          animation: "pin 0.3s ease",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -34,
            top: -34,
            width: 108,
            height: 108,
            borderRadius: 999,
            background: t.accent,
            opacity: 0.09,
          }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          <span
            style={{
              fontSize: 9,
              fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              color: t.accent,
              border: `1px solid ${t.accent}44`,
              background: `${t.accent}12`,
              borderRadius: 4,
              padding: "2px 6px",
            }}
          >
            {p.eyebrow}
          </span>
          <button
            onClick={() => setClosed(true)}
            aria-label="Dismiss promo"
            style={{
              marginLeft: "auto",
              border: 0,
              background: "transparent",
              color: t.muted,
              fontSize: 13,
              cursor: "pointer",
              lineHeight: 1,
            }}
          >
            ×
          </button>
        </div>

        <div style={{ fontSize: 16.5, fontWeight: 600, letterSpacing: "-0.02em", color: t.ink, marginTop: 10, lineHeight: 1.2 }}>
          {p.title}
        </div>
        <div style={{ fontSize: 11.5, color: t.ink2, marginTop: 5, lineHeight: 1.5 }}>{p.body}</div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 13 }}>
          <button
            style={{
              border: 0,
              background: t.ink,
              color: t.bg,
              borderRadius: 7,
              padding: "7px 13px",
              fontSize: 11.5,
              fontWeight: 550,
              font: "inherit",
              cursor: "pointer",
            }}
          >
            {p.cta}
          </button>
          <button
            onClick={() => setI((x) => (x + 1) % PROMOS.length)}
            style={{
              border: 0,
              background: "transparent",
              color: t.muted,
              fontSize: 10.5,
              fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
              cursor: "pointer",
            }}
          >
            next →
          </button>
        </div>
      </div>

      <div style={{ display: "flex", gap: 4, marginTop: 9, justifyContent: "center" }}>
        {PROMOS.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setI(idx)}
            aria-label={`Promo ${idx + 1}`}
            style={{
              width: 18,
              height: 3,
              borderRadius: 999,
              border: 0,
              background: idx === i ? t.ink : t.line,
              cursor: "pointer",
              padding: 0,
            }}
          />
        ))}
      </div>

      <style>{`@keyframes pin{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}
