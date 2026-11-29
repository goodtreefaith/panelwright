"use client";

// Invite Team — single file, no dependencies besides React 18+.
// Copy this file into your app as components/invite-team.tsx and render <InviteTeam />.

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

type Role = "Admin" | "Editor" | "Viewer";
type Invite = { email: string; role: Role; sent: string };
const ROLES: Role[] = ["Admin", "Editor", "Viewer"];

export default function InviteTeam({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("Editor");
  const [pending, setPending] = useState<Invite[]>([
    { email: "tomas@acme.co", role: "Editor", sent: "2h ago" },
    { email: "leo@acme.co", role: "Viewer", sent: "1d ago" },
  ]);
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  const seats = 8 + pending.length;

  const send = () => {
    if (!valid) return;
    setPending((p) => [{ email, role, sent: "just now" }, ...p]);
    setEmail("");
  };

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
        <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>Invite teammates</div>
        <span style={{ marginLeft: "auto", fontSize: 10, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{seats} / 15 seats</span>
      </div>

      <div style={{ display: "flex", gap: 6, marginTop: 12 }}>
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          aria-label="Teammate email"
          placeholder="name@company.com"
          style={{ flex: 1, minWidth: 0, height: 34, borderRadius: 8, border: `1px solid ${email && !valid ? t.bad : t.line}`, background: t.panel, color: t.ink, padding: "0 10px", fontSize: 11.5, fontFamily: "inherit", outline: "none" }}
        />
        <button
          onClick={send}
          disabled={!valid}
          aria-label="Send invite"
          style={{ height: 34, padding: "0 13px", borderRadius: 8, border: 0, background: t.ink, color: t.bg, fontSize: 11.5, fontWeight: 550, fontFamily: "inherit", cursor: valid ? "pointer" : "not-allowed", opacity: valid ? 1 : 0.4 }}
        >
          Send
        </button>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 9 }}>
        <span style={{ fontSize: 11, color: t.muted, marginRight: 3 }}>Role</span>
        {ROLES.map((r) => (
          <button
            key={r}
            onClick={() => setRole(r)}
            aria-label={`Role ${r}`}
            aria-pressed={role === r}
            style={{ border: `1px solid ${role === r ? t.ink : t.line}`, background: role === r ? t.ink : "transparent", color: role === r ? t.bg : t.ink2, borderRadius: 6, padding: "3px 9px", fontSize: 10.5, fontFamily: "inherit", cursor: "pointer" }}
          >
            {r}
          </button>
        ))}
      </div>

      <div style={{ marginTop: 15, display: "flex", alignItems: "center" }}>
        <span style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Pending ({pending.length})</span>
      </div>
      <div style={{ marginTop: 6, display: "grid" }}>
        {pending.map((p, i) => (
          <div key={p.email} style={{ display: "flex", alignItems: "center", gap: 9, padding: "8px 0", borderTop: i ? `1px solid ${t.line}` : `1px solid ${t.line}`, animation: i === 0 ? "itin 0.22s ease" : "none" }}>
            <span style={{ width: 26, height: 26, borderRadius: 999, background: t.panel, border: `1px dashed ${t.muted}`, color: t.muted, display: "grid", placeItems: "center", fontSize: 10, fontWeight: 700 }}>{p.email[0].toUpperCase()}</span>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: 11.5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.email}</div>
              <div style={{ fontSize: 10.5, color: t.muted }}>{p.role}, sent {p.sent}</div>
            </div>
            <button aria-label={`Resend invite to ${p.email}`} style={{ border: 0, background: "transparent", color: t.accent, fontSize: 10.5, fontFamily: "inherit", cursor: "pointer" }}>Resend</button>
            <button
              onClick={() => setPending((x) => x.filter((y) => y.email !== p.email))}
              aria-label={`Revoke invite for ${p.email}`}
              style={{ border: 0, background: "transparent", color: t.muted, cursor: "pointer", padding: 4, borderRadius: 6, display: "grid", placeItems: "center" }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
        ))}
        {pending.length === 0 && <div style={{ fontSize: 11, color: t.muted, padding: "10px 0", borderTop: `1px solid ${t.line}` }}>No pending invites.</div>}
      </div>
      <style>{`@keyframes itin{from{opacity:0;transform:translateY(-5px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}
