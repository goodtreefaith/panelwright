"use client";

// Not Found — single file, no dependencies besides React 18+.
// Copy this file into your app as components/not-found.tsx and render <NotFound />.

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

export default function NotFound({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [went, setWent] = useState(false);

  return (
    <div
      style={{
        width: 340,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: "26px 16px 20px",
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
        textAlign: "center",
        overflow: "hidden",
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `radial-gradient(circle at 1px 1px, ${t.line} 1px, transparent 0)`,
          backgroundSize: "14px 14px",
          opacity: 0.6,
          maskImage: "radial-gradient(circle at 50% 30%, #000, transparent 70%)",
          WebkitMaskImage: "radial-gradient(circle at 50% 30%, #000, transparent 70%)",
        }}
      />

      <div style={{ position: "relative" }}>
        <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Error · page not found</div>

        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 2, marginTop: 10, fontFamily: MONO, fontVariantNumeric: "tabular-nums", fontSize: 78, fontWeight: 700, letterSpacing: "-0.06em", lineHeight: 1 }}>
          <span style={{ color: t.ink }}>4</span>
          <span style={{ color: t.accent, display: "inline-block", animation: "nfbob 2.6s ease-in-out infinite" }}>0</span>
          <span style={{ color: t.ink }}>4</span>
        </div>

        <div style={{ fontSize: 15, fontWeight: 600, letterSpacing: "-0.01em", marginTop: 14 }}>This page wandered off</div>
        <div style={{ fontSize: 11.5, color: t.ink2, marginTop: 5, lineHeight: 1.5 }}>
          We couldn&apos;t find <span style={{ fontFamily: MONO, fontSize: 10.5, background: t.panel, border: `1px solid ${t.line}`, borderRadius: 4, padding: "1px 5px" }}>/projects/atlas/settings</span>. It may have moved or been deleted.
        </div>

        {went ? (
          <div style={{ marginTop: 16, fontSize: 11, color: t.ok, fontFamily: MONO }}>
            → navigating to /dashboard ·{" "}
            <button onClick={() => setWent(false)} style={{ border: 0, background: "transparent", color: t.muted, cursor: "pointer", font: "inherit" }}>
              reset
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", justifyContent: "center", gap: 7, marginTop: 16 }}>
            <button
              onClick={() => setWent(true)}
              aria-label="Back to dashboard"
              style={{ height: 32, padding: "0 15px", border: 0, borderRadius: 8, background: t.ink, color: t.bg, fontSize: 11.5, fontWeight: 550, fontFamily: "inherit", cursor: "pointer" }}
            >
              ← Back to dashboard
            </button>
            <button
              aria-label="Contact support"
              style={{ height: 32, padding: "0 13px", border: `1px solid ${t.line}`, borderRadius: 8, background: t.bg, color: t.ink2, fontSize: 11.5, fontFamily: "inherit", cursor: "pointer" }}
            >
              Contact support
            </button>
          </div>
        )}
      </div>

      <style>{`@keyframes nfbob{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-5px) rotate(4deg)}}`}</style>
    </div>
  );
}
