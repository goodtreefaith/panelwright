"use client";

// Crash Report — single file, no dependencies besides React 18+.
// Copy this file into your app as components/crash-report.tsx and render <CrashReport />.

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

const Ico = ({ d, s = 12, w = 2 }: { d: string; s?: number; w?: number }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0, display: "block" }}>
    <path d={d} />
  </svg>
);
const CHECK = "M5 12.5l4.5 4.5L19 7.5";

const STACK: string[] = [
  "TypeError: Cannot read properties of undefined",
  "  at CartTotal (cart-total.tsx:48:21)",
  "  at renderWithHooks (react-dom.js:15486)",
  "  at updateFunctionComponent (react-dom.js:19617)",
  "  at beginWork (react-dom.js:21340)",
];

export default function CrashReport({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [send, setSend] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [phase, setPhase] = useState<"idle" | "restarting" | "done">("idle");

  const restart = () => {
    setPhase("restarting");
    setTimeout(() => setPhase("done"), 1200);
  };

  if (phase === "done") {
    return (
      <div style={{ width: 350, background: t.bg, border: `1px solid ${t.line}`, borderRadius: 14, padding: 22, textAlign: "center", color: t.ink, fontFamily: SANS, boxSizing: "border-box" }}>
        <div style={{ width: 34, height: 34, borderRadius: 999, background: `${t.ok}1a`, color: t.ok, display: "grid", placeItems: "center", margin: "0 auto" }}><Ico d={CHECK} s={16} /></div>
        <div style={{ fontSize: 13.5, fontWeight: 600, marginTop: 9 }}>Back up and running</div>
        <div style={{ fontSize: 11, color: t.ink2, marginTop: 3 }}>{send ? "Report #CR-20418 sent. Thanks for helping." : "No report was sent."}</div>
        <button onClick={() => setPhase("idle")} aria-label="Replay crash" style={{ marginTop: 10, border: 0, background: "transparent", color: t.accent, fontSize: 10.5, fontFamily: MONO, cursor: "pointer" }}>
          replay
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        width: 350,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", gap: 11, alignItems: "flex-start" }}>
        <span style={{ width: 34, height: 34, borderRadius: 10, background: `${t.bad}16`, display: "grid", placeItems: "center", flexShrink: 0 }}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={t.bad} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 4l9 16H3zM12 10v4M12 17h.01" />
          </svg>
        </span>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-0.01em" }}>Acme quit unexpectedly</div>
          <div style={{ fontSize: 11, color: t.ink2, marginTop: 3, lineHeight: 1.5 }}>
            Something went wrong while rendering your cart. Your last 2 minutes of work were autosaved.
          </div>
        </div>
      </div>

      <div style={{ marginTop: 13, background: t.panel, border: `1px solid ${t.line}`, borderRadius: 9, overflow: "hidden" }}>
        <button
          onClick={() => setExpanded((e) => !e)}
          aria-expanded={expanded}
          aria-label="Toggle stack trace"
          style={{ all: "unset", boxSizing: "border-box", width: "100%", display: "flex", alignItems: "center", gap: 8, padding: "7px 10px", cursor: "pointer" }}
        >
          <span style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Stack summary</span>
          <span style={{ fontSize: 10, fontFamily: MONO, color: t.bad, fontVariantNumeric: "tabular-nums" }}>code 0x1F · build 4821</span>
          <span style={{ marginLeft: "auto", color: t.muted, transform: expanded ? "rotate(180deg)" : "none", transition: "transform 0.15s" }}><Ico d="M6 9l6 6 6-6" /></span>
        </button>
        <div style={{ padding: "0 10px 9px", fontFamily: MONO, fontSize: 10, lineHeight: 1.6, color: t.ink2, whiteSpace: "pre", overflow: "hidden" }}>
          {STACK.slice(0, expanded ? STACK.length : 2).map((l, i) => (
            <div key={i} style={{ color: i === 0 ? t.bad : t.ink2, overflow: "hidden", textOverflow: "ellipsis" }}>{l}</div>
          ))}
        </div>
      </div>

      <button
        role="checkbox"
        aria-checked={send}
        aria-label="Send crash report"
        onClick={() => setSend((s) => !s)}
        style={{ all: "unset", display: "flex", alignItems: "center", gap: 9, marginTop: 12, cursor: "pointer", fontSize: 11, color: t.ink2 }}
      >
        <span style={{ width: 15, height: 15, borderRadius: 4, border: `1px solid ${send ? t.accent : t.line}`, background: send ? t.accent : "transparent", display: "grid", placeItems: "center", color: t.bg, transition: "all 0.12s" }}>
          {send ? <Ico d={CHECK} s={11} /> : null}
        </span>
        Send anonymous crash report to help us fix this
      </button>

      <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
        <button
          onClick={restart}
          disabled={phase === "restarting"}
          aria-label="Restart app"
          style={{ flex: 1, height: 34, borderRadius: 8, border: 0, background: t.ink, color: t.bg, fontSize: 11.5, fontWeight: 550, fontFamily: "inherit", cursor: "pointer", opacity: phase === "restarting" ? 0.6 : 1 }}
        >
          {phase === "restarting" ? "Restarting…" : "Restart app"}
        </button>
        <button
          aria-label="Quit"
          style={{ height: 34, padding: "0 14px", borderRadius: 8, border: `1px solid ${t.line}`, background: "transparent", color: t.ink2, fontSize: 11.5, fontFamily: "inherit", cursor: "pointer" }}
        >
          Quit
        </button>
      </div>
    </div>
  );
}
