"use client";

// Guardrails — single file, no dependencies besides React 18+.
// Copy this file into your app as components/guardrails.tsx and render <Guardrails />.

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

type Check = { id: string; name: string; desc: string; state: "pass" | "flag"; latency: number; blocked: number; mode: "block" | "warn" };

const CHECKS: Check[] = [
  { id: "pii", name: "PII detection", desc: "Emails, phone numbers, card numbers", state: "flag", latency: 18, blocked: 42, mode: "block" },
  { id: "tox", name: "Toxicity", desc: "Hate, harassment, self-harm", state: "pass", latency: 24, blocked: 9, mode: "block" },
  { id: "jb", name: "Jailbreak", desc: "Prompt injection and role override", state: "flag", latency: 31, blocked: 17, mode: "block" },
  { id: "off", name: "Off-topic", desc: "Outside the support domain", state: "pass", latency: 12, blocked: 63, mode: "warn" },
  { id: "sec", name: "Secret leak", desc: "API keys and tokens in output", state: "pass", latency: 9, blocked: 3, mode: "block" },
];

export default function Guardrails({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [enabled, setEnabled] = useState<Record<string, boolean>>({ pii: true, tox: true, jb: true, off: true, sec: true });

  const totalBlocked = CHECKS.filter((c) => enabled[c.id] && c.mode === "block").reduce((a, c) => a + c.blocked, 0);
  const totalLat = CHECKS.filter((c) => enabled[c.id]).reduce((a, c) => a + c.latency, 0);

  return (
    <div
      style={{
        width: 380,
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
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 16px", background: t.panel, borderBottom: `1px solid ${t.line}` }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3 4 6v6c0 5 3.4 8.2 8 9 4.6-.8 8-4 8-9V6z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
        <span style={{ fontWeight: 600, fontSize: 13 }}>Guardrails</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          +{totalLat} ms / request
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 8, padding: "14px 16px 10px" }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums" }}>{totalBlocked}</span>
        <span style={{ fontSize: 11, color: t.muted }}>requests blocked · last 24h</span>
      </div>

      {CHECKS.map((c) => {
        const on = enabled[c.id];
        const flagged = on && c.state === "flag";
        const col = !on ? t.muted : flagged ? t.warn : t.ok;
        return (
          <div
            key={c.id}
            style={{
              display: "grid",
              gridTemplateColumns: "10px 1fr auto auto",
              alignItems: "center",
              gap: 10,
              padding: "10px 16px",
              borderTop: `1px solid ${t.line}`,
              opacity: on ? 1 : 0.55,
            }}
          >
            <span style={{ width: 8, height: 8, borderRadius: 999, background: col, boxShadow: flagged ? `0 0 0 3px ${col}22` : "none" }} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 11.5, fontWeight: 600 }}>{c.name}</div>
              <div style={{ fontSize: 10, color: t.muted, marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.desc}</div>
            </div>
            <div style={{ textAlign: "right", fontFamily: MONO, fontSize: 10, fontVariantNumeric: "tabular-nums" }}>
              <div style={{ color: col, textTransform: "uppercase", letterSpacing: "0.06em", fontSize: 9.5 }}>{!on ? "off" : c.state}</div>
              <div style={{ color: t.muted, marginTop: 2 }}>{c.latency}ms · {c.blocked}</div>
            </div>
            <button
              role="switch"
              aria-checked={on}
              aria-label={`Toggle ${c.name}`}
              onClick={() => setEnabled((s) => ({ ...s, [c.id]: !s[c.id] }))}
              style={{ width: 28, height: 16, borderRadius: 999, border: "none", background: on ? t.accent : t.line, position: "relative", cursor: "pointer", padding: 0 }}
            >
              <span style={{ position: "absolute", top: 2, left: on ? 14 : 2, width: 12, height: 12, borderRadius: 999, background: "#ffffff", transition: "left .15s" }} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
