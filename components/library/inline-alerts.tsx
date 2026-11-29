"use client";

// Inline Alerts — single file, no dependencies besides React 18+.
// Copy this file into your app as components/inline-alerts.tsx and render <InlineAlerts />.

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

type Kind = "info" | "warning" | "error";
type Alert = { id: Kind; title: string; body: string; action: string };

const ALERTS: Alert[] = [
  { id: "info", title: "Heads up: new billing cycle", body: "Your plan renews on Dec 1. Invoices are emailed to billing@acme.co.", action: "View plan" },
  { id: "warning", title: "Domain verification pending", body: "DNS records for shop.acme.co haven’t propagated yet. This can take up to 48 hours.", action: "Check DNS" },
  { id: "error", title: "Payment failed", body: "Your Visa ending 4242 was declined. Update your card to avoid service interruption.", action: "Update card" },
];

const ICON: Record<Kind, string> = {
  info: "M12 11v5M12 8v.5M12 21a9 9 0 100-18 9 9 0 000 18z",
  warning: "M12 4l9 16H3zM12 10v4M12 17v.5",
  error: "M12 21a9 9 0 100-18 9 9 0 000 18zM9 9l6 6M15 9l-6 6",
};

export default function InlineAlerts({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hidden, setHidden] = useState<Kind[]>([]);
  const color = (k: Kind) => (k === "info" ? t.accent : k === "warning" ? t.warn : t.bad);
  const visible = ALERTS.filter((a) => !hidden.includes(a.id));

  return (
    <div style={{ width: 352, fontFamily: SANS, boxSizing: "border-box", color: t.ink }}>
      <div style={{ display: "grid", gap: 9 }}>
        {visible.map((a) => {
          const c = color(a.id);
          return (
            <div
              key={a.id}
              role={a.id === "error" ? "alert" : "status"}
              style={{
                display: "flex",
                gap: 10,
                background: `${c}0f`,
                border: `1px solid ${c}33`,
                borderLeft: `3px solid ${c}`,
                borderRadius: 10,
                padding: "10px 11px",
                animation: "iain 0.25s ease",
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 1 }}>
                <path d={ICON[a.id]} />
              </svg>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: 11.5, fontWeight: 600 }}>{a.title}</div>
                <div style={{ fontSize: 10.5, color: t.ink2, marginTop: 2, lineHeight: 1.5 }}>{a.body}</div>
                <button
                  aria-label={a.action}
                  style={{ marginTop: 6, border: 0, background: "transparent", padding: 0, color: c, fontSize: 10.5, fontWeight: 600, fontFamily: "inherit", cursor: "pointer" }}
                >
                  {a.action} →
                </button>
              </div>
              <button
                onClick={() => setHidden((p) => [...p, a.id])}
                aria-label={`Dismiss ${a.id} alert`}
                style={{ alignSelf: "flex-start", border: 0, background: "transparent", color: t.muted, cursor: "pointer", fontSize: 14, lineHeight: 1, padding: 0 }}
              >
                ×
              </button>
            </div>
          );
        })}
        {visible.length === 0 && (
          <div style={{ border: `1px dashed ${t.line}`, borderRadius: 12, padding: 20, textAlign: "center", fontSize: 11.5, color: t.muted, fontFamily: MONO }}>
            all alerts dismissed
          </div>
        )}
      </div>
      <div style={{ display: "flex", alignItems: "center", marginTop: 9, fontSize: 9.5, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
        <span>{visible.length} of {ALERTS.length} showing</span>
        {hidden.length > 0 && (
          <button onClick={() => setHidden([])} aria-label="Restore alerts" style={{ marginLeft: "auto", border: 0, background: "transparent", color: t.accent, fontSize: 9.5, fontFamily: MONO, cursor: "pointer" }}>
            restore
          </button>
        )}
      </div>
      <style>{`@keyframes iain{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}
