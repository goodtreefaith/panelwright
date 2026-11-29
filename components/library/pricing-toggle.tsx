"use client";

// Pricing Toggle — single file, no dependencies besides React 18+.
// Copy this file into your app as components/pricing-toggle.tsx and render <PricingToggle />.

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

type Plan = { name: string; monthly: number; blurb: string };

const PLANS: Plan[] = [
  { name: "Starter", monthly: 9, blurb: "1 workspace · 5 seats" },
  { name: "Team", monthly: 24, blurb: "Unlimited workspaces · SSO" },
];
const DISCOUNT = 0.2;
const FEATURES: string[] = ["Unlimited projects", "90-day version history", "Priority support"];

export default function PricingToggle({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [annual, setAnnual] = useState(true);
  const [plan, setPlan] = useState(1);

  const p = PLANS[plan];
  const price = annual ? p.monthly * (1 - DISCOUNT) : p.monthly;
  const yearly = price * 12;
  const saved = p.monthly * 12 - yearly;

  const seg = (on: boolean) => ({
    position: "relative" as const,
    zIndex: 1,
    flex: 1,
    height: 32,
    border: "none",
    background: "transparent",
    color: on ? t.ink : t.muted,
    fontSize: 12,
    fontWeight: 550,
    cursor: "pointer",
    fontFamily: "inherit",
    transition: "color 0.2s ease",
  });

  return (
    <div
      style={{
        width: 344,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div
          role="switch"
          aria-checked={annual}
          aria-label="Billing period"
          tabIndex={0}
          onClick={() => setAnnual((a) => !a)}
          onKeyDown={(e) => {
            if (e.key === " " || e.key === "Enter") {
              e.preventDefault();
              setAnnual((a) => !a);
            }
          }}
          style={{ position: "relative", flex: 1, display: "flex", padding: 3, borderRadius: 10, background: t.panel, border: `1px solid ${t.line}`, outline: "none", cursor: "pointer" }}
        >
          <div
            style={{
              position: "absolute",
              top: 3,
              bottom: 3,
              left: 3,
              width: "calc(50% - 3px)",
              borderRadius: 7,
              background: t.bg,
              boxShadow: `0 1px 3px rgba(0,0,0,.14), 0 0 0 1px ${t.line}`,
              transform: annual ? "translateX(100%)" : "translateX(0)",
              transition: "transform 0.25s cubic-bezier(.3,1.3,.5,1)",
            }}
          />
          <button aria-label="Bill monthly" tabIndex={-1} onClick={(e) => { e.stopPropagation(); setAnnual(false); }} style={seg(!annual)}>
            Monthly
          </button>
          <button aria-label="Bill annually" tabIndex={-1} onClick={(e) => { e.stopPropagation(); setAnnual(true); }} style={seg(annual)}>
            Annual
          </button>
        </div>
        <span
          style={{
            padding: "4px 8px",
            borderRadius: 999,
            background: annual ? `${t.ok}22` : t.panel,
            color: annual ? t.ok : t.muted,
            fontSize: 10.5,
            fontWeight: 600,
            fontFamily: "ui-monospace, monospace",
            whiteSpace: "nowrap",
            transition: "background 0.2s ease, color 0.2s ease",
          }}
        >
          Save 20%
        </span>
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
        {PLANS.map((pl, i) => (
          <button
            key={pl.name}
            aria-label={`${pl.name} plan`}
            aria-pressed={plan === i}
            onClick={() => setPlan(i)}
            style={{
              flex: 1,
              textAlign: "left",
              padding: "8px 10px",
              borderRadius: 10,
              border: `1px solid ${plan === i ? t.accent : t.line}`,
              background: plan === i ? `${t.accent}12` : "transparent",
              color: t.ink,
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            <div style={{ fontSize: 12, fontWeight: 600 }}>{pl.name}</div>
            <div style={{ fontSize: 10, color: t.muted, marginTop: 1 }}>{pl.blurb}</div>
          </button>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 5, marginTop: 16 }}>
        <span style={{ fontSize: 38, fontWeight: 600, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
          ${price % 1 === 0 ? price.toFixed(0) : price.toFixed(2)}
        </span>
        <span style={{ fontSize: 12, color: t.muted }}>/ seat / month</span>
        {annual && (
          <span style={{ marginLeft: "auto", fontSize: 12, color: t.muted, textDecoration: "line-through", fontFamily: "ui-monospace, monospace", fontVariantNumeric: "tabular-nums" }}>
            ${p.monthly}
          </span>
        )}
      </div>
      <div style={{ marginTop: 4, fontSize: 10.5, color: annual ? t.ok : t.muted, fontFamily: "ui-monospace, monospace", fontVariantNumeric: "tabular-nums" }}>
        {annual ? `Billed $${yearly.toFixed(2)} yearly · you save $${saved.toFixed(2)}` : "Billed monthly · cancel any time"}
      </div>

      <div style={{ display: "grid", gap: 6, marginTop: 14, paddingTop: 12, borderTop: `1px solid ${t.line}` }}>
        {FEATURES.map((f) => (
          <div key={f} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 11.5, color: t.ink2 }}>
            <svg width="12" height="12" viewBox="0 0 12 12" style={{ color: t.ok, flexShrink: 0 }}>
              <path d="M2.5 6.3 L5 8.8 L9.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {f}
          </div>
        ))}
      </div>
    </div>
  );
}
