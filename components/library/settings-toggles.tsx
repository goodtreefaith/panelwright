"use client";

// Settings Toggles — single file, no dependencies besides React 18+.
// Copy this file into your app as components/settings-toggles.tsx and render <SettingsToggles />.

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

const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

type Item = { key: string; title: string; desc: string; on: boolean };
type Group = { name: string; items: Item[] };

const GROUPS: Group[] = [
  {
    name: "Notifications",
    items: [
      { key: "mentions", title: "Mentions and replies", desc: "When someone @mentions you or replies to your thread.", on: true },
      { key: "digest", title: "Weekly digest", desc: "A Monday summary of activity across your workspaces.", on: true },
      { key: "product", title: "Product updates", desc: "Release notes and new feature announcements.", on: false },
    ],
  },
  {
    name: "Privacy",
    items: [
      { key: "presence", title: "Show online status", desc: "Teammates can see when you are active.", on: true },
      { key: "analytics", title: "Share usage analytics", desc: "Anonymous data that helps us fix slow screens.", on: false },
    ],
  },
  {
    name: "Security",
    items: [
      { key: "twofa", title: "Require 2-step sign-in", desc: "Ask for a code on new devices.", on: true },
      { key: "alerts", title: "Login alerts", desc: "Email me about sign-ins from new locations.", on: true },
    ],
  },
];

function Check({ on, t }: { on: boolean; t: (typeof THEME)["light"] }) {
  return (
    <span
      style={{
        width: 18,
        height: 18,
        borderRadius: 5,
        flexShrink: 0,
        marginTop: 1,
        display: "grid",
        placeItems: "center",
        background: on ? t.accent : "transparent",
        border: `1.5px solid ${on ? t.accent : t.muted}`,
        boxSizing: "border-box",
        transition: "background 0.12s ease, border-color 0.12s ease",
      }}
    >
      <svg width="11" height="11" viewBox="0 0 11 11" style={{ opacity: on ? 1 : 0, transform: on ? "scale(1)" : "scale(0.6)", transition: "all 0.12s ease" }}>
        <path d="M2.2 5.7 L4.5 8 L8.8 3.2" fill="none" stroke={t.bg} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

export default function SettingsToggles({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [state, setState] = useState<Record<string, boolean>>(() => {
    const o: Record<string, boolean> = {};
    GROUPS.forEach((g) => g.items.forEach((i) => (o[i.key] = i.on)));
    return o;
  });

  const total = GROUPS.reduce((a, g) => a + g.items.length, 0);
  const enabled = Object.values(state).filter(Boolean).length;
  const setGroup = (g: Group, v: boolean) => setState((p) => ({ ...p, ...Object.fromEntries(g.items.map((i) => [i.key, v])) }));

  return (
    <div
      style={{
        width: 340,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 13, fontWeight: 600 }}>Preferences</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
          {enabled}/{total} enabled
        </span>
      </div>

      <div style={{ display: "grid", gap: 16, marginTop: 14 }}>
        {GROUPS.map((g) => {
          const allOn = g.items.every((i) => state[i.key]);
          return (
            <div key={g.name}>
              <div style={{ display: "flex", alignItems: "center", marginBottom: 4 }}>
                <span style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>{g.name}</span>
                <button
                  aria-label={`${allOn ? "Disable" : "Enable"} all ${g.name} settings`}
                  onClick={() => setGroup(g, !allOn)}
                  style={{ marginLeft: "auto", background: "none", border: "none", padding: 0, cursor: "pointer", fontSize: 10.5, color: t.accent, fontFamily: "inherit" }}
                >
                  {allOn ? "Clear all" : "Select all"}
                </button>
              </div>
              <div style={{ border: `1px solid ${t.line}`, borderRadius: 10, overflow: "hidden" }}>
                {g.items.map((i, k) => (
                  <button
                    key={i.key}
                    role="checkbox"
                    aria-checked={state[i.key]}
                    aria-label={i.title}
                    onClick={() => setState((p) => ({ ...p, [i.key]: !p[i.key] }))}
                    style={{
                      display: "flex",
                      gap: 10,
                      width: "100%",
                      textAlign: "left",
                      padding: "10px 12px",
                      border: "none",
                      borderTop: k === 0 ? "none" : `1px solid ${t.line}`,
                      background: state[i.key] ? t.panel : "transparent",
                      cursor: "pointer",
                      fontFamily: "inherit",
                      color: "inherit",
                      transition: "background 0.12s ease",
                    }}
                  >
                    <Check on={state[i.key]} t={t} />
                    <span style={{ minWidth: 0 }}>
                      <span style={{ display: "block", fontSize: 12, fontWeight: 500 }}>{i.title}</span>
                      <span style={{ display: "block", fontSize: 10.5, color: t.muted, marginTop: 2, lineHeight: 1.4 }}>{i.desc}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
