"use client";

// Sync Conflict — single file, no dependencies besides React 18+.
// Copy this file into your app as components/sync-conflict.tsx and render <SyncConflict />.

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

type Side = "local" | "remote";
type Version = { key: Side; label: string; who: string; when: string; lines: { text: string; changed: boolean }[] };

const VERSIONS: Version[] = [
  {
    key: "local",
    label: "Your version",
    who: "You · this device",
    when: "10:42 AM",
    lines: [
      { text: "Launch date: Dec 4", changed: true },
      { text: "Owner: Mara Reyes", changed: false },
      { text: "Budget: $12,000", changed: true },
    ],
  },
  {
    key: "remote",
    label: "Server version",
    who: "Ken Okafor · web",
    when: "10:40 AM",
    lines: [
      { text: "Launch date: Dec 11", changed: true },
      { text: "Owner: Mara Reyes", changed: false },
      { text: "Budget: $15,500", changed: true },
    ],
  },
];

export default function SyncConflict({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [picked, setPicked] = useState<Side | null>(null);
  const [resolved, setResolved] = useState(false);

  if (resolved && picked) {
    return (
      <div
        style={{
          width: 350,
          background: t.bg,
          border: `1px solid ${t.line}`,
          borderRadius: 14,
          padding: 22,
          textAlign: "center",
          color: t.ink,
          fontFamily: SANS,
          boxSizing: "border-box",
        }}
      >
        <div style={{ width: 34, height: 34, borderRadius: 999, background: `${t.ok}1a`, color: t.ok, display: "grid", placeItems: "center", margin: "0 auto", fontWeight: 700 }}>✓</div>
        <div style={{ fontSize: 13.5, fontWeight: 600, marginTop: 10 }}>Conflict resolved</div>
        <div style={{ fontSize: 11, color: t.ink2, marginTop: 3 }}>Kept the {picked === "local" ? "your" : "server"} version of “Launch plan”.</div>
        <button
          onClick={() => {
            setResolved(false);
            setPicked(null);
          }}
          aria-label="Reset demo"
          style={{ marginTop: 10, border: 0, background: "transparent", color: t.accent, fontSize: 10.5, fontFamily: MONO, cursor: "pointer" }}
        >
          replay
        </button>
      </div>
    );
  }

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
      <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
        <span style={{ width: 22, height: 22, borderRadius: 6, background: `${t.warn}1c`, color: t.warn, display: "grid", placeItems: "center", fontSize: 12, fontWeight: 700 }}>!</span>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>Sync conflict</div>
          <div style={{ fontSize: 10.5, color: t.muted }}>“Launch plan” changed in two places</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 13 }}>
        {VERSIONS.map((v) => {
          const on = picked === v.key;
          return (
            <button
              key={v.key}
              onClick={() => setPicked(v.key)}
              aria-label={`Choose ${v.label}`}
              aria-pressed={on}
              style={{
                all: "unset",
                boxSizing: "border-box",
                cursor: "pointer",
                background: on ? `${t.accent}0e` : t.panel,
                border: `1px solid ${on ? t.accent : t.line}`,
                borderRadius: 10,
                padding: 10,
                transition: "all 0.15s",
              }}
            >
              <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: on ? t.accent : t.muted }}>{v.label}</div>
              <div style={{ fontSize: 10.5, color: t.ink2, marginTop: 4 }}>{v.who}</div>
              <div style={{ fontSize: 10, color: t.muted, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{v.when}</div>
              <div style={{ marginTop: 8, display: "grid", gap: 3 }}>
                {v.lines.map((l) => (
                  <div
                    key={l.text}
                    style={{
                      fontSize: 10.5,
                      fontFamily: MONO,
                      padding: "2px 5px",
                      borderRadius: 4,
                      background: l.changed ? (v.key === "local" ? `${t.ok}18` : `${t.warn}1c`) : "transparent",
                      color: l.changed ? t.ink : t.muted,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {l.text}
                  </div>
                ))}
              </div>
            </button>
          );
        })}
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 13, alignItems: "center" }}>
        <button
          onClick={() => setResolved(true)}
          disabled={!picked}
          aria-label="Apply choice"
          style={{
            flex: 1,
            height: 32,
            borderRadius: 8,
            border: 0,
            background: t.ink,
            color: t.bg,
            fontSize: 11.5,
            fontWeight: 550,
            fontFamily: "inherit",
            cursor: picked ? "pointer" : "not-allowed",
            opacity: picked ? 1 : 0.4,
          }}
        >
          {picked ? `Keep ${picked === "local" ? "mine" : "server’s"}` : "Choose a version"}
        </button>
        <button
          aria-label="Merge manually"
          style={{ height: 32, padding: "0 12px", borderRadius: 8, border: `1px solid ${t.line}`, background: "transparent", color: t.ink2, fontSize: 11, fontFamily: "inherit", cursor: "pointer" }}
        >
          Merge
        </button>
      </div>
    </div>
  );
}
