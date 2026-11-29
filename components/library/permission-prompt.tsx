"use client";

// Permission Prompt — single file, no dependencies besides React 18+.
// Copy this file into your app as components/permission-prompt.tsx and render <PermissionPrompt />.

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

type Perm = "notifications" | "camera" | "location";
type Decision = "pending" | "allowed" | "denied";

const PERMS: Record<Perm, { title: string; body: string; path: string }> = {
  notifications: { title: "show notifications", body: "Get alerts for mentions, deploys and billing.", path: "M6 17V11a6 6 0 1112 0v6l1.5 2h-15zM10 21h4" },
  camera: { title: "use your camera", body: "Record a quick video message for your team.", path: "M3 7h12v10H3zM15 11l6-3v8l-6-3z" },
  location: { title: "know your location", body: "Pick the closest data region automatically.", path: "M12 21s7-6.2 7-11.5a7 7 0 10-14 0C5 14.8 12 21 12 21zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z" },
};

export default function PermissionPrompt({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [perm, setPerm] = useState<Perm>("notifications");
  const [decision, setDecision] = useState<Decision>("pending");
  const [remember, setRemember] = useState(true);
  const p = PERMS[perm];

  const pick = (x: Perm) => {
    setPerm(x);
    setDecision("pending");
  };

  return (
    <div style={{ width: 340, fontFamily: SANS, boxSizing: "border-box" }}>
      <div
        style={{
          background: t.bg,
          border: `1px solid ${t.line}`,
          borderRadius: 14,
          padding: 16,
          color: t.ink,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 10.5, color: t.muted, fontFamily: MONO }}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={t.muted} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 11V8a6 6 0 1112 0v3M5 11h14v9H5z" />
          </svg>
          app.acme.co
        </div>

        <div style={{ display: "flex", gap: 11, marginTop: 11, alignItems: "flex-start" }}>
          <span style={{ width: 34, height: 34, borderRadius: 10, background: `${t.accent}14`, display: "grid", placeItems: "center", flexShrink: 0 }}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d={p.path} />
            </svg>
          </span>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>Acme wants to {p.title}</div>
            <div style={{ fontSize: 11, color: t.ink2, marginTop: 3, lineHeight: 1.5 }}>{p.body}</div>
          </div>
        </div>

        {decision === "pending" ? (
          <>
            <button
              role="switch"
              aria-checked={remember}
              aria-label="Remember my choice"
              onClick={() => setRemember((r) => !r)}
              style={{ all: "unset", display: "flex", alignItems: "center", gap: 8, marginTop: 13, cursor: "pointer", fontSize: 10.5, color: t.ink2 }}
            >
              <span style={{ width: 24, height: 14, borderRadius: 999, background: remember ? t.accent : t.line, position: "relative", transition: "background 0.15s" }}>
                <span style={{ position: "absolute", top: 2, left: remember ? 12 : 2, width: 10, height: 10, borderRadius: 999, background: "#fff", transition: "left 0.15s" }} />
              </span>
              Remember my choice for this site
            </button>
            <div style={{ display: "flex", gap: 8, marginTop: 13 }}>
              <button
                onClick={() => setDecision("allowed")}
                aria-label="Allow"
                style={{ flex: 1, height: 32, borderRadius: 8, border: 0, background: t.ink, color: t.bg, fontSize: 11.5, fontWeight: 550, fontFamily: "inherit", cursor: "pointer" }}
              >
                Allow
              </button>
              <button
                onClick={() => setDecision("denied")}
                aria-label="Don't allow"
                style={{ flex: 1, height: 32, borderRadius: 8, border: `1px solid ${t.line}`, background: "transparent", color: t.ink2, fontSize: 11.5, fontFamily: "inherit", cursor: "pointer" }}
              >
                Don’t allow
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
              background: decision === "allowed" ? `${t.ok}12` : `${t.bad}10`,
              border: `1px solid ${decision === "allowed" ? t.ok : t.bad}38`,
              borderRadius: 9,
              padding: "8px 10px",
              fontSize: 11,
              color: decision === "allowed" ? t.ok : t.bad,
              fontWeight: 560,
            }}
          >
            <Ico d={decision === "allowed" ? CHECK : XMARK} />
            {decision === "allowed" ? "Allowed" : "Blocked"}
            {remember ? <span style={{ color: t.muted, fontWeight: 400 }}>Saved for app.acme.co</span> : null}
            <button
              onClick={() => setDecision("pending")}
              aria-label="Undo choice"
              style={{ marginLeft: "auto", border: 0, background: "transparent", color: t.muted, fontSize: 10.5, fontFamily: MONO, cursor: "pointer" }}
            >
              undo
            </button>
          </div>
        )}
      </div>

      <div style={{ display: "flex", gap: 4, marginTop: 9 }}>
        {(Object.keys(PERMS) as Perm[]).map((x) => (
          <button
            key={x}
            onClick={() => pick(x)}
            aria-label={`Ask for ${x}`}
            style={{
              border: `1px solid ${perm === x ? t.ink : t.line}`,
              background: perm === x ? t.ink : "transparent",
              color: perm === x ? t.bg : t.muted,
              borderRadius: 5,
              padding: "2px 7px",
              fontSize: 9.5,
              fontFamily: MONO,
              cursor: "pointer",
            }}
          >
            {x}
          </button>
        ))}
      </div>
    </div>
  );
}
