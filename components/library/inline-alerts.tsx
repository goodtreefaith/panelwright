"use client";

// Inline Alerts — single file, no dependencies besides React 18+.
// Copy this file into your app as components/inline-alerts.tsx and render <InlineAlerts />.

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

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
                border: `1px solid ${c}40`,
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
                  {a.action}
                </button>
              </div>
              <button
                onClick={() => setHidden((p) => [...p, a.id])}
                aria-label={`Dismiss ${a.id} alert`}
                style={{ alignSelf: "flex-start", border: 0, background: "transparent", color: t.muted, cursor: "pointer", padding: 0, display: "grid", placeItems: "center" }}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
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
