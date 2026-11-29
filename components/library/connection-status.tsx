"use client";

// Connection Status — single file, no dependencies besides React 18+.
// Copy this file into your app as components/connection-status.tsx and render <ConnectionStatus />.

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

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
