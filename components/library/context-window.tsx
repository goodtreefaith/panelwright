"use client";

// Context Window — single file, no dependencies besides React 18+.
// Copy this file into your app as components/context-window.tsx and render <ContextWindow />.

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

const LIMIT = 200000;
const WARN_AT = 0.8;

type Seg = { key: string; label: string; tokens: number };

const SEGS: Seg[] = [
  { key: "system", label: "System", tokens: 4200 },
  { key: "prompt", label: "Prompt", tokens: 38600 },
  { key: "history", label: "History", tokens: 96400 },
  { key: "completion", label: "Completion", tokens: 22800 },
];

export default function ContextWindow({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<string | null>(null);

  const colors: Record<string, string> = {
    system: t.ink2,
    prompt: t.accent,
    history: t.warn,
    completion: t.ok,
  };

  const used = SEGS.reduce((a, s) => a + s.tokens, 0);
  const pct = (used / (LIMIT || 1)) * 100;
  const over = used / (LIMIT || 1) >= WARN_AT;
  const fmt = (n: number) => n.toLocaleString("en-US");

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
        <span style={{ fontWeight: 600, fontSize: 13 }}>Context window</span>
        <span style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted, border: `1px solid ${t.line}`, borderRadius: 4, padding: "1px 5px" }}>
          200K
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 14 }}>
        <span style={{ fontSize: 30, fontWeight: 600, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums", color: over ? t.warn : t.ink }}>
          {pct.toFixed(1)}%
        </span>
        <span style={{ fontFamily: MONO, fontSize: 11, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          {fmt(used)} / {fmt(LIMIT)} tokens
        </span>
      </div>

      <div style={{ position: "relative", marginTop: 14 }}>
        <div style={{ display: "flex", height: 18, borderRadius: 6, overflow: "hidden", background: t.panel, border: `1px solid ${t.line}`, gap: 1 }}>
          {SEGS.map((s) => (
            <div
              key={s.key}
              onMouseEnter={() => setHover(s.key)}
              onMouseLeave={() => setHover(null)}
              style={{
                width: `${(s.tokens / (LIMIT || 1)) * 100}%`,
                background: colors[s.key],
                opacity: hover && hover !== s.key ? 0.35 : 0.9,
                transition: "opacity .12s",
              }}
            />
          ))}
        </div>
        <div style={{ position: "absolute", left: `${WARN_AT * 100}%`, top: -5, bottom: -5, width: 0, borderLeft: `1.5px dashed ${t.bad}` }} />
        <div
          style={{
            position: "absolute",
            left: `${WARN_AT * 100}%`,
            top: 28,
            transform: "translateX(-50%)",
            fontFamily: MONO,
            fontSize: 9,
            color: t.bad,
            whiteSpace: "nowrap",
          }}
        >
          80% warn
        </div>
      </div>

      <div style={{ display: "grid", gap: 0, marginTop: 36 }}>
        {SEGS.map((s) => (
          <div
            key={s.key}
            onMouseEnter={() => setHover(s.key)}
            onMouseLeave={() => setHover(null)}
            style={{
              display: "grid",
              gridTemplateColumns: "10px 1fr auto 44px",
              alignItems: "center",
              gap: 8,
              padding: "7px 0",
              borderTop: `1px solid ${t.line}`,
              opacity: hover && hover !== s.key ? 0.5 : 1,
            }}
          >
            <span style={{ width: 8, height: 8, borderRadius: 2, background: colors[s.key] }} />
            <span style={{ fontSize: 11.5 }}>{s.label}</span>
            <span style={{ fontFamily: MONO, fontSize: 10.5, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>{fmt(s.tokens)}</span>
            <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
              {((s.tokens / (LIMIT || 1)) * 100).toFixed(1)}%
            </span>
          </div>
        ))}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            padding: "8px 0 0",
            borderTop: `1px solid ${t.line}`,
            fontFamily: MONO,
            fontSize: 10.5,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          <span style={{ color: t.muted }}>remaining</span>
          <span style={{ color: over ? t.warn : t.ok }}>{fmt(LIMIT - used)}</span>
        </div>
      </div>
    </div>
  );
}
