"use client";

// Snooze Reminder — single file, no dependencies besides React 18+.
// Copy this file into your app as components/snooze-reminder.tsx and render <SnoozeReminder />.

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

type Opt = { key: string; label: string; sub: string };
const OPTS: Opt[] = [
  { key: "10m", label: "10 min", sub: "9:52 AM" },
  { key: "1h", label: "1 hour", sub: "10:42 AM" },
  { key: "tom", label: "Tomorrow", sub: "9:00 AM" },
  { key: "next", label: "Next week", sub: "Mon 9:00" },
];

export default function SnoozeReminder({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [snoozed, setSnoozed] = useState<Opt | null>(null);
  const [done, setDone] = useState(false);

  if (done || snoozed) {
    const c = done ? t.ok : t.accent;
    return (
      <div style={{ width: 330, background: t.bg, border: `1px solid ${t.line}`, borderRadius: 14, padding: 20, textAlign: "center", color: t.ink, fontFamily: SANS, boxSizing: "border-box" }}>
        <div style={{ width: 34, height: 34, borderRadius: 999, background: `${c}18`, color: c, display: "grid", placeItems: "center", margin: "0 auto" }}><Ico d={done ? CHECK : "M12 8v4.5l3 2M12 21a8 8 0 100-16 8 8 0 000 16zM5 3.5L2.5 6M19 3.5L21.5 6"} s={16} /></div>
        <div style={{ fontSize: 13.5, fontWeight: 600, marginTop: 9 }}>{done ? "Marked as done" : `Snoozed until ${snoozed?.sub}`}</div>
        <div style={{ fontSize: 11, color: t.ink2, marginTop: 3 }}>“Send Q4 invoice to Acme Co.”</div>
        <button
          onClick={() => {
            setSnoozed(null);
            setDone(false);
          }}
          aria-label="Undo"
          style={{ marginTop: 10, border: 0, background: "transparent", color: t.accent, fontSize: 10.5, fontFamily: MONO, cursor: "pointer" }}
        >
          undo
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        width: 330,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
        <span style={{ width: 8, height: 8, borderRadius: 999, background: t.warn, animation: "srpulse 1.6s ease-in-out infinite" }} />
        <span style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.warn }}>Due now</span>
        <span style={{ marginLeft: "auto", fontSize: 10, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>9:42 AM</span>
      </div>

      <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-0.01em", marginTop: 10 }}>Send Q4 invoice to Acme Co.</div>
      <div style={{ fontSize: 11, color: t.ink2, marginTop: 3 }}>$4,820.00 · net 30 · created by Mara</div>

      <div style={{ fontSize: 11, fontWeight: 550, color: t.ink2, marginTop: 15, marginBottom: 7 }}>Snooze for</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 7 }}>
        {OPTS.map((o) => (
          <button
            key={o.key}
            onClick={() => setSnoozed(o)}
            aria-label={`Snooze ${o.label}`}
            style={{
              all: "unset",
              boxSizing: "border-box",
              cursor: "pointer",
              border: `1px solid ${t.line}`,
              background: t.panel,
              borderRadius: 9,
              padding: "7px 10px",
              transition: "border-color 0.15s",
            }}
          >
            <div style={{ fontSize: 11.5, fontWeight: 570 }}>{o.label}</div>
            <div style={{ fontSize: 10, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums", marginTop: 1 }}>{o.sub}</div>
          </button>
        ))}
      </div>

      <button
        onClick={() => setDone(true)}
        aria-label="Mark as done"
        style={{ marginTop: 12, width: "100%", height: 32, borderRadius: 8, border: 0, background: t.ink, color: t.bg, fontSize: 11.5, fontWeight: 550, fontFamily: "inherit", cursor: "pointer" }}
      >
        Mark as done
      </button>
      <style>{`@keyframes srpulse{0%,100%{opacity:1}50%{opacity:.3}}`}</style>
    </div>
  );
}
