"use client";

// Webhook Events — single file, no dependencies besides React 18+.
// Copy this file into your app as components/webhook-events.tsx and render <WebhookEvents />.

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
const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';

type Ev = { id: string; type: string; endpoint: string; code: number; latency: number; retries: number; at: string; payload: string };

const EVENTS: Ev[] = [
  { id: "evt_1Nx", type: "invoice.paid", endpoint: "hooks.acme.io/billing", code: 200, latency: 142, retries: 0, at: "14:02:11", payload: '{ "id": "in_3Kd9", "amount": 4900, "currency": "usd" }' },
  { id: "evt_1Nw", type: "customer.created", endpoint: "hooks.acme.io/crm", code: 200, latency: 88, retries: 0, at: "14:01:47", payload: '{ "id": "cus_Q92k", "email": "maya@northwind.io" }' },
  { id: "evt_1Nv", type: "charge.failed", endpoint: "hooks.acme.io/billing", code: 500, latency: 3021, retries: 3, at: "14:00:52", payload: '{ "id": "ch_7Pq1", "failure_code": "card_declined" }' },
  { id: "evt_1Nu", type: "subscription.updated", endpoint: "api.partner.dev/sync", code: 200, latency: 231, retries: 1, at: "13:58:09", payload: '{ "id": "sub_8Lm2", "plan": "team", "seats": 12 }' },
  { id: "evt_1Nt", type: "payout.paid", endpoint: "hooks.acme.io/ledger", code: 404, latency: 64, retries: 5, at: "13:55:30", payload: '{ "id": "po_2Zx8", "amount": 182000 }' },
];

export default function WebhookEvents({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [open, setOpen] = useState<string | null>("evt_1Nv");

  const codeColor = (c: number) => (c < 300 ? t.ok : c < 500 ? t.warn : t.bad);
  const failed = EVENTS.filter((e) => e.code >= 400).length;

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
        <span style={{ fontWeight: 600, fontSize: 13 }}>Webhook deliveries</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10.5, color: failed ? t.bad : t.muted, fontVariantNumeric: "tabular-nums" }}>
          {failed} failed / {EVENTS.length}
        </span>
      </div>

      {EVENTS.map((e, i) => {
        const isOpen = open === e.id;
        return (
          <div key={e.id} style={{ borderTop: i === 0 ? "none" : `1px solid ${t.line}` }}>
            <button
              aria-label={`Toggle payload for ${e.id}`}
              onClick={() => setOpen(isOpen ? null : e.id)}
              style={{
                display: "grid",
                gridTemplateColumns: "38px 1fr auto",
                alignItems: "center",
                gap: 10,
                width: "100%",
                padding: "10px 16px",
                border: "none",
                background: isOpen ? t.panel : "transparent",
                color: "inherit",
                font: "inherit",
                textAlign: "left",
                cursor: "pointer",
              }}
            >
              <span
                style={{
                  fontFamily: MONO,
                  fontSize: 10.5,
                  fontWeight: 600,
                  color: codeColor(e.code),
                  background: `${codeColor(e.code)}1a`,
                  borderRadius: 5,
                  padding: "2px 0",
                  textAlign: "center",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {e.code}
              </span>
              <span style={{ minWidth: 0 }}>
                <span style={{ display: "block", fontSize: 11.5, fontWeight: 600 }}>{e.type}</span>
                <span style={{ display: "block", fontFamily: MONO, fontSize: 9.5, color: t.muted, marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {e.endpoint}
                </span>
              </span>
              <span style={{ textAlign: "right", fontFamily: MONO, fontSize: 10, fontVariantNumeric: "tabular-nums" }}>
                <span style={{ display: "block", color: e.latency > 1000 ? t.bad : t.ink2 }}>{e.latency} ms</span>
                <span style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 3, color: e.retries ? t.warn : t.muted, marginTop: 2 }}>
                  {e.retries ? (
                    <>
                      <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></svg>
                      {e.retries} retries
                    </>
                  ) : (
                    e.at
                  )}
                </span>
              </span>
            </button>
            {isOpen && (
              <div style={{ padding: "0 16px 12px", background: t.panel }}>
                <div
                  style={{
                    background: theme === "dark" ? "#0e1214" : t.bg,
                    border: `1px solid ${t.line}`,
                    borderRadius: 8,
                    padding: "8px 10px",
                    fontFamily: MONO,
                    fontSize: 10.5,
                    lineHeight: 1.6,
                    color: t.ink2,
                    wordBreak: "break-all",
                  }}
                >
                  {e.payload}
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 8, fontFamily: MONO, fontSize: 9.5, color: t.muted }}>
                  <span>{e.id} · {e.at} UTC</span>
                  <button
                    aria-label={`Resend ${e.id}`}
                    style={{ border: `1px solid ${t.line}`, background: t.bg, color: t.accent, borderRadius: 6, padding: "2px 8px", fontSize: 10.5, fontWeight: 500, cursor: "pointer", fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif' }}
                  >
                    Resend
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
