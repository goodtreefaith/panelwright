"use client";

// Agent Trace — single file, no dependencies besides React 18+.
// Copy this file into your app as components/agent-trace.tsx and render <AgentTrace />.

import { useState, type CSSProperties } from "react";

type Accent = { h: number; s: number; v: number };

function kit(theme: "light" | "dark", a: Accent) {
  const A = (l: number, s = a.s * 100) => `hsl(${a.h} ${s}% ${l}%)`;
  const dark = theme === "dark";
  return {
    dark,
    bg: dark ? "#181818" : "#ffffff",
    raised: dark ? "#202020" : "#f6f6f5",
    sunken: dark ? "#141414" : "#fafafa",
    ink: dark ? "#f5f5f4" : "#101010",
    ink2: dark ? "#a3a3a1" : "#4a4a48",
    muted: dark ? "#6f6f6d" : "#8a8a86",
    line: dark ? "rgba(255,255,255,0.075)" : "rgba(0,0,0,0.085)",
    lineStrong: dark ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.16)",
    accent: A(dark ? 66 : 46),
    accentSoft: A(dark ? 22 : 92),
    accentGlow: `0 0 20px ${A(62)}55`,
    ok: dark ? "#3ddc97" : "#12855a",
    warn: dark ? "#f0b354" : "#a86a10",
    bad: dark ? "#f2705f" : "#bf4132",
  };
}

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

type Step = {
  kind: "thinking" | "tool" | "result" | "stream";
  label: string;
  title: string;
  ms: number;
  tok: number;
};

const STEPS: Step[] = [
  { kind: "thinking", label: "Thinking", title: "Plan", ms: 900, tok: 64 },
  { kind: "tool", label: "Tool call", title: "deploys.list", ms: 420, tok: 18 },
  { kind: "result", label: "Result", title: "2 deploys", ms: 48, tok: 7 },
  { kind: "stream", label: "Stream", title: "#412 (Tu", ms: 0, tok: 0 },
];

const TOTAL_MS = STEPS.reduce((a, s) => a + s.ms, 0);

