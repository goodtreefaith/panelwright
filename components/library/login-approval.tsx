"use client";

// Login Approval — single file, no dependencies besides React 18+.
// Copy this file into your app as components/login-approval.tsx and render <LoginApproval />.

import { useEffect, useState } from "react";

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

type Decision = "pending" | "approved" | "denied";

const DETAILS: { k: string; v: string }[] = [
  { k: "Device", v: "MacBook Air 13″" },
  { k: "Browser", v: "Chrome 131 · macOS 15" },
  { k: "Location", v: "Austin, Texas, US" },
  { k: "IP address", v: "73.162.41.208" },
];

export default function LoginApproval({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [decision, setDecision] = useState<Decision>("pending");
  const [secs, setSecs] = useState(119);

  useEffect(() => {
    if (decision !== "pending") return;
    const id = setInterval(() => setSecs((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [decision]);

  const expired = decision === "pending" && secs === 0;
  const mm = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;

  const reset = () => {
    setSecs(119);
    setDecision("pending");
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
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            display: "grid",
            placeItems: "center",
            background: decision === "approved" ? `${t.ok}1c` : decision === "denied" || expired ? `${t.bad}1c` : `${t.warn}1c`,
            color: decision === "approved" ? t.ok : decision === "denied" || expired ? t.bad : t.warn,
          }}
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6l8-3z" />
            {decision === "approved" && <path d="M8.5 12l2.5 2.5 4.5-5" />}
            {(decision === "denied" || expired) && <path d="M9.5 9.5l5 5m0-5l-5 5" />}
          </svg>
        </div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>
            {decision === "approved" ? "Sign-in approved" : decision === "denied" ? "Sign-in blocked" : expired ? "Request expired" : "Approve this sign-in?"}
          </div>
          <div style={{ fontSize: 10.5, color: t.muted, marginTop: 1 }}>
            {decision === "pending" && !expired ? "Someone is trying to sign in as maya@acme.co" : "maya@acme.co"}
          </div>
        </div>
        {decision === "pending" && !expired && (
          <span style={{ marginLeft: "auto", fontSize: 10.5, fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: secs < 30 ? t.bad : t.muted }}>{mm}</span>
        )}
      </div>

      <div style={{ marginTop: 13, border: `1px solid ${t.line}`, borderRadius: 10, background: t.panel, overflow: "hidden" }}>
        {DETAILS.map((d, i) => (
          <div key={d.k} style={{ display: "flex", justifyContent: "space-between", padding: "7px 11px", borderTop: i ? `1px solid ${t.line}` : 0 }}>
            <span style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>{d.k}</span>
            <span style={{ fontSize: 11, color: t.ink, fontFamily: d.k === "IP address" ? MONO : "inherit", fontVariantNumeric: "tabular-nums" }}>{d.v}</span>
          </div>
        ))}
      </div>

      {decision === "pending" && !expired ? (
        <>
          <div style={{ display: "flex", gap: 7, marginTop: 13 }}>
            <button
              onClick={() => setDecision("denied")}
              aria-label="Deny sign-in"
              style={{ flex: 1, height: 33, borderRadius: 8, border: `1px solid ${t.bad}55`, background: `${t.bad}10`, color: t.bad, fontSize: 11.5, fontWeight: 550, fontFamily: "inherit", cursor: "pointer" }}
            >
              It&apos;s not me
            </button>
            <button
              onClick={() => setDecision("approved")}
              aria-label="Approve sign-in"
              style={{ flex: 1, height: 33, borderRadius: 8, border: 0, background: t.ink, color: t.bg, fontSize: 11.5, fontWeight: 550, fontFamily: "inherit", cursor: "pointer" }}
            >
              Approve
            </button>
          </div>
          <div style={{ marginTop: 9, fontSize: 9.5, color: t.muted, textAlign: "center" }}>
            Only approve if you just tried to sign in.
          </div>
        </>
      ) : (
        <div style={{ marginTop: 13, display: "flex", alignItems: "center", gap: 8, fontSize: 11, color: decision === "approved" ? t.ok : t.bad }}>
          <span>
            {decision === "approved" ? "The new device is now signed in." : decision === "denied" ? "We blocked it and flagged your account." : "No response in 2 minutes. Sign-in was cancelled."}
          </span>
          <button onClick={reset} style={{ marginLeft: "auto", border: 0, background: "transparent", color: t.muted, fontFamily: MONO, fontSize: 10, cursor: "pointer", flexShrink: 0 }}>
            reset
          </button>
        </div>
      )}
    </div>
  );
}
