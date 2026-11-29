"use client";

// Terminal — single file, no dependencies besides React 18+.
// Copy this file into your app as components/terminal.tsx and render <Terminal />.

import { useEffect, useRef, useState } from "react";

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

type Tone = "dim" | "ink" | "ok" | "warn" | "bad" | "cmd";
type Out = { tone: Tone; text: string };

const PROMPT = "dev@oversight ~ %";
const SUGGESTIONS = ["help", "deploy staging", "test", "status", "clear"];

function run(cmd: string): Out[] | "clear" {
  switch (cmd) {
    case "help":
      return [
        { tone: "ink", text: "commands: help, deploy staging, test," },
        { tone: "ink", text: "          status, clear" },
      ];
    case "deploy staging":
      return [
        { tone: "ok", text: "✓ Built in 4.2 s (452 kB)" },
        { tone: "ok", text: "✓ 38 files uploaded" },
        { tone: "ok", text: "✓ Live at https://staging.oversight.app" },
      ];
    case "test":
      return [
        { tone: "ok", text: "✓ 212 passed · 0 failed" },
        { tone: "dim", text: "  coverage 87.4% · 6.1 s" },
      ];
    case "status":
      return [{ tone: "warn", text: "⚠ api up · worker up · llm degraded (p95 1.4 s)" }];
    case "clear":
      return "clear";
    default:
      return [{ tone: "bad", text: `zsh: command not found: ${cmd}` }];
  }
}

const INTRO: Out[] = [{ tone: "dim", text: "Oversight CLI 2.8.1. Type help to get started." }];

export default function Terminal({
  theme = "dark",
  accent = { h: 149, s: 0.72, v: 0.81 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [out, setOut] = useState<Out[]>([
    ...INTRO,
    { tone: "cmd", text: "deploy staging" },
    ...(run("deploy staging") as Out[]),
    { tone: "cmd", text: "status" },
    ...(run("status") as Out[]),
  ]);
  const [draft, setDraft] = useState("");
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [out]);

  const exec = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    const res = run(cmd);
    setOut((o) => (res === "clear" ? INTRO : [...o, { tone: "cmd", text: cmd }, ...res]));
    setDraft("");
  };

  const color = (tone: Tone) =>
    ({ dim: t.muted, ink: t.ink2, ok: t.ok, warn: t.warn, bad: t.bad, cmd: t.ink })[tone];

  return (
    <div
      style={{
        width: 352,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 16,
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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="14" height="13" viewBox="0 0 24 22" fill="none" aria-hidden>
          <rect x="1" y="1" width="22" height="20" rx="4" fill={t.accent} />
          <path d="m6 7 4 4-4 4" stroke={t.dark ? "#0a0a0a" : "#fff"} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12 15h6" stroke={t.dark ? "#0a0a0a" : "#fff"} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>dev@oversight</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9.5, color: t.muted }}>zsh</span>
      </div>

      <div
        ref={scroller}
        style={{
          position: "relative",
          marginTop: 12,
          height: 168,
          overflowY: "auto",
          background: t.sunken,
          border: `1px solid ${t.line}`,
          borderRadius: 12,
          padding: "10px 11px",
          fontFamily: MONO,
          fontSize: 10,
          lineHeight: 1.62,
          boxShadow: t.dark ? "inset 0 1px 0 rgba(255,255,255,0.03)" : "none",
        }}
      >
        {out.map((o, i) =>
          o.tone === "cmd" ? (
            <div key={i} style={{ whiteSpace: "pre" }}>
              <span style={{ color: t.ok }}>{PROMPT} </span>
              <span style={{ color: t.ink, fontWeight: 700 }}>{o.text}</span>
            </div>
          ) : (
            <div key={i} style={{ color: color(o.tone), whiteSpace: "pre" }}>
              {o.text}
            </div>
          ),
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            exec(draft);
          }}
          style={{ display: "flex", whiteSpace: "pre" }}
        >
          <span style={{ color: t.ok }}>{PROMPT} </span>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            aria-label="Terminal input"
            spellCheck={false}
            autoComplete="off"
            style={{
              flex: 1,
              minWidth: 0,
              background: "transparent",
              border: 0,
              outline: 0,
              padding: 0,
              color: t.ink,
              fontFamily: MONO,
              fontSize: 10,
              fontWeight: 700,
              caretColor: t.accent,
            }}
          />
        </form>
      </div>

      <div style={{ position: "relative", display: "flex", flexWrap: "wrap", gap: 5, marginTop: 10 }}>
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => exec(s)}
            style={{
              padding: "4px 9px",
              borderRadius: 7,
              border: `1px solid ${t.line}`,
              background: t.raised,
              color: t.ink2,
              fontFamily: MONO,
              fontSize: 9.5,
              cursor: "pointer",
            }}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
