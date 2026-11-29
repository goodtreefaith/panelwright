"use client";

// Pill Toggles — single file, no dependencies besides React 18+.
// Copy this file into your app as components/pill-toggles.tsx and render <PillToggles />.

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

const SETTINGS = [
  { key: "analytics", label: "Usage analytics", hint: "Share anonymous events" },
  { key: "emails", label: "Weekly digest", hint: "Every Monday, 8am" },
  { key: "beta", label: "Beta features", hint: "Try unreleased tools" },
  { key: "2fa", label: "Two-factor auth", hint: "Required for admins" },
];

export default function PillToggles({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [on, setOn] = useState<Record<string, boolean>>({
    analytics: true,
    emails: true,
    beta: false,
    "2fa": true,
  });

  return (
    <div
      style={{
        width: 328,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ fontSize: 12, fontWeight: 600 }}>Preferences</div>

      <div style={{ marginTop: 11, display: "grid", gap: 3 }}>
        {SETTINGS.map((s) => {
          const active = on[s.key];
          return (
            <div
              key={s.key}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "8px 9px",
                borderRadius: 8,
                background: active ? t.panel : "transparent",
                transition: "background 0.15s ease",
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 11.5, color: t.ink }}>{s.label}</div>
                <div style={{ fontSize: 9.5, color: t.muted }}>{s.hint}</div>
              </div>
              <button
                onClick={() => setOn((p) => ({ ...p, [s.key]: !active }))}
                role="switch"
                aria-checked={active}
                aria-label={s.label}
                style={{
                  marginLeft: "auto",
                  width: 38,
                  height: 21,
                  borderRadius: 999,
                  border: 0,
                  padding: 2,
                  background: active ? t.accent : t.line,
                  cursor: "pointer",
                  position: "relative",
                  flexShrink: 0,
                  transition: "background 0.18s ease",
                }}
              >
                <span
                  style={{
                    display: "block",
                    width: 17,
                    height: 17,
                    borderRadius: 999,
                    background: "#fff",
                    boxShadow: "0 1px 2px rgba(0,0,0,.25)",
                    transform: `translateX(${active ? 17 : 0}px)`,
                    transition: "transform 0.18s cubic-bezier(.3,1.4,.5,1)",
                  }}
                />
              </button>
            </div>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 10,
          paddingTop: 9,
          borderTop: `1px solid ${t.line}`,
          fontSize: 9.5,
          color: t.muted,
          fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
        }}
      >
        {Object.values(on).filter(Boolean).length} of {SETTINGS.length} enabled
      </div>
    </div>
  );
}
