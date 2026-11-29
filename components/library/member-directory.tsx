"use client";

// Member Directory — single file, no dependencies besides React 18+.
// Copy this file into your app as components/member-directory.tsx and render <MemberDirectory />.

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

type Status = "online" | "away" | "offline";
type Member = { name: string; role: string; hue: number; status: Status };

const MEMBERS: Member[] = [
  { name: "Grace Okonkwo", role: "Owner", hue: 340, status: "online" },
  { name: "Liam Fischer", role: "Admin", hue: 212, status: "online" },
  { name: "Yuki Tanaka", role: "Designer", hue: 150, status: "away" },
  { name: "Carlos Mendes", role: "Engineer", hue: 28, status: "online" },
  { name: "Sofia Lindqvist", role: "Engineer", hue: 14, status: "offline" },
  { name: "Raj Malhotra", role: "Support", hue: 190, status: "offline" },
];

const initials = (n: string) => n.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

export default function MemberDirectory({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [q, setQ] = useState("");

  const dot = (s: Status) => (s === "online" ? t.ok : s === "away" ? t.warn : t.muted);
  const list = MEMBERS.filter((m) => `${m.name} ${m.role}`.toLowerCase().includes(q.trim().toLowerCase()));
  const online = MEMBERS.filter((m) => m.status === "online").length;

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
      <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
        <div style={{ fontSize: 12.5, fontWeight: 600 }}>Members</div>
        <span style={{ fontSize: 9, fontFamily: MONO, background: t.panel, border: `1px solid ${t.line}`, color: t.ink2, borderRadius: 5, padding: "1px 6px", fontVariantNumeric: "tabular-nums" }}>{MEMBERS.length}</span>
        <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 5, fontSize: 9.5, fontFamily: MONO, color: t.muted }}>
          <span style={{ width: 6, height: 6, borderRadius: 999, background: t.ok }} />
          {online} online
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 7, height: 32, marginTop: 11, padding: "0 10px", background: t.panel, border: `1px solid ${t.line}`, borderRadius: 8 }}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={t.muted} strokeWidth="2.2" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Search members"
          placeholder="Search by name or role"
          style={{ flex: 1, minWidth: 0, border: 0, outline: "none", background: "transparent", color: t.ink, fontSize: 11.5, fontFamily: "inherit" }}
        />
      </div>

      <div style={{ marginTop: 8, minHeight: 6 * 44 }}>
        {list.length === 0 && (
          <div style={{ padding: "30px 0", textAlign: "center", fontSize: 11, color: t.muted }}>
            No one matches “{q}”.
          </div>
        )}
        {list.map((m) => (
          <div key={m.name} style={{ display: "flex", alignItems: "center", gap: 10, height: 44, borderBottom: `1px solid ${t.line}` }}>
            <div style={{ position: "relative", flexShrink: 0 }}>
              <div style={{ width: 28, height: 28, borderRadius: 999, background: `hsl(${m.hue} 48% 52%)`, color: "#fff", display: "grid", placeItems: "center", fontSize: 10, fontWeight: 700, opacity: m.status === "offline" ? 0.6 : 1 }}>
                {initials(m.name)}
              </div>
              <span title={m.status} style={{ position: "absolute", right: -2, bottom: -2, width: 9, height: 9, borderRadius: 999, background: dot(m.status), border: `2px solid ${t.bg}`, boxSizing: "content-box" }} />
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: 11.5, fontWeight: 550, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{m.name}</div>
              <div style={{ fontSize: 10.5, color: t.muted }}>{m.status[0].toUpperCase() + m.status.slice(1)}</div>
            </div>
            <span
              style={{
                fontSize: 9,
                fontFamily: MONO,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: m.role === "Owner" ? t.accent : t.ink2,
                border: `1px solid ${m.role === "Owner" ? `${t.accent}44` : t.line}`,
                background: m.role === "Owner" ? `${t.accent}10` : "transparent",
                borderRadius: 4,
                padding: "2px 6px",
              }}
            >
              {m.role}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
