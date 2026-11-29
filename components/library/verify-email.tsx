"use client";

// Verify Email — single file, no dependencies besides React 18+.
// Copy this file into your app as components/verify-email.tsx and render <VerifyEmail />.

import { useEffect, useRef, useState } from "react";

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
const CODE = "482915";

export default function VerifyEmail({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [digits, setDigits] = useState<string[]>(["4", "8", "2", "", "", ""]);
  const [wait, setWait] = useState(24);
  const [resent, setResent] = useState(false);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (wait <= 0) return;
    const id = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(id);
  }, [wait]);

  const full = digits.join("");
  const complete = full.length === 6;
  const verified = complete && full === CODE;
  const wrong = complete && !verified;

  const setAt = (i: number, v: string) => {
    const d = v.replace(/\D/g, "").slice(-1);
    setDigits((p) => p.map((x, idx) => (idx === i ? d : x)));
    if (d && i < 5) refs.current[i + 1]?.focus();
  };

  const resend = () => {
    setWait(30);
    setResent(true);
    setDigits(["", "", "", "", "", ""]);
    refs.current[0]?.focus();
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
      }}
    >
      <div style={{ width: 42, height: 42, borderRadius: 13, background: `${verified ? t.ok : t.accent}14`, display: "grid", placeItems: "center", margin: "4px auto 0" }}>
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke={verified ? t.ok : t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {verified ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <path d="M4 6h16v12H4zM4 7l8 6 8-6" />}
        </svg>
      </div>
      <div style={{ fontSize: 15, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 11 }}>{verified ? "Email verified" : "Check your email"}</div>
      <div style={{ fontSize: 11.5, color: t.ink2, marginTop: 4, lineHeight: 1.5 }}>
        {verified ? "You’re all set. Redirecting to your workspace…" : "We sent a 6-digit code to"}
        {!verified && <div style={{ fontFamily: MONO, color: t.ink, marginTop: 2 }}>mara@acme.co</div>}
      </div>

      <div style={{ display: "flex", gap: 6, justifyContent: "center", marginTop: 15 }}>
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            value={d}
            inputMode="numeric"
            maxLength={1}
            aria-label={`Digit ${i + 1}`}
            onChange={(e) => setAt(i, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !digits[i] && i > 0) refs.current[i - 1]?.focus();
            }}
            style={{
              width: 38,
              height: 46,
              boxSizing: "border-box",
              textAlign: "center",
              borderRadius: 9,
              border: `1px solid ${verified ? t.ok : wrong ? t.bad : d ? t.ink : t.line}`,
              boxShadow: wrong ? `0 0 0 3px ${t.bad}18` : "none",
              background: t.panel,
              color: t.ink,
              fontSize: 19,
              fontWeight: 600,
              fontFamily: MONO,
              fontVariantNumeric: "tabular-nums",
              outline: "none",
              transition: "border-color 0.15s",
            }}
          />
        ))}
      </div>
      <div style={{ height: 15, marginTop: 8, fontSize: 10.5, color: wrong ? t.bad : t.muted, fontFamily: MONO }}>
        {wrong ? "That code doesn’t match. Try again." : verified ? "" : `Hint: demo code is ${CODE}`}
      </div>

      <div style={{ marginTop: 10, fontSize: 11, color: t.muted }}>
        Didn’t get it?{" "}
        {wait > 0 ? (
          <span style={{ fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>Resend in 0:{String(wait).padStart(2, "0")}</span>
        ) : (
          <button onClick={resend} aria-label="Resend code" style={{ border: 0, background: "transparent", padding: 0, color: t.accent, fontWeight: 600, fontSize: 11, fontFamily: "inherit", cursor: "pointer" }}>
            Resend code
          </button>
        )}
      </div>
      {resent && wait > 0 && <div style={{ fontSize: 10.5, color: t.ok, marginTop: 4 }}>✓ New code sent</div>}
      <button
        aria-label="Change email"
        style={{ marginTop: 8, border: 0, background: "transparent", color: t.muted, fontSize: 10.5, fontFamily: "inherit", cursor: "pointer", textDecoration: "underline" }}
      >
        Use a different email
      </button>
    </div>
  );
}
