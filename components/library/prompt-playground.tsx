"use client";

// Prompt Playground — single file, no dependencies besides React 18+.
// Copy this file into your app as components/prompt-playground.tsx and render <PromptPlayground />.

import { useEffect, useState } from "react";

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

const SYSTEM =
  "You are a support triage assistant for Acme Cloud. Classify each ticket by urgency (P1–P4), summarize the issue in one sentence, and suggest the owning team.";

const OUTPUT =
  "P2 — Customer reports intermittent 502s on /v1/files uploads over 50 MB since this morning's deploy.\n\nOwner: Platform Edge. Suggest rolling back gateway v2.14.1 if error rate stays above 1.5%.";

export default function PromptPlayground({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [temp, setTemp] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(512);
  const [running, setRunning] = useState(false);
  const [shown, setShown] = useState(OUTPUT.length);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setShown((n) => {
        if (n >= OUTPUT.length) {
          setRunning(false);
          return OUTPUT.length;
        }
        return Math.min(OUTPUT.length, n + 4);
      });
    }, 40);
    return () => clearInterval(id);
  }, [running]);

  const run = () => {
    setShown(0);
    setRunning(true);
  };

  const promptTokens = Math.round(SYSTEM.length / 4.1);
  const outTokens = Math.round(shown / 4.1);

  const label = {
    fontSize: 10,
    letterSpacing: "0.12em",
    textTransform: "uppercase" as const,
    fontFamily: MONO,
    color: t.muted,
  };

  const slider = (name: string, value: number, min: number, max: number, step: number, set: (v: number) => void, fmt: string) => (
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span style={label}>{name}</span>
        <span style={{ fontFamily: MONO, fontSize: 11, color: t.ink, fontVariantNumeric: "tabular-nums" }}>{fmt}</span>
      </div>
      <input
        type="range"
        aria-label={name}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => set(Number(e.target.value))}
        style={{ width: "100%", accentColor: t.accent, margin: "6px 0 0" }}
      />
    </div>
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
        <span style={{ fontWeight: 600, fontSize: 13 }}>Playground</span>
        <span
          style={{
            fontFamily: MONO,
            fontSize: 9.5,
            color: t.muted,
            border: `1px solid ${t.line}`,
            borderRadius: 4,
            padding: "1px 5px",
          }}
        >
          sonnet-4.5
        </span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          {promptTokens} prompt tok
        </span>
      </div>

      <div style={{ ...label, marginTop: 14, marginBottom: 6 }}>System prompt</div>
      <div
        style={{
          background: t.panel,
          border: `1px solid ${t.line}`,
          borderRadius: 8,
          padding: "9px 10px",
          fontSize: 11.5,
          lineHeight: 1.55,
          color: t.ink2,
          minHeight: 62,
        }}
      >
        {SYSTEM}
      </div>

      <div style={{ display: "flex", gap: 16, marginTop: 14 }}>
        {slider("Temperature", temp, 0, 1, 0.05, setTemp, temp.toFixed(2))}
        {slider("Max tokens", maxTokens, 64, 2048, 64, setMaxTokens, String(maxTokens))}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 14 }}>
        <button
          aria-label="Run prompt"
          onClick={run}
          disabled={running}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            border: "none",
            background: t.accent,
            color: theme === "dark" ? "#111517" : "#ffffff",
            borderRadius: 8,
            padding: "7px 14px",
            fontSize: 12,
            fontWeight: 600,
            cursor: running ? "default" : "pointer",
            opacity: running ? 0.6 : 1,
            fontFamily: SANS,
          }}
        >
          <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
            <path d="M6 4l14 8-14 8z" />
          </svg>
          {running ? "Streaming…" : "Run"}
        </button>
        <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted }}>⌘ ↵</span>
        <span
          style={{
            marginLeft: "auto",
            fontFamily: MONO,
            fontSize: 10,
            color: t.muted,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {outTokens}/{maxTokens} tok
        </span>
      </div>

      <div
        style={{
          marginTop: 12,
          background: theme === "dark" ? "#0e1214" : t.panel,
          border: `1px solid ${t.line}`,
          borderRadius: 8,
          padding: "10px 11px",
          fontFamily: MONO,
          fontSize: 11,
          lineHeight: 1.6,
          color: t.ink2,
          whiteSpace: "pre-wrap",
          minHeight: 96,
        }}
      >
        {OUTPUT.slice(0, shown)}
        {running && (
          <span
            style={{
              display: "inline-block",
              width: 6,
              height: 12,
              marginLeft: 1,
              verticalAlign: "-2px",
              background: t.accent,
              animation: "pp 1s steps(2) infinite",
            }}
          />
        )}
      </div>

      <style>{`@keyframes pp{0%{opacity:1}50%{opacity:0}100%{opacity:1}}`}</style>
    </div>
  );
}
