"use client";

// Quota Dots — single file, no dependencies besides React 18+.
// Copy this file into your app as components/quota-dots.tsx and render <QuotaDots />.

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

const RESOURCES: { key: string; label: string; used: number; limit: number; unit: string }[] = [
  { key: "api", label: "API calls", used: 6.2, limit: 10, unit: "M" },
  { key: "seats", label: "Seats", used: 38, limit: 50, unit: "" },
  { key: "storage", label: "Storage", used: 91, limit: 100, unit: " GB" },
];

export default function QuotaDots({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [key, setKey] = useState<string>("api");
  const [hover, setHover] = useState<number | null>(null);

  const r = RESOURCES.find((x) => x.key === key) ?? RESOURCES[0];
  const filled = Math.round((r.used / (r.limit || 1)) * 100);
  const remaining = r.limit - r.used;
  const color = filled >= 90 ? t.bad : filled >= 75 ? t.warn : t.accent;
  const days = 11;
  const dailyBurn = r.used / 19;
  const runOut = dailyBurn > 0 ? Math.floor(remaining / dailyBurn) : days;

  const fmt = (n: number) => (Number.isInteger(n) ? n.toString() : n.toFixed(1));

  return (
    <div
      style={{
        width: 320,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>
            Plan quota · resets in {days}d
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 4 }}>
            <span style={{ fontSize: 27, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", color }}>
              {filled}%
            </span>
            <span style={{ fontSize: 11.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
              {fmt(r.used)}
              {r.unit} of {fmt(r.limit)}
              {r.unit}
            </span>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 4, marginTop: 12 }}>
        {RESOURCES.map((x) => (
          <button
            key={x.key}
            aria-label={`Show ${x.label} quota`}
            onClick={() => setKey(x.key)}
            style={{
              border: `1px solid ${key === x.key ? t.ink2 : t.line}`,
              background: key === x.key ? t.panel : "transparent",
              color: key === x.key ? t.ink : t.muted,
              borderRadius: 999,
              padding: "3px 9px",
              fontSize: 10.5,
              cursor: "pointer",
            }}
          >
            {x.label}
          </button>
        ))}
      </div>

      <div
        role="img"
        aria-label={`${filled} of 100 dots filled`}
        style={{ display: "grid", gridTemplateColumns: "repeat(20, 1fr)", gap: 5, marginTop: 16 }}
      >
        {Array.from({ length: 100 }, (_, i) => {
          const on = i < filled;
          const active = hover !== null && i <= hover;
          return (
            <span
              key={i}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              style={{
                aspectRatio: "1 / 1",
                borderRadius: 999,
                background: on ? color : t.line,
                opacity: on ? (hover !== null && !active ? 0.35 : 1) : hover !== null && active ? 0.6 : 0.7,
                transform: hover === i ? "scale(1.5)" : "none",
                transition: "opacity .12s ease, transform .12s ease, background .2s ease",
              }}
            />
          );
        })}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          marginTop: 14,
          paddingTop: 11,
          borderTop: `1px solid ${t.line}`,
          fontSize: 10.5,
          color: t.muted,
        }}
      >
        <span>
          <b style={{ color: t.ink2, fontWeight: 550, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
            {fmt(Math.max(remaining, 0))}
            {r.unit}
          </b>{" "}
          left
        </span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, color: runOut < days ? t.warn : t.ok, fontVariantNumeric: "tabular-nums" }}>
          {runOut < days ? `runs out in ~${runOut}d` : "on pace"}
        </span>
      </div>
    </div>
  );
}
