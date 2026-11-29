"use client";

// Copy Feedback — single file, no dependencies besides React 18+.
// Copy this file into your app as components/copy-feedback.tsx and render <CopyFeedback />.

import { useEffect, useRef, useState } from "react";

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

const SNIPPETS: { id: string; label: string; code: string }[] = [
  { id: "npm", label: "npm", code: "npm install @northwind/sdk" },
  { id: "pnpm", label: "pnpm", code: "pnpm add @northwind/sdk" },
  { id: "curl", label: "curl", code: 'curl -H "Authorization: Bearer $NW_KEY" \\\n  https://api.northwind.io/v2/events' },
];

export default function CopyFeedback({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [tab, setTab] = useState("npm");
  const [copied, setCopied] = useState(false);
  const [toastKey, setToastKey] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const snip = SNIPPETS.find((s) => s.id === tab) ?? SNIPPETS[0];

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const copy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(snip.code).catch(() => undefined);
    }
    setCopied(true);
    setToastKey((k) => k + 1);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      style={{
        position: "relative",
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
      <div style={{ fontSize: 12.5, fontWeight: 600 }}>Install the SDK</div>
      <div style={{ fontSize: 10.5, color: t.muted, marginTop: 2 }}>Works with Node 18+ and edge runtimes.</div>

      <div style={{ display: "flex", gap: 4, marginTop: 12 }}>
        {SNIPPETS.map((s) => (
          <button
            key={s.id}
            aria-label={`Show ${s.label} snippet`}
            onClick={() => {
              setTab(s.id);
              setCopied(false);
            }}
            style={{
              border: `1px solid ${tab === s.id ? t.ink : t.line}`,
              background: tab === s.id ? t.ink : "transparent",
              color: tab === s.id ? t.bg : t.muted,
              borderRadius: 6,
              padding: "3px 9px",
              fontSize: 10,
              fontFamily: MONO,
              cursor: "pointer",
            }}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div
        style={{
          position: "relative",
          marginTop: 8,
          background: t.panel,
          border: `1px solid ${copied ? `${t.ok}66` : t.line}`,
          borderRadius: 10,
          padding: "12px 44px 12px 12px",
          transition: "border-color .2s ease",
        }}
      >
        <pre style={{ margin: 0, fontFamily: MONO, fontSize: 11, lineHeight: 1.6, color: t.ink, whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
          <span style={{ color: t.muted, userSelect: "none" }}>$ </span>
          {snip.code}
        </pre>
        <button
          aria-label={copied ? "Copied" : "Copy to clipboard"}
          onClick={copy}
          style={{
            position: "absolute",
            top: 8,
            right: 8,
            width: 28,
            height: 28,
            borderRadius: 7,
            border: `1px solid ${copied ? `${t.ok}55` : t.line}`,
            background: copied ? `${t.ok}14` : t.bg,
            color: copied ? t.ok : t.ink2,
            display: "grid",
            placeItems: "center",
            cursor: "pointer",
            transition: "all .16s ease",
          }}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            {copied ? (
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            ) : (
              <>
                <rect x="9" y="9" width="11" height="11" rx="2" />
                <path d="M5 15V6a2 2 0 0 1 2-2h8" />
              </>
            )}
          </svg>
        </button>
      </div>

      <div style={{ height: 40, marginTop: 10, position: "relative" }}>
        {copied && (
          <div
            key={toastKey}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              border: `1px solid ${t.ok}40`,
              background: `${t.ok}12`,
              borderRadius: 9,
              padding: "8px 11px",
              boxShadow: "0 10px 24px -16px rgba(0,0,0,.45)",
              animation: "cfin .3s cubic-bezier(.2,.9,.25,1)",
            }}
          >
            <span style={{ color: t.ok }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: "block" }}>
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            </span>
            <span style={{ fontSize: 11, fontWeight: 550 }}>Copied to clipboard</span>
            <span style={{ marginLeft: "auto", fontSize: 9.5, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
              {snip.code.length} chars
            </span>
          </div>
        )}
      </div>

      <style>{`@keyframes cfin{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}
