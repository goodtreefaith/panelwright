"use client";

// Customer Health — single file, no dependencies besides React 18+.
// Copy this file into your app as components/customer-health.tsx and render <CustomerHealth />.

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

type Tier = "healthy" | "neutral" | "risk";

const SEGMENTS: Record<string, { label: string; counts: Record<Tier, number>; mrr: Record<Tier, number> }> = {
  all: { label: "All", counts: { healthy: 612, neutral: 241, risk: 87 }, mrr: { healthy: 164.2, neutral: 48.9, risk: 15.3 } },
  smb: { label: "SMB", counts: { healthy: 408, neutral: 172, risk: 71 }, mrr: { healthy: 41.8, neutral: 16.4, risk: 6.1 } },
  ent: { label: "Enterprise", counts: { healthy: 38, neutral: 11, risk: 4 }, mrr: { healthy: 78.6, neutral: 19.2, risk: 5.7 } },
};

export default function CustomerHealth({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [seg, setSeg] = useState<"all" | "smb" | "ent">("all");
  const [hover, setHover] = useState<Tier | null>(null);

  const s = SEGMENTS[seg];
  const tiers: { key: Tier; label: string; color: string; range: string }[] = [
    { key: "healthy", label: "Healthy", color: t.ok, range: "80–100" },
    { key: "neutral", label: "Neutral", color: t.warn, range: "50–79" },
    { key: "risk", label: "At risk", color: t.bad, range: "0–49" },
  ];
  const total = tiers.reduce((a, x) => a + s.counts[x.key], 0);
  const totalMrr = tiers.reduce((a, x) => a + s.mrr[x.key], 0);
  const avg = Math.round(
    (s.counts.healthy * 88 + s.counts.neutral * 64 + s.counts.risk * 31) / (total || 1),
  );
  const riskShare = (s.counts.risk / (total || 1)) * 100;

  return (
    <div
      style={{
        width: 348,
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
            Customer health
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 7, marginTop: 4 }}>
            <span style={{ fontSize: 27, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{avg}</span>
            <span style={{ fontSize: 11.5, color: t.muted }}>avg score · {total.toLocaleString()} accounts</span>
          </div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 2, background: t.panel, padding: 2, borderRadius: 7 }}>
          {(Object.keys(SEGMENTS) as ("all" | "smb" | "ent")[]).map((k) => (
            <button
              key={k}
              aria-label={`Show ${SEGMENTS[k].label} accounts`}
              onClick={() => setSeg(k)}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 7px",
                fontSize: 10,
                fontFamily: MONO,
                cursor: "pointer",
                background: seg === k ? t.bg : "transparent",
                color: seg === k ? t.ink : t.muted,
                boxShadow: seg === k ? "0 1px 2px rgba(0,0,0,.08)" : "none",
              }}
            >
              {k === "ent" ? "Ent" : SEGMENTS[k].label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", height: 14, borderRadius: 999, overflow: "hidden", gap: 2, marginTop: 16 }}>
        {tiers.map((x) => (
          <div
            key={x.key}
            onMouseEnter={() => setHover(x.key)}
            onMouseLeave={() => setHover(null)}
            style={{
              width: `${(s.counts[x.key] / (total || 1)) * 100}%`,
              background: x.color,
              opacity: hover && hover !== x.key ? 0.35 : 0.9,
              transition: "width .35s ease, opacity .15s ease",
            }}
          />
        ))}
      </div>

      <div style={{ display: "grid", gap: 4, marginTop: 14 }}>
        {tiers.map((x) => {
          const n = s.counts[x.key];
          const active = hover === x.key;
          return (
            <div
              key={x.key}
              onMouseEnter={() => setHover(x.key)}
              onMouseLeave={() => setHover(null)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "6px 8px",
                borderRadius: 8,
                background: active ? t.panel : "transparent",
                transition: "background .12s ease",
              }}
            >
              <span style={{ width: 8, height: 8, borderRadius: 2.5, background: x.color }} />
              <span style={{ fontSize: 11.5, color: t.ink2, width: 54 }}>{x.label}</span>
              <span style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted }}>{x.range}</span>
              <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 11.5, fontWeight: 600, color: t.ink, fontVariantNumeric: "tabular-nums" }}>
                {n.toLocaleString()}
              </span>
              <span style={{ width: 40, textAlign: "right", fontFamily: MONO, fontSize: 10.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
                {((n / (total || 1)) * 100).toFixed(0)}%
              </span>
              <span style={{ width: 50, textAlign: "right", fontFamily: MONO, fontSize: 10.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
                ${s.mrr[x.key].toFixed(1)}k
              </span>
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", marginTop: 12, paddingTop: 11, borderTop: `1px solid ${t.line}`, fontSize: 10.5, color: t.muted }}>
        <span>
          <b style={{ color: t.bad, fontWeight: 600, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{riskShare.toFixed(1)}%</b> of accounts at risk
        </span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>${totalMrr.toFixed(1)}k MRR</span>
      </div>
    </div>
  );
}
