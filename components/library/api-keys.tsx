"use client";

// API Keys — single file, no dependencies besides React 18+.
// Copy this file into your app as components/api-keys.tsx and render <ApiKeys />.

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

const MONO = "ui-monospace, monospace";
const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';

type Key = { id: string; name: string; prefix: string; created: string; lastUsed: string; scopes: string[] };

const KEYS: Key[] = [
  { id: "k1", name: "Production backend", prefix: "sk_live_4fA9…c21e", created: "Mar 14, 2026", lastUsed: "2 min ago", scopes: ["read", "write", "billing"] },
  { id: "k2", name: "CI deploy bot", prefix: "sk_live_82Kq…09bd", created: "Jan 29, 2026", lastUsed: "3 h ago", scopes: ["read", "deploy"] },
  { id: "k3", name: "Analytics export", prefix: "sk_live_Zr31…77af", created: "Nov 02, 2025", lastUsed: "6 days ago", scopes: ["read"] },
  { id: "k4", name: "Staging sandbox", prefix: "sk_test_91Lm…e4c0", created: "Aug 18, 2025", lastUsed: "41 days ago", scopes: ["read", "write"] },
];

export default function ApiKeys({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [revoked, setRevoked] = useState<Record<string, boolean>>({});
  const [confirm, setConfirm] = useState<string | null>(null);

  const scopeColor = (s: string) => (s === "billing" || s === "deploy" ? t.warn : s === "write" ? t.accent : t.ink2);
  const active = KEYS.filter((k) => !revoked[k.id]).length;

  return (
    <div
      style={{
        width: 380,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        color: t.ink,
        fontFamily: SANS,
        fontSize: 12,
        overflow: "hidden",
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 16px", background: t.panel, borderBottom: `1px solid ${t.line}` }}>
        <span style={{ fontWeight: 600, fontSize: 13 }}>API keys</span>
        <span style={{ fontFamily: MONO, fontSize: 10.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{active} active</span>
        <button
          aria-label="Create new key"
          style={{
            marginLeft: "auto",
            border: "none",
            background: t.ink,
            color: t.bg,
            borderRadius: 6,
            fontSize: 10.5,
            fontWeight: 600,
            padding: "4px 9px",
            cursor: "pointer",
            fontFamily: SANS,
          }}
        >
          + New key
        </button>
      </div>

      {KEYS.map((k, i) => {
        const dead = revoked[k.id];
        return (
          <div
            key={k.id}
            style={{
              padding: "12px 16px",
              borderTop: i === 0 ? "none" : `1px solid ${t.line}`,
              opacity: dead ? 0.45 : 1,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontWeight: 600, fontSize: 12, textDecoration: dead ? "line-through" : "none" }}>{k.name}</span>
              {dead && (
                <span style={{ fontFamily: MONO, fontSize: 9, textTransform: "uppercase", letterSpacing: "0.08em", color: t.bad }}>revoked</span>
              )}
              {!dead && confirm === k.id ? (
                <span style={{ marginLeft: "auto", display: "flex", gap: 4 }}>
                  <button
                    aria-label={`Confirm revoke ${k.name}`}
                    onClick={() => {
                      setRevoked((r) => ({ ...r, [k.id]: true }));
                      setConfirm(null);
                    }}
                    style={{ border: "none", background: t.bad, color: "#ffffff", borderRadius: 5, fontSize: 10, padding: "3px 8px", cursor: "pointer", fontFamily: SANS }}
                  >
                    Confirm
                  </button>
                  <button
                    aria-label="Cancel revoke"
                    onClick={() => setConfirm(null)}
                    style={{ border: `1px solid ${t.line}`, background: "transparent", color: t.muted, borderRadius: 5, fontSize: 10, padding: "3px 8px", cursor: "pointer", fontFamily: SANS }}
                  >
                    Cancel
                  </button>
                </span>
              ) : (
                !dead && (
                  <button
                    aria-label={`Revoke ${k.name}`}
                    onClick={() => setConfirm(k.id)}
                    style={{
                      marginLeft: "auto",
                      border: `1px solid ${t.line}`,
                      background: "transparent",
                      color: t.bad,
                      borderRadius: 5,
                      fontSize: 10,
                      padding: "3px 8px",
                      cursor: "pointer",
                      fontFamily: SANS,
                    }}
                  >
                    Revoke
                  </button>
                )
              )}
            </div>
            <div style={{ marginTop: 5, fontFamily: MONO, fontSize: 10.5, color: t.ink2 }}>{k.prefix}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 8, flexWrap: "wrap" }}>
              {k.scopes.map((s) => (
                <span
                  key={s}
                  style={{
                    fontFamily: MONO,
                    fontSize: 9.5,
                    color: scopeColor(s),
                    border: `1px solid ${t.line}`,
                    background: t.panel,
                    borderRadius: 999,
                    padding: "1px 7px",
                  }}
                >
                  {s}
                </span>
              ))}
              <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9.5, color: t.muted }}>
                created {k.created} · used {k.lastUsed}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
