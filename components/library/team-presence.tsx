"use client";

// Team Presence — single file, no dependencies besides React 18+.
// Copy this file into your app as components/team-presence.tsx and render <TeamPresence />.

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

type Presence = "online" | "away" | "offline";
type Person = { name: string; hue: number; status: Presence; note: string };

const PEOPLE: Person[] = [
  { name: "Mara Reyes", hue: 226, status: "online", note: "Editing Brand refresh" },
  { name: "Ken Okafor", hue: 152, status: "online", note: "In a call · until 3:30" },
  { name: "Ada Lim", hue: 38, status: "away", note: "Away · back in 20m" },
  { name: "Tomás Cruz", hue: 352, status: "offline", note: "Last seen 2h ago" },
  { name: "Priya Nair", hue: 268, status: "online", note: "Reviewing PR #482" },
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
        <span style={{ marginLeft: "auto", fontSize: 11, fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: t.ok }}>
          ● {counts.online} online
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

      <div style={{ display: "flex", gap: 14, marginTop: 12, fontSize: 10, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
        <span><span style={{ color: t.ok }}>●</span> {counts.online} online</span>
        <span><span style={{ color: t.warn }}>●</span> {counts.away} away</span>
        <span><span style={{ color: t.muted }}>●</span> {counts.offline} offline</span>
      </div>
      <style>{`@keyframes tpin{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}
