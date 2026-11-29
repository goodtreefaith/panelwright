"use client";

// API Request Builder — single file, no dependencies besides React 18+.
// Copy this file into your app as components/api-request-builder.tsx and render <ApiRequestBuilder />.

import { useEffect, useState } from "react";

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

type Method = "GET" | "POST" | "PUT" | "DELETE";
type Tab = "headers" | "body";

const METHODS: Method[] = ["GET", "POST", "PUT", "DELETE"];

const HEADERS: [string, string][] = [
  ["Authorization", "Bearer sk_test_4fA9…c21e"],
  ["Content-Type", "application/json"],
  ["X-Request-Id", "req_8f3a21"],
];

const BODY = '{\n  "customer": "cus_Q92kx",\n  "amount": 4900,\n  "currency": "usd"\n}';

export default function ApiRequestBuilder({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [method, setMethod] = useState<Method>("POST");
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("body");
  const [url, setUrl] = useState("https://api.acme.io/v1/charges");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(true);

  useEffect(() => {
    if (!sending) return;
    const id = setTimeout(() => {
      setSending(false);
      setSent(true);
    }, 800);
    return () => clearTimeout(id);
  }, [sending]);

  const mColor = (m: Method) => (m === "GET" ? t.ok : m === "POST" ? t.accent : m === "PUT" ? t.warn : t.bad);
  const label = { fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase" as const, fontFamily: MONO, color: t.muted };

  return (
    <div
      style={{
        width: 380,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        fontSize: 12,
        boxSizing: "border-box",
      }}
    >
      <div style={{ fontWeight: 600, fontSize: 13 }}>New request</div>

      <div style={{ display: "flex", marginTop: 12, border: `1px solid ${t.line}`, borderRadius: 8, background: t.panel, position: "relative" }}>
        <button
          aria-label="Select HTTP method"
          onClick={() => setOpen((o) => !o)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            border: "none",
            borderRight: `1px solid ${t.line}`,
            background: "transparent",
            color: mColor(method),
            fontFamily: MONO,
            fontSize: 11,
            fontWeight: 700,
            padding: "0 10px",
            cursor: "pointer",
            borderRadius: "8px 0 0 8px",
          }}
        >
          {method}
          <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
        {open && (
          <div
            style={{
              position: "absolute",
              top: "calc(100% + 4px)",
              left: 0,
              zIndex: 5,
              background: t.bg,
              border: `1px solid ${t.line}`,
              borderRadius: 8,
              padding: 3,
              boxShadow: "0 8px 24px rgba(0,0,0,0.14)",
              minWidth: 84,
            }}
          >
            {METHODS.map((m) => (
              <button
                key={m}
                aria-label={`Use ${m}`}
                onClick={() => {
                  setMethod(m);
                  setOpen(false);
                }}
                style={{
                  display: "block",
                  width: "100%",
                  textAlign: "left",
                  border: "none",
                  background: m === method ? t.panel : "transparent",
                  color: mColor(m),
                  fontFamily: MONO,
                  fontSize: 11,
                  fontWeight: 700,
                  padding: "5px 8px",
                  borderRadius: 5,
                  cursor: "pointer",
                }}
              >
                {m}
              </button>
            ))}
          </div>
        )}
        <input
          aria-label="Request URL"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          spellCheck={false}
          style={{ flex: 1, minWidth: 0, border: "none", outline: "none", background: "transparent", color: t.ink, fontFamily: MONO, fontSize: 11, padding: "9px 10px" }}
        />
        <button
          aria-label="Send request"
          onClick={() => setSending(true)}
          disabled={sending}
          style={{
            border: "none",
            background: t.accent,
            color: theme === "dark" ? "#111517" : "#ffffff",
            fontSize: 11.5,
            fontWeight: 600,
            padding: "0 14px",
            cursor: sending ? "default" : "pointer",
            opacity: sending ? 0.6 : 1,
            borderRadius: "0 7px 7px 0",
            fontFamily: SANS,
          }}
        >
          {sending ? "…" : "Send"}
        </button>
      </div>

      <div style={{ display: "flex", gap: 14, marginTop: 14, borderBottom: `1px solid ${t.line}` }}>
        {(["headers", "body"] as const).map((k) => (
          <button
            key={k}
            aria-label={`Show ${k}`}
            onClick={() => setTab(k)}
            style={{
              border: "none",
              background: "transparent",
              padding: "0 0 7px",
              fontSize: 11.5,
              fontWeight: tab === k ? 600 : 400,
              color: tab === k ? t.ink : t.muted,
              borderBottom: `2px solid ${tab === k ? t.accent : "transparent"}`,
              marginBottom: -1,
              cursor: "pointer",
              textTransform: "capitalize",
              fontFamily: SANS,
            }}
          >
            {k}
            {k === "headers" && <span style={{ marginLeft: 5, fontFamily: MONO, fontSize: 9.5, color: t.muted }}>{HEADERS.length}</span>}
          </button>
        ))}
      </div>

      <div style={{ marginTop: 10, minHeight: 92 }}>
        {tab === "headers" ? (
          <div style={{ display: "grid", gap: 4 }}>
            {HEADERS.map(([k, v]) => (
              <div key={k} style={{ display: "grid", gridTemplateColumns: "104px 1fr", gap: 8, fontFamily: MONO, fontSize: 10.5, padding: "4px 0" }}>
                <span style={{ color: t.accent }}>{k}</span>
                <span style={{ color: t.ink2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{v}</span>
              </div>
            ))}
          </div>
        ) : (
          <pre
            style={{
              margin: 0,
              background: theme === "dark" ? "#0e1214" : t.panel,
              border: `1px solid ${t.line}`,
              borderRadius: 8,
              padding: "8px 10px",
              fontFamily: MONO,
              fontSize: 10.5,
              lineHeight: 1.65,
              color: t.ink2,
            }}
          >
            {BODY}
          </pre>
        )}
      </div>

      <div style={{ ...label, marginTop: 14, marginBottom: 6 }}>Response</div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "8px 10px",
          border: `1px solid ${t.line}`,
          borderRadius: 8,
          fontFamily: MONO,
          fontSize: 10.5,
          fontVariantNumeric: "tabular-nums",
          opacity: sending ? 0.4 : 1,
        }}
      >
        {sent ? (
          <>
            <span style={{ color: t.ok, fontWeight: 700 }}>201 Created</span>
            <span style={{ color: t.muted }}>184 ms</span>
            <span style={{ color: t.muted }}>312 B</span>
            <span style={{ marginLeft: "auto", color: t.muted }}>json</span>
          </>
        ) : (
          <span style={{ color: t.muted }}>No response yet</span>
        )}
      </div>
    </div>
  );
}