export default function AgentTrace({
  theme = "dark",
  accent = { h: 254, s: 0.6, v: 0.93 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [running, setRunning] = useState(true);
  const [cursor, setCursor] = useState(2);
  const [runId, setRunId] = useState("7f3a");

  const shown = STEPS.slice(0, cursor + 1);
  const ms = shown.reduce((a, s) => a + s.ms, 0);
  const tok = shown.reduce((a, s) => a + s.tok, 0);
  const tools = shown.filter((s) => s.kind === "tool").length;
  const active = Math.min(cursor, STEPS.length - 1);

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 15,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {t.dark && (
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M4 7h6v6H4zM14 4h6v6h-6zM14 14h6v6h-6z" />
          <path d="M10 10h4M17 10v4" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Agent trace</span>
        <span
          style={{
            marginLeft: "auto",
            fontSize: 10,
            fontWeight: 600,
            color: t.accent,
            background: t.accentSoft,
            borderRadius: 999,
            padding: "3px 8px",
            boxShadow: running ? t.accentGlow : "none",
          }}
        >
          {running ? "Running" : "Paused"}
        </span>
      </div>

      <div style={{ position: "relative", marginTop: 12 }}>
        <div style={{ fontSize: 12.5, fontWeight: 560, letterSpacing: "-0.01em" }}>
          “Why did deploys fail last week?”
        </div>
        <div style={{ marginTop: 2, fontFamily: MONO, fontSize: 10, color: t.muted }}>run_{runId}</div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 12 }}>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
            {(ms / 1000).toFixed(2)}
            <span style={{ fontSize: 14, fontWeight: 550, marginLeft: 3 }}>s</span>
          </span>
          <span style={{ fontSize: 11, color: t.ink2 }}>
            {tok} tokens · {tools} tool call{tools === 1 ? "" : "s"}
          </span>
        </div>

        <div style={{ marginTop: 8, position: "relative", height: 14 }}>
          <div
            aria-hidden
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 5,
              height: 4,
              borderRadius: 2,
              backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 5px)`,
            }}
          />
          <div style={{ position: "relative", display: "flex", height: 8, marginTop: 3, borderRadius: 4, overflow: "hidden", width: "72%" }}>
            {STEPS.map((s, i) =>
              s.ms > 0 && i <= cursor ? (
                <div
                  key={s.title}
                  style={{
                    width: `${(s.ms / (TOTAL_MS || 1)) * 100}%`,
                    background: t.accent,
                    opacity: i === active ? 1 : 0.45,
                    boxShadow: i === active ? t.accentGlow : "none",
                  }}
                />
              ) : null,
            )}
          </div>
        </div>

        <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 0 }}>
          {STEPS.map((s, i) => {
            const on = i <= cursor;
            const hot = i === active && on;
            return (
              <button
                key={s.title}
                type="button"
                onClick={() => setCursor(i)}
                style={{
                  display: "grid",
                  gridTemplateColumns: "16px 1fr auto",
                  gap: 8,
                  alignItems: "center",
                  padding: "6px 0",
                  border: 0,
                  background: "transparent",
                  color: on ? t.ink : t.muted,
                  font: "inherit",
                  textAlign: "left",
                  cursor: "pointer",
                  opacity: on ? (s.kind === "stream" && cursor < 3 ? 0.4 : 1) : 0.35,
                }}
              >
                <span style={{ display: "grid", placeItems: "center", position: "relative" }}>
                  {i < STEPS.length - 1 && (
                    <span
                      aria-hidden
                      style={{
                        position: "absolute",
                        top: 12,
                        bottom: -16,
                        width: 1,
                        background: t.lineStrong,
                      }}
                    />
                  )}
                  <StepIcon kind={s.kind} color={hot ? t.accent : t.ink2} />
                </span>
                <span style={{ minWidth: 0 }}>
                  <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.08em", textTransform: "uppercase", color: hot ? t.accent : t.muted }}>
                    {s.label}
                  </span>{" "}
                  <span style={{ fontSize: 12, fontWeight: hot ? 600 : 500 }}>{s.title}</span>
                </span>
                <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
                  {s.ms ? `${s.ms} ms` : ""}
                  {s.tok ? ` · ${s.tok} tok` : ""}
                </span>
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <button
            type="button"
            onClick={() => setRunning((v) => !v)}
            style={ghost(t, true)}
          >
            <svg width="10" height="10" viewBox="0 0 24 24" fill={t.ink} aria-hidden>
              {running ? <path d="M7 5h3v14H7zM14 5h3v14h-3z" /> : <path d="M8 5v14l11-7z" />}
            </svg>
            {running ? "Pause" : "Resume"}
          </button>
          <button
            type="button"
            onClick={() => setCursor((c) => Math.min(STEPS.length - 1, c + 1))}
            style={ghost(t, true)}
          >
            <svg width="10" height="10" viewBox="0 0 24 24" fill={t.ink} aria-hidden>
              <path d="M7 5v14l8-7zM16 5h3v14h-3z" />
            </svg>
            Step
          </button>
          <button
            type="button"
            aria-label="Restart run"
            onClick={() => {
              setCursor(0);
              setRunning(true);
              setRunId((id) => (id === "7f3a" ? "8c21" : "7f3a"));
            }}
            style={{ ...ghost(t, false), width: 32, padding: 0 }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={t.ink2} strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M20 12a8 8 0 1 1-2.2-5.5" />
              <path d="M20 4v6h-6" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

function StepIcon({ kind, color }: { kind: Step["kind"]; color: string }) {
  if (kind === "thinking") {
    return (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" aria-hidden>
        <path d="M9 18h6M10 21h4" />
        <path d="M8 14a5 5 0 1 1 8 0c0 2-1 3-2 3H10c-1 0-2-1-2-3Z" />
      </svg>
    );
  }
  if (kind === "tool") {
    return (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" aria-hidden>
        <path d="M14.5 6.5a4 4 0 0 0-5.7 5.3L4 16.6 7.4 20l4.8-4.8a4 4 0 0 0 5.3-5.7l-2.6 2.6-2.2-2.2 2.6-2.6Z" />
      </svg>
    );
  }
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" aria-hidden>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 5v2M12 17v2M5 12h2M17 12h2" />
    </svg>
  );
}

function ghost(t: ReturnType<typeof kit>, grow: boolean): CSSProperties {
  return {
    flex: grow ? 1 : undefined,
    height: 32,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 10,
    border: `1px solid ${t.lineStrong}`,
    background: t.dark ? "rgba(255,255,255,0.03)" : t.raised,
    color: t.ink,
    font: "inherit",
    fontSize: 12,
    cursor: "pointer",
  };
}
