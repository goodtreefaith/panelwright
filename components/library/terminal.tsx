"use client";

// Terminal — single file, no dependencies besides React 18+.
// Copy this file into your app as components/terminal.tsx and render <Terminal />.

import { useEffect, useState } from "react";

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

const LINES = [
  { kind: "cmd", text: "npx create-supply-app acme-dashboard" },
  { kind: "out", text: "✔ Detected package manager: pnpm" },
  { kind: "out", text: "✔ Scaffolding Next.js 15 + React 19" },
  { kind: "out", text: "✔ Installing 3 dependencies" },
  { kind: "ok", text: "✔ Ready in 4.2s" },
  { kind: "gap", text: "" },
  { kind: "cmd", text: "cd acme-dashboard && pnpm dev" },
  { kind: "muted", text: "▲ Next.js 15.5.4" },
  { kind: "muted", text: "- Local:   http://localhost:3000" },
  { kind: "ok", text: "✓ Compiled in 812ms" },
];

const PROMPT_LINE = "pnpm add @acme/ui";

export default function Terminal({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [shown, setShown] = useState(0);
  const [typing, setTyping] = useState(0);

  useEffect(() => {
    if (shown < LINES.length) {
      const id = setTimeout(() => setShown((s) => s + 1), LINES[shown].kind === "cmd" ? 340 : 180);
      return () => clearTimeout(id);
    }
  }, [shown]);

  useEffect(() => {
    if (shown < LINES.length) return;
    if (typing >= PROMPT_LINE.length) {
      const reset = setTimeout(() => {
        setShown(0);
        setTyping(0);
      }, 3200);
      return () => clearTimeout(reset);
    }
    const id = setTimeout(() => setTyping((x) => x + 1), 62);
    return () => clearTimeout(id);
  }, [typing, shown]);

  return (
    <div
      style={{
        width: 372,
        background: theme === "dark" ? "#121211" : "#fbfaf8",
        border: `1px solid ${t.line}`,
        borderRadius: 12,
        overflow: "hidden",
        boxSizing: "border-box",
        fontFamily: "ui-monospace, 'SF Mono', Menlo, Consolas, monospace",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          padding: "9px 12px",
          borderBottom: `1px solid ${t.line}`,
          background: theme === "dark" ? "#191918" : "#f2f0ec",
        }}
      >
        {["#f06a5f", "#e8b44a", "#4bbf7a"].map((c) => (
          <span key={c} style={{ width: 8, height: 8, borderRadius: 999, background: c, opacity: 0.85 }} />
        ))}
        <span style={{ marginLeft: 8, fontSize: 10, color: t.muted }}>zsh — acme-dashboard</span>
        <span style={{ marginLeft: "auto", fontSize: 9.5, color: t.muted }}>80×24</span>
      </div>

      <div style={{ padding: "12px 14px", height: 214, overflow: "hidden", fontSize: 11, lineHeight: 1.75 }}>
        {LINES.slice(0, shown).map((l, i) => {
          if (l.kind === "gap") return <div key={i} style={{ height: 6 }} />;
          if (l.kind === "cmd")
            return (
              <div key={i} style={{ color: t.ink }}>
                <span style={{ color: t.accent }}>❯</span>{" "}
                <span style={{ color: t.ok }}>~</span>{" "}
                <span>{l.text}</span>
              </div>
            );
          return (
            <div
              key={i}
              style={{
                color: l.kind === "ok" ? t.ok : l.kind === "muted" ? t.muted : t.ink2,
              }}
            >
              {l.text}
            </div>
          );
        })}

        {shown >= LINES.length && (
          <div style={{ color: t.ink }}>
            <span style={{ color: t.accent }}>❯</span>{" "}
            <span style={{ color: t.ok }}>~</span>{" "}
            <span>{PROMPT_LINE.slice(0, typing)}</span>
            <span
              style={{
                display: "inline-block",
                width: 7,
                height: 13,
                background: t.ink,
                verticalAlign: -2,
                marginLeft: 1,
                opacity: typing >= PROMPT_LINE.length ? 0.5 : 1,
                animation: "tb 1.05s step-end infinite",
              }}
            />
          </div>
        )}
      </div>
      <style>{`@keyframes tb{0%,100%{opacity:1}50%{opacity:0}}`}</style>
    </div>
  );
}
