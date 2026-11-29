"use client";

// Session Timeout — single file, no dependencies besides React 18+.
// Copy this file into your app as components/session-timeout.tsx and render <SessionTimeout />.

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
const START = 292; // 04:52
const FULL = 300;

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export default function SessionTimeout({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [left, setLeft] = useState(START);
  const [stayed, setStayed] = useState(false);

  useEffect(() => {
    if (left <= 0) return;
    const id = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => clearInterval(id);
  }, [left]);

  const out = left <= 0;
  const urgent = left <= 60;
  const c = out ? t.bad : urgent ? t.bad : t.warn;
  const r = 30;
  const circ = 2 * Math.PI * r;

  const stay = () => {
    setLeft(START);
    setStayed(true);
    setTimeout(() => setStayed(false), 1800);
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
        textAlign: "center",
        boxShadow: "0 18px 40px -26px rgba(0,0,0,.45)",
      }}
    >
      <div style={{ position: "relative", width: 76, height: 76, margin: "4px auto 0" }}>
        <svg width="76" height="76" viewBox="0 0 76 76" style={{ transform: "rotate(-90deg)" }}>
          <circle cx="38" cy="38" r={r} fill="none" stroke={t.line} strokeWidth="4" />
          <circle
            cx="38"
            cy="38"
            r={r}
            fill="none"
            stroke={c}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={circ * (1 - left / FULL)}
            style={{ transition: "stroke-dashoffset 1s linear, stroke 0.3s" }}
          />
        </svg>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
            fontFamily: MONO,
            fontSize: 16,
            fontWeight: 600,
            fontVariantNumeric: "tabular-nums",
            color: out ? t.bad : t.ink,
          }}
        >
          {fmt(left)}
        </div>
      </div>

      <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-0.01em", marginTop: 12 }}>
        {out ? "You’ve been signed out" : stayed ? "Session extended" : "Are you still there?"}
      </div>
      <div style={{ fontSize: 11.5, color: t.ink2, marginTop: 4, lineHeight: 1.5, padding: "0 8px" }}>
        {out ? (
          "For your security we ended your session after 5 minutes of inactivity."
        ) : (
          <>
            You’ll be signed out in{" "}
            <span style={{ fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: c, fontWeight: 600 }}>{fmt(left)}</span> due to inactivity. Unsaved changes in 2 tabs will be lost.
          </>
        )}
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 15 }}>
        <button
          onClick={out ? () => { setLeft(START); } : stay}
          aria-label={out ? "Sign in again" : "Stay signed in"}
          style={{ flex: 1.4, height: 34, borderRadius: 8, border: 0, background: t.ink, color: t.bg, fontSize: 11.5, fontWeight: 550, fontFamily: "inherit", cursor: "pointer" }}
        >
          {out ? "Sign in again" : "Stay signed in"}
        </button>
        {!out && (
          <button
            onClick={() => setLeft(0)}
            aria-label="Sign out now"
            style={{ flex: 1, height: 34, borderRadius: 8, border: `1px solid ${t.line}`, background: "transparent", color: t.ink2, fontSize: 11.5, fontFamily: "inherit", cursor: "pointer" }}
          >
            Sign out
          </button>
        )}
      </div>
    </div>
  );
}
