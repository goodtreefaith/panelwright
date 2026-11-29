"use client";

// Event RSVP — single file, no dependencies besides React 18+.
// Copy this file into your app as components/event-rsvp.tsx and render <EventRsvp />.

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

type Rsvp = "going" | "maybe" | "no";
const GUESTS: { name: string; hue: number }[] = [
  { name: "Mara Reyes", hue: 226 },
  { name: "Ken Okafor", hue: 152 },
  { name: "Ada Lim", hue: 38 },
  { name: "Priya Nair", hue: 14 },
];

const initials = (n: string) => n.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

export default function EventRsvp({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [rsvp, setRsvp] = useState<Rsvp | null>(null);
  const going = 38 + (rsvp === "going" ? 1 : 0);
  const maybe = 9 + (rsvp === "maybe" ? 1 : 0);
  const capacity = 60;

  const btn = (key: Rsvp, label: string, c: string) => {
    const on = rsvp === key;
    return (
      <button
        key={key}
        onClick={() => setRsvp(on ? null : key)}
        aria-label={`RSVP ${label}`}
        aria-pressed={on}
        style={{
          flex: 1,
          height: 32,
          borderRadius: 8,
          border: `1px solid ${on ? c : t.line}`,
          background: on ? c : "transparent",
          color: on ? t.bg : t.ink2,
          fontSize: 11.5,
          fontWeight: 550,
          fontFamily: "inherit",
          cursor: "pointer",
          transition: "all 0.15s",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 5,
        }}
      >
        {on && key === "going" && (
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        )}
        {label}
      </button>
    );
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
      <div style={{ display: "flex", gap: 12 }}>
        <div style={{ width: 52, flexShrink: 0, borderRadius: 10, overflow: "hidden", border: `1px solid ${t.line}`, textAlign: "center", alignSelf: "flex-start" }}>
          <div style={{ background: t.bad, color: t.bg, fontSize: 9.5, fontFamily: MONO, letterSpacing: "0.12em", padding: "3px 0" }}>DEC</div>
          <div style={{ fontSize: 22, fontWeight: 700, fontFamily: MONO, fontVariantNumeric: "tabular-nums", padding: "3px 0 4px", letterSpacing: "-0.03em" }}>12</div>
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.25 }}>Year-end team dinner</div>
          <div style={{ fontSize: 11, color: t.ink2, marginTop: 3 }}>Friday, 7:00 to 10:00 PM</div>
          <div style={{ fontSize: 10.5, color: t.muted, marginTop: 2, display: "flex", alignItems: "center", gap: 4 }}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 21s-6-5.6-6-11a6 6 0 0112 0c0 5.4-6 11-6 11z" />
              <circle cx="12" cy="10" r="2.2" />
            </svg>
            Lola Rosa Bistro, BGC
          </div>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", marginTop: 14 }}>
        <div style={{ display: "flex" }}>
          {GUESTS.map((g, i) => (
            <span key={g.name} style={{ marginLeft: i ? -7 : 0, width: 24, height: 24, borderRadius: 999, background: `hsl(${g.hue} 52% 52%)`, color: "#fff", display: "grid", placeItems: "center", fontSize: 8.5, fontWeight: 700, border: `2px solid ${t.bg}`, boxSizing: "border-box" }}>
              {initials(g.name)}
            </span>
          ))}
        </div>
        <span style={{ marginLeft: 9, fontSize: 11, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>
          <b style={{ color: t.ink, fontFamily: MONO }}>{going}</b> going, <span style={{ fontFamily: MONO }}>{maybe}</span> maybe
        </span>
      </div>

      <div style={{ height: 3, borderRadius: 999, background: t.line, marginTop: 11, overflow: "hidden" }}>
        <div style={{ width: `${Math.min(100, (going / capacity) * 100)}%`, height: "100%", background: t.ok, transition: "width 0.3s" }} />
      </div>
      <div style={{ fontSize: 10, fontFamily: MONO, color: t.muted, marginTop: 5, fontVariantNumeric: "tabular-nums" }}>{capacity - going} spots left</div>

      <div style={{ display: "flex", gap: 7, marginTop: 13 }}>
        {btn("going", "Going", t.ok)}
        {btn("maybe", "Maybe", t.warn)}
        {btn("no", "Can’t go", t.bad)}
      </div>
    </div>
  );
}
