"use client";

// Team Presence — single file, no dependencies besides React 18+.
// Copy this file into your app as components/team-presence.tsx and render <TeamPresence />.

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

type Presence = "online" | "away" | "offline";
type Person = { name: string; hue: number; status: Presence; note: string };

const PEOPLE: Person[] = [
  { name: "Mara Reyes", hue: 226, status: "online", note: "Editing Brand refresh" },
  { name: "Ken Okafor", hue: 152, status: "online", note: "In a call until 3:30" },
  { name: "Ada Lim", hue: 38, status: "away", note: "Back in 20 min" },
  { name: "Tomás Cruz", hue: 352, status: "offline", note: "Last seen 2h ago" },
  { name: "Priya Nair", hue: 14, status: "online", note: "Reviewing PR #482" },
  { name: "Leo Park", hue: 190, status: "offline", note: "Last seen yesterday" },
];

const initials = (n: string) => n.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

export default function TeamPresence({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [sel, setSel] = useState<number>(0);
  const ring = (s: Presence) => (s === "online" ? t.ok : s === "away" ? t.warn : t.line);
  const counts = {
    online: PEOPLE.filter((p) => p.status === "online").length,
    away: PEOPLE.filter((p) => p.status === "away").length,
    offline: PEOPLE.filter((p) => p.status === "offline").length,
  };
  const p = PEOPLE[sel];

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
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>Design team</div>
        <span style={{ marginLeft: "auto", fontSize: 11, fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: t.ok, display: "flex", alignItems: "center", gap: 5 }}>
          <span style={{ width: 6, height: 6, borderRadius: 999, background: t.ok }} />
          {counts.online} online
        </span>
      </div>

      <div style={{ display: "flex", marginTop: 14, paddingLeft: 6 }}>
        {PEOPLE.map((x, i) => {
          const on = i === sel;
          return (
            <button
              key={x.name}
              onClick={() => setSel(i)}
              aria-label={`${x.name}, ${x.status}`}
              style={{
                all: "unset",
                cursor: "pointer",
                marginLeft: i ? -8 : 0,
                position: "relative",
                zIndex: on ? 10 : PEOPLE.length - i,
                transform: on ? "translateY(-3px)" : "none",
                transition: "transform 0.15s",
              }}
            >
              <span
                style={{
                  display: "grid",
                  placeItems: "center",
                  width: 38,
                  height: 38,
                  borderRadius: 999,
                  background: `hsl(${x.hue} 52% 52%)`,
                  color: "#fff",
                  fontSize: 12,
                  fontWeight: 700,
                  boxShadow: `0 0 0 2px ${t.bg}, 0 0 0 4px ${ring(x.status)}`,
                  opacity: x.status === "offline" ? 0.55 : 1,
                  boxSizing: "border-box",
                }}
              >
                {initials(x.name)}
              </span>
            </button>
          );
        })}
        <span
          style={{
            marginLeft: -2,
            alignSelf: "center",
            fontSize: 10.5,
            fontFamily: MONO,
            color: t.muted,
            paddingLeft: 12,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          +12
        </span>
      </div>

      <div
        key={sel}
        style={{ marginTop: 15, background: t.panel, border: `1px solid ${t.line}`, borderRadius: 10, padding: "9px 11px", display: "flex", alignItems: "center", gap: 9, animation: "tpin 0.2s ease" }}
      >
        <span style={{ width: 8, height: 8, borderRadius: 999, background: p.status === "offline" ? t.muted : ring(p.status), flexShrink: 0 }} />
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 12, fontWeight: 580 }}>{p.name}</div>
          <div style={{ fontSize: 10.5, color: t.muted, marginTop: 1 }}>{p.note}</div>
        </div>
        <button
          aria-label={`Message ${p.name}`}
          style={{ marginLeft: "auto", border: `1px solid ${t.line}`, background: t.bg, color: t.ink2, borderRadius: 7, padding: "4px 10px", fontSize: 10.5, fontFamily: "inherit", cursor: "pointer" }}
        >
          Message
        </button>
      </div>

      <div style={{ display: "flex", gap: 14, marginTop: 12, fontSize: 10.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
        {([
          [t.ok, `${counts.online} online`],
          [t.warn, `${counts.away} away`],
          [t.muted, `${counts.offline} offline`],
        ] as const).map(([c, label]) => (
          <span key={label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <span style={{ width: 6, height: 6, borderRadius: 999, background: c }} />
            {label}
          </span>
        ))}
      </div>
      <style>{`@keyframes tpin{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}
