"use client";

// Quota Warning — single file, no dependencies besides React 18+.
// Copy this file into your app as components/quota-warning.tsx and render <QuotaWarning />.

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

const Ico = ({ d, s = 12, w = 2 }: { d: string; s?: number; w?: number }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0, display: "block" }}>
    <path d={d} />
  </svg>
);
const CHECK = "M5 12.5l4.5 4.5L19 7.5";
const XMARK = "M6 6l12 12M18 6L6 18";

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
            <span style={{ width: 20, height: 20, borderRadius: 6, background: `${c}22`, color: c, display: "grid", placeItems: "center", flexShrink: 0 }}>
              <Ico d={level === "ok" ? CHECK : "M12 6v8M12 18h.01"} s={12} />
            </span>
            <div style={{ fontSize: 12, fontWeight: 600 }}>{title}</div>
            {level !== "bad" && (
              <button aria-label="Dismiss warning" onClick={() => setDismissed(true)} style={{ marginLeft: "auto", border: 0, background: "transparent", color: t.muted, cursor: "pointer", padding: 0, display: "grid", placeItems: "center" }}>
                <Ico d={XMARK} s={13} />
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
            <span>resets Dec 1, in 2 days</span>
          </div>

          {!upgraded && (
            <div style={{ display: "flex", gap: 7, marginTop: 12 }}>
              <button
                onClick={() => setUpgraded(true)}
                style={{ flex: 1, height: 30, border: 0, borderRadius: 8, background: t.ink, color: t.bg, fontSize: 11.5, fontWeight: 550, fontFamily: "inherit", cursor: "pointer" }}
              >
                Upgrade to Scale (200k)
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
