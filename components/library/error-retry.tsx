"use client";

// Error Retry — single file, no dependencies besides React 18+.
// Copy this file into your app as components/error-retry.tsx and render <ErrorRetry />.

import { useEffect, useState } from "react";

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
const MAX = 5;

export default function ErrorRetry({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [attempt, setAttempt] = useState(2);
  const [busy, setBusy] = useState(false);
  const [recovered, setRecovered] = useState(false);

  useEffect(() => {
    if (!busy) return;
    const id = setTimeout(() => {
      setBusy(false);
      setAttempt((a) => a + 1);
      if (attempt + 1 >= 4) setRecovered(true);
    }, 1100);
    return () => clearTimeout(id);
  }, [busy, attempt]);

  const reset = () => {
    setAttempt(2);
    setRecovered(false);
  };

  const c = recovered ? t.ok : t.bad;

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
        textAlign: "center",
      }}
    >
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 14,
          background: `${c}1a`,
          border: `1px solid ${c}33`,
          margin: "6px auto 0",
          display: "grid",
          placeItems: "center",
        }}
      >
        {recovered ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        ) : (
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke={c}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={busy ? { animation: "erspin 0.9s linear infinite" } : undefined}
          >
            {busy ? <path d="M21 12a9 9 0 11-3-6.7M21 4v5h-5" /> : <path d="M12 4l9 16H3zM12 10v4M12 17v.5" />}
          </svg>
        )}
      </div>

      <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-0.01em", marginTop: 12 }}>
        {recovered ? "Back online" : busy ? "Retrying…" : "Couldn’t load your dashboard"}
      </div>
      <div style={{ fontSize: 11.5, color: t.ink2, marginTop: 4, lineHeight: 1.5 }}>
        {recovered
          ? "Everything loaded on the latest attempt."
          : "The analytics service timed out. Your data is safe — we just couldn’t reach it."}
      </div>

      {!recovered && (
        <div
          style={{
            margin: "12px auto 0",
            display: "inline-flex",
            gap: 6,
            alignItems: "center",
            background: t.panel,
            border: `1px solid ${t.line}`,
            borderRadius: 6,
            padding: "3px 8px",
            fontFamily: MONO,
            fontSize: 10,
            color: t.muted,
          }}
        >
          ERR_TIMEOUT · 504
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "center", gap: 5, marginTop: 14 }}>
        {Array.from({ length: MAX }).map((_, i) => (
          <span
            key={i}
            style={{
              width: 18,
              height: 3,
              borderRadius: 999,
              background: i < attempt ? c : t.line,
              transition: "background 0.2s",
            }}
          />
        ))}
      </div>
      <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted, marginTop: 6, fontVariantNumeric: "tabular-nums" }}>
        attempt {Math.min(attempt, MAX)} of {MAX}
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
        <button
          onClick={recovered ? reset : () => setBusy(true)}
          disabled={busy || (!recovered && attempt >= MAX)}
          aria-label={recovered ? "Reset demo" : "Retry"}
          style={{
            flex: 1,
            height: 34,
            borderRadius: 8,
            border: 0,
            background: t.ink,
            color: t.bg,
            fontSize: 11.5,
            fontWeight: 550,
            fontFamily: "inherit",
            cursor: busy ? "default" : "pointer",
            opacity: busy ? 0.55 : 1,
          }}
        >
          {recovered ? "Reset demo" : busy ? "Retrying…" : "Try again"}
        </button>
        <button
          aria-label="Contact support"
          style={{
            height: 34,
            borderRadius: 8,
            border: `1px solid ${t.line}`,
            background: "transparent",
            color: t.ink2,
            padding: "0 12px",
            fontSize: 11.5,
            fontFamily: "inherit",
            cursor: "pointer",
          }}
        >
          Support
        </button>
      </div>

      <style>{`@keyframes erspin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
