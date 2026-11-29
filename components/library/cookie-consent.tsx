"use client";

// Cookie Consent — single file, no dependencies besides React 18+.
// Copy this file into your app as components/cookie-consent.tsx and render <CookieConsent />.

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

type Cat = { key: string; name: string; desc: string; locked?: boolean };
const CATS: Cat[] = [
  { key: "necessary", name: "Strictly necessary", desc: "Sign-in, security, load balancing", locked: true },
  { key: "analytics", name: "Analytics", desc: "Anonymous usage and performance stats" },
  { key: "marketing", name: "Marketing", desc: "Personalised ads and campaign tracking" },
];

export default function CookieConsent({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [manage, setManage] = useState(false);
  const [prefs, setPrefs] = useState<Record<string, boolean>>({ necessary: true, analytics: true, marketing: false });
  const [choice, setChoice] = useState<string | null>(null);

  const save = (label: string, next?: Record<string, boolean>) => {
    if (next) setPrefs(next);
    setChoice(label);
  };

  if (choice) {
    return (
      <div
        style={{
          width: 350,
          padding: 20,
          border: `1px dashed ${t.line}`,
          borderRadius: 14,
          textAlign: "center",
          color: t.muted,
          fontSize: 11.5,
          fontFamily: MONO,
          boxSizing: "border-box",
        }}
      >
        <div style={{ color: t.ink2 }}>{choice}</div>
        <div style={{ marginTop: 4, fontSize: 10.5 }}>
          analytics {prefs.analytics ? "on" : "off"} · marketing {prefs.marketing ? "on" : "off"}
        </div>
        <button
          onClick={() => {
            setChoice(null);
            setManage(false);
          }}
          aria-label="Reopen cookie banner"
          style={{ marginTop: 8, border: 0, background: "transparent", color: t.accent, cursor: "pointer", font: "inherit" }}
        >
          reopen banner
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
        boxShadow: "0 16px 36px -24px rgba(0,0,0,.45)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 17 }}>🍪</span>
        <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>We use cookies</div>
      </div>
      <div style={{ fontSize: 11, color: t.ink2, marginTop: 6, lineHeight: 1.55 }}>
        We use cookies to keep you signed in, understand how Acme is used and improve it. You can change your mind any time in Settings.
      </div>

      {manage && (
        <div style={{ marginTop: 12, border: `1px solid ${t.line}`, borderRadius: 10, overflow: "hidden", animation: "ccin 0.22s ease" }}>
          {CATS.map((c, i) => {
            const on = prefs[c.key];
            return (
              <div
                key={c.key}
                style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", borderTop: i ? `1px solid ${t.line}` : "none", background: t.panel }}
              >
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 11.5, fontWeight: 570 }}>{c.name}</div>
                  <div style={{ fontSize: 10, color: t.muted, marginTop: 1 }}>{c.desc}</div>
                </div>
                <button
                  role="switch"
                  aria-checked={on}
                  aria-label={`${c.name} cookies`}
                  disabled={c.locked}
                  onClick={() => setPrefs((p) => ({ ...p, [c.key]: !p[c.key] }))}
                  style={{
                    width: 30,
                    height: 17,
                    borderRadius: 999,
                    border: 0,
                    padding: 0,
                    position: "relative",
                    background: on ? (c.locked ? t.muted : t.accent) : t.line,
                    cursor: c.locked ? "not-allowed" : "pointer",
                    opacity: c.locked ? 0.6 : 1,
                    transition: "background 0.15s",
                    flexShrink: 0,
                  }}
                >
                  <span style={{ position: "absolute", top: 2, left: on ? 15 : 2, width: 13, height: 13, borderRadius: 999, background: "#fff", transition: "left 0.15s" }} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      <div style={{ display: "flex", gap: 7, marginTop: 14 }}>
        <button
          onClick={() => save("Accepted all cookies", { necessary: true, analytics: true, marketing: true })}
          aria-label="Accept all"
          style={{ flex: 1.2, height: 32, borderRadius: 8, border: 0, background: t.ink, color: t.bg, fontSize: 11.5, fontWeight: 550, fontFamily: "inherit", cursor: "pointer" }}
        >
          Accept all
        </button>
        <button
          onClick={() => save("Rejected optional cookies", { necessary: true, analytics: false, marketing: false })}
          aria-label="Reject optional"
          style={{ flex: 1, height: 32, borderRadius: 8, border: `1px solid ${t.line}`, background: "transparent", color: t.ink2, fontSize: 11.5, fontFamily: "inherit", cursor: "pointer" }}
        >
          Reject
        </button>
        <button
          onClick={() => (manage ? save("Saved your preferences") : setManage(true))}
          aria-label={manage ? "Save preferences" : "Manage preferences"}
          style={{ height: 32, padding: "0 6px", border: 0, background: "transparent", color: t.accent, fontSize: 11, fontWeight: 550, fontFamily: "inherit", cursor: "pointer", whiteSpace: "nowrap" }}
        >
          {manage ? "Save" : "Manage"}
        </button>
      </div>
      <style>{`@keyframes ccin{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}
