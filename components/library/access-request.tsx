"use client";

// Access Request — single file, no dependencies besides React 18+.
// Copy this file into your app as components/access-request.tsx and render <AccessRequest />.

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

const Ico = ({ d, s = 12, w = 2 }: { d: string; s?: number; w?: number }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0, display: "block" }}>
    <path d={d} />
  </svg>
);
const CHECK = "M5 12.5l4.5 4.5L19 7.5";
const XMARK = "M6 6l12 12M18 6L6 18";

type Role = "Viewer" | "Commenter" | "Editor";
type State = "pending" | "approved" | "denied";

const ROLES: Role[] = ["Viewer", "Commenter", "Editor"];
const ROLE_HINT: Record<Role, string> = {
  Viewer: "Can open and read",
  Commenter: "Can read and leave comments",
  Editor: "Can edit and share",
};

export default function AccessRequest({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [role, setRole] = useState<Role>("Commenter");
  const [state, setState] = useState<State>("pending");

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
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 999,
            background: "hsl(196 46% 42%)",
            color: "#fff",
            display: "grid",
            placeItems: "center",
            fontSize: 12,
            fontWeight: 700,
            flexShrink: 0,
          }}
        >
          TW
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 12.5, fontWeight: 600 }}>Theo Whitfield</div>
          <div style={{ fontSize: 10, color: t.muted, fontFamily: MONO }}>theo@brightlane.co · 2m ago</div>
        </div>
      </div>

      <div style={{ fontSize: 11.5, color: t.ink2, marginTop: 11, lineHeight: 1.5 }}>
        is requesting access to
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 9, marginTop: 7, padding: "9px 10px", background: t.panel, border: `1px solid ${t.line}`, borderRadius: 10 }}>
        <span style={{ width: 26, height: 26, borderRadius: 7, background: `${t.accent}1c`, color: t.accent, display: "grid", placeItems: "center", flexShrink: 0 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5z" />
            <path d="M14 3v5h5" />
          </svg>
        </span>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 11.5, fontWeight: 550, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>Q1 2025 Launch Plan</div>
          <div style={{ fontSize: 9.5, color: t.muted, fontFamily: MONO }}>Marketing / Campaigns</div>
        </div>
      </div>

      {state === "pending" ? (
        <>
          <div style={{ marginTop: 13, fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Grant as</div>
          <div role="radiogroup" aria-label="Role to grant" style={{ display: "flex", gap: 4, marginTop: 6, padding: 3, background: t.panel, borderRadius: 9, border: `1px solid ${t.line}` }}>
            {ROLES.map((r) => (
              <button
                key={r}
                role="radio"
                aria-checked={role === r}
                aria-label={`Grant ${r}`}
                onClick={() => setRole(r)}
                style={{
                  flex: 1,
                  border: 0,
                  borderRadius: 6,
                  padding: "6px 0",
                  fontSize: 10.5,
                  fontWeight: 550,
                  fontFamily: "inherit",
                  cursor: "pointer",
                  background: role === r ? t.bg : "transparent",
                  color: role === r ? t.ink : t.muted,
                  boxShadow: role === r ? `0 0 0 1px ${t.line}` : "none",
                }}
              >
                {r}
              </button>
            ))}
          </div>
          <div style={{ marginTop: 6, fontSize: 10, color: t.muted }}>{ROLE_HINT[role]}</div>

          <div style={{ display: "flex", gap: 7, marginTop: 13 }}>
            <button
              onClick={() => setState("denied")}
              aria-label="Deny access request"
              style={{ height: 32, padding: "0 16px", borderRadius: 8, border: `1px solid ${t.line}`, background: "transparent", color: t.ink2, fontSize: 11.5, fontFamily: "inherit", cursor: "pointer" }}
            >
              Deny
            </button>
            <button
              onClick={() => setState("approved")}
              aria-label={`Approve as ${role}`}
              style={{ flex: 1, height: 32, borderRadius: 8, border: 0, background: t.ink, color: t.bg, fontSize: 11.5, fontWeight: 550, fontFamily: "inherit", cursor: "pointer" }}
            >
              Approve as {role}
            </button>
          </div>
        </>
      ) : (
        <div
          style={{
            marginTop: 13,
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "9px 11px",
            borderRadius: 9,
            background: `${state === "approved" ? t.ok : t.muted}14`,
            border: `1px solid ${state === "approved" ? `${t.ok}40` : t.line}`,
          }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11.5, fontWeight: 550, color: state === "approved" ? t.ok : t.ink2 }}>
            <Ico d={state === "approved" ? CHECK : XMARK} />
            {state === "approved" ? `Access granted as ${role}` : "Request denied"}
          </span>
          <button onClick={() => setState("pending")} style={{ marginLeft: "auto", border: 0, background: "transparent", color: t.muted, fontFamily: MONO, fontSize: 10, cursor: "pointer" }}>
            undo
          </button>
        </div>
      )}
    </div>
  );
}
