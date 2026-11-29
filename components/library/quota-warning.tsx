"use client";

// Quota Warning — single file, no dependencies besides React 18+.
// Copy this file into your app as components/quota-warning.tsx and render <QuotaWarning />.

import { useState } from "react";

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

const LIMIT = 50000;

export default function QuotaWarning({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [used, setUsed] = useState(44800);
  const [upgraded, setUpgraded] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  const limit = upgraded ? LIMIT * 4 : LIMIT;
  const pct = Math.min(100, (used / (limit || 1)) * 100);
  const level = pct >= 100 ? "bad" : pct >= 80 ? "warn" : "ok";
  const c = level === "bad" ? t.bad : level === "warn" ? t.warn : t.ok;
  const remaining = Math.max(0, limit - used);

  const title =
    level === "bad"
      ? "You've hit your monthly limit"
      : level === "warn"
        ? `You've used ${Math.round(pct)}% of your API calls`
        : upgraded
          ? "Scale plan active"
          : "Usage looks healthy";

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      {!dismissed || level === "bad" ? (
        <div style={{ background: `${c}10`, border: `1px solid ${c}40`, borderRadius: 11, padding: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 20, height: 20, borderRadius: 6, background: `${c}22`, color: c, display: "grid", placeItems: "center", fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
              {level === "ok" ? "✓" : "!"}
            </span>
            <div style={{ fontSize: 12, fontWeight: 600 }}>{title}</div>
            {level !== "bad" && (
              <button aria-label="Dismiss warning" onClick={() => setDismissed(true)} style={{ marginLeft: "auto", border: 0, background: "transparent", color: t.muted, cursor: "pointer", fontSize: 14, lineHeight: 1, padding: 0 }}>
                ×
              </button>
            )}
          </div>

          <div style={{ display: "flex", alignItems: "baseline", marginTop: 12, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
            <span style={{ fontSize: 20, fontWeight: 600, color: t.ink }}>{used.toLocaleString()}</span>
            <span style={{ fontSize: 11, color: t.muted, marginLeft: 5 }}>/ {limit.toLocaleString()} calls</span>
            <span style={{ marginLeft: "auto", fontSize: 11, color: c, fontWeight: 600 }}>{pct.toFixed(1)}%</span>
          </div>

          <div style={{ position: "relative", height: 6, borderRadius: 999, background: t.line, marginTop: 8, overflow: "hidden" }}>
            <div style={{ width: `${pct}%`, height: "100%", background: c, borderRadius: 999, transition: "width .35s ease, background .2s ease" }} />
            <span style={{ position: "absolute", left: "80%", top: 0, bottom: 0, width: 1, background: t.bg, opacity: 0.8 }} />
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 10, color: t.muted, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
            <span>{remaining.toLocaleString()} left</span>
            <span>resets Dec 1 · 2 days</span>
          </div>

          {!upgraded && (
            <div style={{ display: "flex", gap: 7, marginTop: 12 }}>
              <button
                onClick={() => setUpgraded(true)}
                style={{ flex: 1, height: 30, border: 0, borderRadius: 8, background: t.ink, color: t.bg, fontSize: 11.5, fontWeight: 550, fontFamily: "inherit", cursor: "pointer" }}
              >
                Upgrade to Scale · 200k
              </button>
              <button style={{ height: 30, padding: "0 12px", borderRadius: 8, border: `1px solid ${t.line}`, background: "transparent", color: t.ink2, fontSize: 11, fontFamily: "inherit", cursor: "pointer" }}>
                Usage
              </button>
            </div>
          )}
        </div>
      ) : (
        <div style={{ padding: "10px 0", textAlign: "center", fontSize: 11, color: t.muted, fontFamily: MONO }}>
          warning dismissed ·{" "}
          <button onClick={() => setDismissed(false)} style={{ border: 0, background: "transparent", color: t.accent, cursor: "pointer", font: "inherit" }}>
            show
          </button>
        </div>
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12 }}>
        <span style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Simulate</span>
        <input
          type="range"
          min={20000}
          max={limit}
          step={500}
          value={Math.min(used, limit)}
          aria-label="Simulated API call usage"
          onChange={(e) => setUsed(Number(e.target.value))}
          style={{ flex: 1, accentColor: t.accent, margin: 0 }}
        />
      </div>
    </div>
  );
}
