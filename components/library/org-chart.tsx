"use client";

// Org Chart — single file, no dependencies besides React 18+.
// Copy this file into your app as components/org-chart.tsx and render <OrgChart />.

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

type Node = { id: string; name: string; role: string; hue: number; reports: number };
const CEO: Node = { id: "ceo", name: "Elena Cruz", role: "CEO", hue: 226, reports: 24 };
const L2: Node[] = [
  { id: "cto", name: "Ken Okafor", role: "CTO", hue: 152, reports: 12 },
  { id: "cdo", name: "Mara Reyes", role: "Head of Design", hue: 268, reports: 6 },
];
const L3: Node = { id: "eng", name: "Priya Nair", role: "Eng Manager", hue: 38, reports: 5 };

const initials = (n: string) => n.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

export default function OrgChart({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [sel, setSel] = useState<string>("cto");
  const all: Node[] = [CEO, ...L2, L3];
  const cur = all.find((n) => n.id === sel) ?? CEO;

  const card = (n: Node) => {
    const on = sel === n.id;
    const c = `hsl(${n.hue} 52% 52%)`;
    return (
      <button
        key={n.id}
        onClick={() => setSel(n.id)}
        aria-label={`${n.name}, ${n.role}`}
        aria-pressed={on}
        style={{
          all: "unset",
          boxSizing: "border-box",
          cursor: "pointer",
          width: 118,
          display: "flex",
          alignItems: "center",
          gap: 7,
          padding: "6px 8px",
          borderRadius: 11,
          background: t.bg,
          border: `1px solid ${on ? t.accent : t.line}`,
          boxShadow: on ? `0 0 0 3px ${t.accent}1f` : "none",
          transition: "all 0.15s",
          position: "relative",
          zIndex: 1,
        }}
      >
        <span style={{ width: 26, height: 26, borderRadius: 999, background: c, color: "#fff", display: "grid", placeItems: "center", fontSize: 9.5, fontWeight: 700, flexShrink: 0 }}>{initials(n.name)}</span>
        <span style={{ minWidth: 0 }}>
          <span style={{ display: "block", fontSize: 10.5, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{n.name.split(" ")[0]}</span>
          <span style={{ display: "block", fontSize: 9, color: t.muted, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{n.role}</span>
        </span>
      </button>
    );
  };

  const stroke = t.line;
  return (
    <div
      style={{
        width: 348,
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
        <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>Org chart</div>
        <span style={{ marginLeft: "auto", fontSize: 10, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>24 people</span>
      </div>

      <div style={{ position: "relative", marginTop: 14, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <svg width="316" height="150" viewBox="0 0 316 150" style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
          <path d="M158 38 V56 M158 56 H83 V74 M158 56 H233 V74 M83 116 V134" fill="none" stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
        {card(CEO)}
        <div style={{ display: "flex", gap: 32, marginTop: 36 }}>{L2.map(card)}</div>
        <div style={{ marginTop: 18, alignSelf: "flex-start", marginLeft: 24 }}>{card(L3)}</div>
      </div>

      <div style={{ marginTop: 14, padding: "9px 11px", background: t.panel, border: `1px solid ${t.line}`, borderRadius: 10, display: "flex", alignItems: "center", gap: 9 }}>
        <span style={{ width: 8, height: 8, borderRadius: 999, background: `hsl(${cur.hue} 52% 52%)` }} />
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 11.5, fontWeight: 600 }}>{cur.name}</div>
          <div style={{ fontSize: 10, color: t.muted }}>{cur.role}</div>
        </div>
        <span style={{ marginLeft: "auto", fontSize: 10.5, fontFamily: MONO, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>{cur.reports} in org</span>
      </div>
    </div>
  );
}
