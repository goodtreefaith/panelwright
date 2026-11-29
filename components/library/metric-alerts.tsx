"use client";

// Metric Alerts — single file, no dependencies besides React 18+.
// Copy this file into your app as components/metric-alerts.tsx and render <MetricAlerts />.

import { useState } from "react";

type Accent = { h: number; s: number; v: number };

function kit(theme: "light" | "dark", a: Accent) {
  const A = (l: number, s = a.s * 100) => `hsl(${a.h} ${s}% ${l}%)`;
  const dark = theme === "dark";
  return {
    dark,
    bg: dark ? "#181818" : "#ffffff",
    raised: dark ? "#202020" : "#f6f6f5",
    sunken: dark ? "#141414" : "#fafafa",
    ink: dark ? "#f5f5f4" : "#101010",
    ink2: dark ? "#a3a3a1" : "#4a4a48",
    muted: dark ? "#6f6f6d" : "#8a8a86",
    line: dark ? "rgba(255,255,255,0.075)" : "rgba(0,0,0,0.085)",
    lineStrong: dark ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.16)",
    accent: A(dark ? 66 : 46),
    accentSoft: A(dark ? 22 : 92),
    accentGlow: `0 0 20px ${A(62)}55`,
    ok: dark ? "#3ddc97" : "#12855a",
    warn: dark ? "#f0b354" : "#a86a10",
    bad: dark ? "#f2705f" : "#bf4132",
  };
}

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

type Rule = {
  id: string;
  name: string;
  value: number;
  dir: "above" | "below";
  threshold: number;
  step: number;
  scale: number;
  format: (n: number) => string;
};

const RULES: Rule[] = [
  { id: "errors", name: "Error rate", value: 1.7, dir: "above", threshold: 2, step: 0.1, scale: 4, format: (n) => `${n.toFixed(1)}%` },
  { id: "signups", name: "Signups / hour", value: 37, dir: "below", threshold: 40, step: 1, scale: 80, format: (n) => `${Math.round(n)}` },
  { id: "latency", name: "p95 latency", value: 690, dir: "above", threshold: 800, step: 10, scale: 1200, format: (n) => `${Math.round(n)} ms` },
  { id: "checkout", name: "Checkout conv.", value: 3.6, dir: "below", threshold: 2.5, step: 0.1, scale: 8, format: (n) => `${n.toFixed(1)}%` },
];

