"use client";

// Reminder Pills — single file, no dependencies besides React 18+.
// Copy this file into your app as components/reminder-pills.tsx and render <ReminderPills />.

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

type Tone = "bad" | "warn" | "accent" | "ok";
type Reminder = { id: number; label: string; when: string; tone: Tone; icon: string };

const ICONS: Record<string, string> = {
  clock: "M12 7v5l3 2M12 21a9 9 0 100-18 9 9 0 000 18z",
  card: "M3 8h18v10H3zM3 11.5h18",
  mail: "M4 6h16v12H4zM4 7l8 6 8-6",
  cal: "M5 6h14v13H5zM5 10h14M9 4v4M15 4v4",
  globe: "M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3c2.5 2.7 2.5 15.3 0 18M12 3c-2.5 2.7-2.5 15.3 0 18",
};

const INITIAL: Reminder[] = [
  { id: 1, label: "Standup", when: "in 10m", tone: "accent", icon: "clock" },
  { id: 2, label: "Invoice #1042 due", when: "today", tone: "bad", icon: "card" },
  { id: 3, label: "Reply to Mara", when: "in 2h", tone: "warn", icon: "mail" },
  { id: 4, label: "Design review", when: "Fri 3:00 PM", tone: "ok", icon: "cal" },
  { id: 5, label: "Renew domain", when: "in 5d", tone: "warn", icon: "globe" },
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
                borderRadius: 6,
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
                  borderRadius: 4,
                  border: 0,
                  background: `${c}1f`,
                  color: c,
                  cursor: "pointer",
                  display: "grid",
                  placeItems: "center",
                  padding: 0,
                }}
              >
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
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
