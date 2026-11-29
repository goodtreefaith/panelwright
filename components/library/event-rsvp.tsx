"use client";

// Event RSVP — single file, no dependencies besides React 18+.
// Copy this file into your app as components/event-rsvp.tsx and render <EventRsvp />.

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

type Rsvp = "going" | "maybe" | "no";
const GUESTS: { name: string; hue: number }[] = [
  { name: "Mara Reyes", hue: 226 },
  { name: "Ken Okafor", hue: 152 },
  { name: "Ada Lim", hue: 38 },
  { name: "Priya Nair", hue: 268 },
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
          color: on ? "#fff" : t.ink2,
          fontSize: 11.5,
          fontWeight: 550,
          fontFamily: "inherit",
          cursor: "pointer",
          transition: "all 0.15s",
        }}
      >
        {on && key === "going" ? "✓ " : ""}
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
          <div style={{ background: t.bad, color: "#fff", fontSize: 9.5, fontFamily: MONO, letterSpacing: "0.12em", padding: "3px 0" }}>DEC</div>
          <div style={{ fontSize: 22, fontWeight: 700, fontFamily: MONO, fontVariantNumeric: "tabular-nums", padding: "3px 0 4px", letterSpacing: "-0.03em" }}>12</div>
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.25 }}>Year-end team dinner</div>
          <div style={{ fontSize: 11, color: t.ink2, marginTop: 3 }}>Fri · 7:00 PM – 10:00 PM</div>
          <div style={{ fontSize: 10.5, color: t.muted, marginTop: 1 }}>📍 Lola Rosa Bistro, BGC</div>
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
          <b style={{ color: t.ink, fontFamily: MONO }}>{going}</b> going · <span style={{ fontFamily: MONO }}>{maybe}</span> maybe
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
