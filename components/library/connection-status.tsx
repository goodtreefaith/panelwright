"use client";

// Connection Status — single file, no dependencies besides React 18+.
// Copy this file into your app as components/connection-status.tsx and render <ConnectionStatus />.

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

type Status = "online" | "syncing" | "offline";

export default function ConnectionStatus({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [status, setStatus] = useState<Status>("online");
  const [ago, setAgo] = useState(12);
  const [queued, setQueued] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setAgo((a) => a + 1), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (status !== "syncing") return;
    const id = setTimeout(() => {
      setStatus("online");
      setAgo(0);
      setQueued(0);
    }, 1600);
    return () => clearTimeout(id);
  }, [status]);

  const c = status === "online" ? t.ok : status === "syncing" ? t.accent : t.bad;
  const label = status === "online" ? "Online" : status === "syncing" ? "Syncing…" : "Offline";
  const when = ago < 60 ? `${ago}s ago` : `${Math.floor(ago / 60)}m ago`;

  const toggleOffline = () => {
    if (status === "offline") {
      setStatus("syncing");
    } else {
      setStatus("offline");
      setQueued(3);
    }
  };

  return (
    <div
      style={{
        width: 320,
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
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 7,
            background: `${c}14`,
            border: `1px solid ${c}40`,
            color: c,
            borderRadius: 999,
            padding: "4px 11px 4px 9px",
            fontSize: 11.5,
            fontWeight: 600,
            transition: "all 0.2s",
          }}
        >
          {status === "syncing" ? (
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" style={{ animation: "csspin 0.9s linear infinite" }}>
              <path d="M21 12a9 9 0 11-3-6.7M21 4v5h-5" />
            </svg>
          ) : (
            <span style={{ width: 7, height: 7, borderRadius: 999, background: c, animation: status === "online" ? "cspulse 2s ease-in-out infinite" : "none" }} />
          )}
          {label}
        </span>
        <span style={{ marginLeft: "auto", fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>workspace</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 14 }}>
        {[
          ["Last synced", status === "offline" ? "2m 14s ago" : status === "syncing" ? "now" : when],
          ["Queued edits", String(queued)],
        ].map(([l, v]) => (
          <div key={l} style={{ background: t.panel, border: `1px solid ${t.line}`, borderRadius: 9, padding: "8px 10px" }}>
            <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>{l}</div>
            <div style={{ fontSize: 14, fontWeight: 600, fontFamily: MONO, fontVariantNumeric: "tabular-nums", marginTop: 3 }}>{v}</div>
          </div>
        ))}
      </div>

      <div style={{ fontSize: 11, color: t.ink2, marginTop: 11, lineHeight: 1.5 }}>
        {status === "offline"
          ? "You’re working offline. Changes are saved on this device and will sync when you reconnect."
          : status === "syncing"
            ? "Pushing 3 queued edits to the server…"
            : "Everything is up to date. Edits sync automatically."}
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 13 }}>
        <button
          onClick={() => setStatus("syncing")}
          disabled={status === "syncing"}
          aria-label="Retry connection"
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
            cursor: "pointer",
            opacity: status === "syncing" ? 0.5 : 1,
          }}
        >
          {status === "offline" ? "Retry now" : "Sync now"}
        </button>
        <button
          onClick={toggleOffline}
          aria-label="Toggle offline simulation"
          style={{ height: 32, padding: "0 12px", borderRadius: 8, border: `1px solid ${t.line}`, background: "transparent", color: t.ink2, fontSize: 10.5, fontFamily: MONO, cursor: "pointer" }}
        >
          {status === "offline" ? "go online" : "go offline"}
        </button>
      </div>
      <style>{`@keyframes csspin{to{transform:rotate(360deg)}}@keyframes cspulse{0%,100%{opacity:1}50%{opacity:.35}}`}</style>
    </div>
  );
}
