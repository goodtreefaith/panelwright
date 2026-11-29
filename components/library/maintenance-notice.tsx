"use client";

// Maintenance Notice — single file, no dependencies besides React 18+.
// Copy this file into your app as components/maintenance-notice.tsx and render <MaintenanceNotice />.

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
const START = 2 * 3600 + 14 * 60 + 38;

const pad = (n: number) => String(n).padStart(2, "0");

export default function MaintenanceNotice({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [left, setLeft] = useState(START);
  const [remind, setRemind] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setLeft((l) => (l > 0 ? l - 1 : START)), 1000);
    return () => clearInterval(id);
  }, []);

  const h = Math.floor(left / 3600);
  const m = Math.floor((left % 3600) / 60);
  const s = left % 60;
  const progress = ((START - left) / (START || 1)) * 100;

  return (
    <div
      style={{
        width: 350,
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
        <span style={{ width: 34, height: 34, borderRadius: 10, background: `${t.warn}18`, display: "grid", placeItems: "center", flexShrink: 0 }}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={t.warn} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14.5 6.5a4 4 0 00-5 5L4 17l3 3 5.5-5.5a4 4 0 005-5l-2.5 2.5-2-2z" />
          </svg>
        </span>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>Scheduled maintenance</div>
          <div style={{ fontSize: 10.5, color: t.muted }}>Database upgrade · expect read-only mode</div>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "center", gap: 6, marginTop: 15 }}>
        {[
          [pad(h), "hrs"],
          [pad(m), "min"],
          [pad(s), "sec"],
        ].map(([v, l], i) => (
          <div key={l} style={{ display: "flex", alignItems: "flex-start", gap: 6 }}>
            <div style={{ textAlign: "center", background: t.panel, border: `1px solid ${t.line}`, borderRadius: 10, padding: "8px 0 6px", width: 62 }}>
              <div style={{ fontSize: 24, fontWeight: 600, fontFamily: MONO, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.02em" }}>{v}</div>
              <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>{l}</div>
            </div>
            {i < 2 && <span style={{ fontFamily: MONO, fontSize: 20, color: t.muted, marginTop: 9 }}>:</span>}
          </div>
        ))}
      </div>

      <div style={{ height: 3, borderRadius: 999, background: t.line, marginTop: 14, overflow: "hidden" }}>
        <div style={{ width: `${progress}%`, height: "100%", background: t.warn, transition: "width 1s linear" }} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 13 }}>
        {[
          ["Starts", "Sun 02:00 UTC"],
          ["Ends", "Sun 03:30 UTC"],
          ["Duration", "~90 min"],
          ["Impact", "Read-only"],
        ].map(([l, v]) => (
          <div key={l}>
            <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>{l}</div>
            <div style={{ fontSize: 11.5, fontWeight: 570, marginTop: 2, fontVariantNumeric: "tabular-nums" }}>{v}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
        <button
          onClick={() => setRemind((r) => !r)}
          aria-label="Remind me before maintenance"
          style={{
            flex: 1,
            height: 32,
            borderRadius: 8,
            border: remind ? `1px solid ${t.ok}55` : 0,
            background: remind ? `${t.ok}12` : t.ink,
            color: remind ? t.ok : t.bg,
            fontSize: 11.5,
            fontWeight: 550,
            fontFamily: "inherit",
            cursor: "pointer",
            transition: "all 0.15s",
          }}
        >
          {remind ? "✓ Reminder set for 30 min before" : "Remind me"}
        </button>
        <button
          aria-label="Read details"
          style={{ height: 32, padding: "0 12px", borderRadius: 8, border: `1px solid ${t.line}`, background: "transparent", color: t.ink2, fontSize: 11.5, fontFamily: "inherit", cursor: "pointer" }}
        >
          Details
        </button>
      </div>
    </div>
  );
}
