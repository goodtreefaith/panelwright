"use client";

// Snooze Reminder — single file, no dependencies besides React 18+.
// Copy this file into your app as components/snooze-reminder.tsx and render <SnoozeReminder />.

import { useState } from "react";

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = "ui-monospace, monospace";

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
        <div style={{ width: 34, height: 34, borderRadius: 999, background: `${c}18`, color: c, display: "grid", placeItems: "center", margin: "0 auto", fontSize: 15 }}>{done ? "✓" : "⏰"}</div>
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
        <span style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.warn }}>Reminder · due now</span>
        <span style={{ marginLeft: "auto", fontSize: 10, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>9:42 AM</span>
      </div>

      <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-0.01em", marginTop: 10 }}>Send Q4 invoice to Acme Co.</div>
      <div style={{ fontSize: 11, color: t.ink2, marginTop: 3 }}>$4,820.00 · net 30 · created by Mara</div>

      <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted, marginTop: 15, marginBottom: 7 }}>Snooze for</div>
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
