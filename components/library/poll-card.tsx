"use client";

// Poll Card — single file, no dependencies besides React 18+.
// Copy this file into your app as components/poll-card.tsx and render <PollCard />.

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

type Option = { label: string; votes: number };
const BASE: Option[] = [
  { label: "Dark mode by default", votes: 412 },
  { label: "Keyboard shortcuts", votes: 286 },
  { label: "Offline support", votes: 168 },
];

export default function PollCard({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [voted, setVoted] = useState<number | null>(null);
  const opts = BASE.map((o, i) => ({ ...o, votes: o.votes + (voted === i ? 1 : 0) }));
  const total = opts.reduce((s, o) => s + o.votes, 0);
  const max = Math.max(...opts.map((o) => o.votes));
  const pct = (v: number) => Math.round((v / (total || 1)) * 100);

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
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ width: 22, height: 22, borderRadius: 999, background: "hsl(226 52% 52%)", color: "#fff", display: "grid", placeItems: "center", fontSize: 8.5, fontWeight: 700 }}>MR</span>
        <span style={{ fontSize: 10.5, color: t.muted }}>Poll by Mara Reyes</span>
        <span style={{ marginLeft: "auto", fontSize: 10.5, color: t.ok, display: "flex", alignItems: "center", gap: 5 }}>
          <span style={{ width: 6, height: 6, borderRadius: 999, background: t.ok }} />
          Open for 2 more days
        </span>
      </div>

      <div style={{ fontSize: 14.5, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 11, lineHeight: 1.3 }}>What should we build next quarter?</div>

      <div style={{ display: "grid", gap: 7, marginTop: 13 }}>
        {opts.map((o, i) => {
          const mine = voted === i;
          const lead = voted !== null && o.votes === max;
          return (
            <button
              key={o.label}
              onClick={() => setVoted(voted === i ? null : i)}
              aria-label={`Vote for ${o.label}`}
              aria-pressed={mine}
              style={{
                all: "unset",
                boxSizing: "border-box",
                position: "relative",
                overflow: "hidden",
                height: 36,
                borderRadius: 9,
                border: `1px solid ${mine ? t.accent : t.line}`,
                background: t.panel,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                padding: "0 11px",
                gap: 8,
              }}
            >
              <span
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: voted === null ? "0%" : `${pct(o.votes)}%`,
                  background: mine ? `${t.accent}26` : `${t.muted}1f`,
                  transition: "width 0.5s cubic-bezier(.2,.9,.25,1)",
                }}
              />
              <span style={{ position: "relative", width: 13, height: 13, borderRadius: 999, border: `1.5px solid ${mine ? t.accent : t.muted}`, display: "grid", placeItems: "center", flexShrink: 0 }}>
                {mine && <span style={{ width: 7, height: 7, borderRadius: 999, background: t.accent }} />}
              </span>
              <span style={{ position: "relative", fontSize: 11.5, fontWeight: mine || lead ? 600 : 460 }}>{o.label}</span>
              {voted !== null && (
                <span style={{ position: "relative", marginLeft: "auto", fontSize: 11, fontWeight: 600, fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: mine ? t.accent : t.ink2 }}>{pct(o.votes)}%</span>
              )}
            </button>
          );
        })}
      </div>

      <div style={{ display: "flex", marginTop: 11, fontSize: 10.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
        <span>{total.toLocaleString()} votes</span>
        <span style={{ marginLeft: "auto" }}>{voted === null ? "Vote to see results" : "Tap your choice again to undo"}</span>
      </div>
    </div>
  );
}
