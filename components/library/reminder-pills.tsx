"use client";

// Reminder Pills — single file, no dependencies besides React 18+.
// Copy this file into your app as components/reminder-pills.tsx and render <ReminderPills />.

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

type Tone = "bad" | "warn" | "accent" | "ok";
type Reminder = { id: number; label: string; when: string; tone: Tone; icon: string };

const ICONS: Record<string, string> = {
  clock: "M12 7v5l3 2M12 21a9 9 0 100-18 9 9 0 000 18z",
  card: "M3 8h18v10H3zM3 11.5h18",
  mail: "M4 6h16v12H4zM4 7l8 6 8-6",
  cal: "M5 6h14v13H5zM5 10h14M9 4v4M15 4v4",
  pill: "M8 16l8-8a3.2 3.2 0 014.5 4.5l-8 8A3.2 3.2 0 018 16zM12 12l4 4",
};

const INITIAL: Reminder[] = [
  { id: 1, label: "Standup", when: "in 10m", tone: "accent", icon: "clock" },
  { id: 2, label: "Invoice #1042 due", when: "today", tone: "bad", icon: "card" },
  { id: 3, label: "Reply to Mara", when: "in 2h", tone: "warn", icon: "mail" },
  { id: 4, label: "Design review", when: "Fri 3:00 PM", tone: "ok", icon: "cal" },
  { id: 5, label: "Renew domain", when: "in 5d", tone: "warn", icon: "pill" },
];

export default function ReminderPills({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [items, setItems] = useState<Reminder[]>(INITIAL);
  const [done, setDone] = useState<number>(0);
  const color = (tone: Tone) => t[tone];

  const dismiss = (id: number) => {
    setItems((p) => p.filter((x) => x.id !== id));
    setDone((d) => d + 1);
  };

  return (
    <div
      style={{
        width: 340,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>Reminders</div>
        <span style={{ marginLeft: "auto", fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          {items.length} open · {done} done
        </span>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginTop: 13, minHeight: 74, alignContent: "flex-start" }}>
        {items.map((r) => {
          const c = color(r.tone);
          return (
            <span
              key={r.id}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: `${c}12`,
                border: `1px solid ${c}38`,
                borderRadius: 999,
                padding: "4px 5px 4px 9px",
                animation: "rpin 0.25s ease",
              }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d={ICONS[r.icon]} />
              </svg>
              <span style={{ fontSize: 11, color: t.ink, fontWeight: 540 }}>{r.label}</span>
              <span style={{ fontSize: 10, color: c, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{r.when}</span>
              <button
                onClick={() => dismiss(r.id)}
                aria-label={`Dismiss ${r.label}`}
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: 999,
                  border: 0,
                  background: `${c}1f`,
                  color: c,
                  cursor: "pointer",
                  fontSize: 11,
                  lineHeight: 1,
                  display: "grid",
                  placeItems: "center",
                  padding: 0,
                }}
              >
                ×
              </button>
            </span>
          );
        })}
        {items.length === 0 && <div style={{ fontSize: 11.5, color: t.muted, padding: "8px 0" }}>Nothing pending. Enjoy the quiet.</div>}
      </div>

      <div style={{ display: "flex", marginTop: 12, paddingTop: 11, borderTop: `1px solid ${t.line}`, alignItems: "center" }}>
        <span style={{ fontSize: 10.5, color: t.muted }}>Next up: Standup</span>
        {items.length < INITIAL.length && (
          <button
            onClick={() => {
              setItems(INITIAL);
              setDone(0);
            }}
            aria-label="Restore reminders"
            style={{ marginLeft: "auto", border: 0, background: "transparent", color: t.accent, fontSize: 10.5, fontFamily: MONO, cursor: "pointer" }}
          >
            restore all
          </button>
        )}
      </div>
      <style>{`@keyframes rpin{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}
