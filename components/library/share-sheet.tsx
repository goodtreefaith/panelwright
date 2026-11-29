"use client";

// Share Sheet — single file, no dependencies besides React 18+.
// Copy this file into your app as components/share-sheet.tsx and render <ShareSheet />.

import { useState, type ReactNode } from "react";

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
const URL_TEXT = "acme.co/p/brand-refresh-2026";

type Target = { key: string; label: string; icon: ReactNode };

export default function ShareSheet({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [picked, setPicked] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.9, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const targets: Target[] = [
    { key: "copy", label: "Copy link", icon: <svg width="20" height="20" viewBox="0 0 24 24" {...stroke}><path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1" /></svg> },
    { key: "email", label: "Email", icon: <svg width="20" height="20" viewBox="0 0 24 24" {...stroke}><path d="M4 6h16v12H4zM4 7l8 6 8-6" /></svg> },
    { key: "x", label: "X", icon: <svg width="17" height="17" viewBox="0 0 24 24" {...stroke}><path d="M5 5l14 14M19 5L5 19" /></svg> },
    { key: "linkedin", label: "LinkedIn", icon: <svg width="19" height="19" viewBox="0 0 24 24" {...stroke}><path d="M4 9h3.5v11H4zM5.7 4.5a1.2 1.2 0 100 .01M10 9h3.3v1.6c.6-1 1.7-1.8 3.2-1.8 2.6 0 3.5 1.7 3.5 4.2V20h-3.5v-6c0-1.2-.4-2-1.6-2s-1.7.9-1.7 2v6H10z" /></svg> },
  ];
  const accent = (k: string) => (k === "linkedin" ? t.accent : t.ink);

  const choose = (k: string) => {
    setPicked(k);
    if (k === "copy") {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  return (
    <div
      style={{
        width: 340,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center" }}>
        <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>Share this page</div>
        <span style={{ marginLeft: "auto", fontSize: 10, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>1,284 views</span>
      </div>

      <div style={{ display: "flex", gap: 9, marginTop: 14 }}>
        {targets.map((x) => {
          const on = picked === x.key;
          return (
            <button
              key={x.key}
              onClick={() => choose(x.key)}
              aria-label={x.label}
              style={{ all: "unset", cursor: "pointer", flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}
            >
              <span
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 14,
                  display: "grid",
                  placeItems: "center",
                  background: on ? accent(x.key) : t.panel,
                  color: on ? t.bg : accent(x.key),
                  border: `1px solid ${on ? accent(x.key) : t.line}`,
                  transition: "all 0.15s",
                  transform: on ? "translateY(-2px)" : "none",
                }}
              >
                {x.icon}
              </span>
              <span style={{ fontSize: 10, color: on ? t.ink : t.muted }}>{x.key === "copy" && copied ? "Copied" : x.label}</span>
            </button>
          );
        })}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 15, background: t.panel, border: `1px solid ${t.line}`, borderRadius: 9, padding: "6px 6px 6px 11px" }}>
        <span style={{ fontSize: 11, fontFamily: MONO, color: t.ink2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1, minWidth: 0 }}>{URL_TEXT}</span>
        <button
          onClick={() => choose("copy")}
          aria-label="Copy URL"
          style={{ height: 26, padding: "0 10px", borderRadius: 6, border: 0, background: copied ? t.ok : t.ink, color: t.bg, fontSize: 10.5, fontWeight: 550, fontFamily: "inherit", cursor: "pointer", transition: "background 0.2s", display: "flex", alignItems: "center", gap: 4 }}
        >
          {copied && (
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          )}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      <div style={{ height: 14, marginTop: 8, fontSize: 10.5, color: t.muted }}>
        {picked && picked !== "copy" ? `Opening ${targets.find((x) => x.key === picked)?.label}…` : "Anyone with the link can view"}
      </div>
    </div>
  );
}