export default function MetricAlerts({
  theme = "dark",
  accent = { h: 15, s: 0.71, v: 0.98 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [thresholds, setThresholds] = useState<Record<string, number>>(() =>
    Object.fromEntries(RULES.map((r) => [r.id, r.threshold])),
  );
  const [muted, setMuted] = useState<Record<string, boolean>>({});

  const firingOf = (rule: Rule) => {
    const limit = thresholds[rule.id] ?? rule.threshold;
    const breached = rule.dir === "above" ? rule.value > limit : rule.value < limit;
    return breached && !muted[rule.id];
  };
  const firing = RULES.filter(firingOf);

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 15,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {t.dark && (
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(100% 40% at 70% -10%, ${t.accent}18, transparent 55%), radial-gradient(90% 40% at 50% 120%, ${t.accent}16, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
            <path d="M6 16V10a6 6 0 1 1 12 0v6l1.5 2H4.5L6 16z" strokeLinejoin="round" />
            <path d="M10 19a2 2 0 0 0 4 0" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Alerts</span>
          <span
            style={{
              marginLeft: "auto",
              fontSize: 10,
              fontWeight: 650,
              color: firing.length ? t.accent : t.ok,
              background: firing.length ? t.accentSoft : "transparent",
              border: `1px solid ${firing.length ? `${t.accent}66` : t.ok}`,
              borderRadius: 999,
              padding: "3px 8px",
            }}
          >
            {firing.length ? `${firing.length} firing` : "All clear"}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 12 }}>
          <span style={{ fontSize: 32, fontWeight: 640, letterSpacing: "-0.04em", color: firing.length ? t.accent : t.ink, fontVariantNumeric: "tabular-nums" }}>
            {firing.length}
          </span>
          <span style={{ fontSize: 12.5, color: t.ink2 }}>of {RULES.length} rules firing</span>
        </div>

        <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
          {RULES.map((rule) => {
            const limit = thresholds[rule.id] ?? rule.threshold;
            const hot = firingOf(rule);
            const quiet = !!muted[rule.id];
            return (
              <div
                key={rule.id}
                style={{
                  borderRadius: 12,
                  border: `1px solid ${hot ? `${t.accent}99` : t.line}`,
                  background: hot ? `${t.accent}10` : t.dark ? "rgba(255,255,255,0.025)" : t.sunken,
                  padding: "8px 10px",
                  opacity: quiet ? 0.55 : 1,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ width: 7, height: 7, borderRadius: 999, background: hot ? t.accent : t.ink2, boxShadow: hot ? t.accentGlow : "none" }} />
                  <span style={{ fontSize: 12.5, fontWeight: 600 }}>{rule.name}</span>
                  <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 13, fontWeight: 650, color: hot ? t.accent : t.ink, fontVariantNumeric: "tabular-nums" }}>
                    {rule.format(rule.value)}
                  </span>
                </div>
                <div style={{ position: "relative", height: 8, marginTop: 8, borderRadius: 4, background: t.raised }}>
                  <div
                    style={{
                      width: `${Math.min(100, (rule.value / rule.scale) * 100)}%`,
                      height: "100%",
                      borderRadius: 4,
                      background: hot ? t.accent : t.dark ? "rgba(255,255,255,0.28)" : "rgba(0,0,0,0.28)",
                      boxShadow: hot ? t.accentGlow : "none",
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      left: `${Math.min(100, (limit / rule.scale) * 100)}%`,
                      top: -3,
                      width: 2,
                      height: 14,
                      borderRadius: 1,
                      background: t.ink,
                      transform: "translateX(-1px)",
                    }}
                  />
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8 }}>
                  <span style={{ fontSize: 10.5, color: t.muted }}>When {rule.dir}</span>
                  <button type="button" aria-label={`Lower ${rule.name} threshold`} onClick={() => setThresholds((s) => ({ ...s, [rule.id]: Math.max(0, limit - rule.step) }))} style={step(t)}>
                    −
                  </button>
                  <span style={{ fontFamily: MONO, fontSize: 11, minWidth: 52, textAlign: "center", fontVariantNumeric: "tabular-nums" }}>{rule.format(limit)}</span>
                  <button type="button" aria-label={`Raise ${rule.name} threshold`} onClick={() => setThresholds((s) => ({ ...s, [rule.id]: limit + rule.step }))} style={step(t)}>
                    +
                  </button>
                  <button
                    type="button"
                    aria-pressed={quiet}
                    onClick={() => setMuted((s) => ({ ...s, [rule.id]: !s[rule.id] }))}
                    style={{
                      marginLeft: "auto",
                      border: `1px solid ${t.line}`,
                      background: "transparent",
                      color: quiet ? t.warn : t.muted,
                      borderRadius: 6,
                      padding: "2px 6px",
                      font: "inherit",
                      fontSize: 10,
                      cursor: "pointer",
                    }}
                  >
                    {quiet ? "Muted" : "Mute"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: 12, textAlign: "center", fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>
          NOTIFYING <span style={{ color: t.accent }}>#ops-alerts</span>
        </div>
      </div>
    </div>
  );
}

function step(t: { line: string; ink2: string; raised: string }) {
  return {
    width: 18,
    height: 18,
    borderRadius: 5,
    border: `1px solid ${t.line}`,
    background: t.raised,
    color: t.ink2,
    font: "inherit",
    fontSize: 12,
    lineHeight: 1,
    cursor: "pointer" as const,
    padding: 0,
  };
}
