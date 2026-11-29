"use client";

// Button States — single file, no dependencies besides React 18+.
// Copy this file into your app as components/button-states.tsx and render <ButtonStates />.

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

type State = "primary" | "loading" | "success" | "disabled";

function Spinner({ c }: { c: string }) {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" style={{ animation: "bsspin 0.8s linear infinite" }}>
      <path d="M21 12a9 9 0 11-3-6.7" />
    </svg>
  );
}

export default function ButtonStates({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [live, setLive] = useState<"idle" | "loading" | "success">("idle");

  useEffect(() => {
    if (live === "idle") return;
    const id = setTimeout(() => setLive(live === "loading" ? "success" : "idle"), live === "loading" ? 1400 : 1600);
    return () => clearTimeout(id);
  }, [live]);

  const cell = (state: State) => {
    const base = {
      height: 34,
      width: "100%",
      borderRadius: 8,
      fontSize: 11.5,
      fontWeight: 550,
      fontFamily: "inherit",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 7,
      boxSizing: "border-box" as const,
    };
    if (state === "primary") return (
      <button aria-label="Primary button" style={{ ...base, border: 0, background: t.ink, color: t.bg, cursor: "pointer" }}>
        Save changes
      </button>
    );
    if (state === "loading") return (
      <button aria-label="Loading button" aria-busy="true" style={{ ...base, border: 0, background: t.ink, color: t.bg, opacity: 0.8, cursor: "progress" }}>
        <Spinner c={t.bg} /> Saving…
      </button>
    );
    if (state === "success") return (
      <button aria-label="Success button" style={{ ...base, border: 0, background: t.ok, color: t.bg, cursor: "default" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
        Saved
      </button>
    );
    return (
      <button disabled aria-label="Disabled button" style={{ ...base, border: `1px solid ${t.line}`, background: t.panel, color: t.muted, cursor: "not-allowed" }}>
        Save changes
      </button>
    );
  };

  const items: { state: State; note: string }[] = [
    { state: "primary", note: "default, ready to click" },
    { state: "loading", note: "aria-busy, blocks input" },
    { state: "success", note: "confirms for 1.6s" },
    { state: "disabled", note: "needs a valid form" },
  ];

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
      <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>Button states</div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px 10px", marginTop: 14 }}>
        {items.map((it) => (
          <div key={it.state}>
            {cell(it.state)}
            <div style={{ fontSize: 11, fontWeight: 550, color: t.ink2, marginTop: 7, textTransform: "capitalize" }}>{it.state}</div>
            <div style={{ fontSize: 10, color: t.muted, marginTop: 1 }}>{it.note}</div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 16, paddingTop: 13, borderTop: `1px solid ${t.line}` }}>
        <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted, marginBottom: 8 }}>Try it</div>
        <button
          onClick={() => live === "idle" && setLive("loading")}
          aria-label="Interactive demo button"
          style={{
            width: "100%",
            height: 36,
            borderRadius: 9,
            border: 0,
            background: live === "success" ? t.ok : t.accent,
            color: t.bg,
            fontSize: 12,
            fontWeight: 560,
            fontFamily: "inherit",
            cursor: live === "idle" ? "pointer" : "default",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            transition: "background 0.2s, transform 0.1s",
          }}
        >
          {live === "loading" && <Spinner c={t.bg} />}
          {live === "success" && (
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          )}
          {live === "idle" ? "Publish site" : live === "loading" ? "Publishing…" : "Published"}
        </button>
      </div>
      <style>{`@keyframes bsspin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
