"use client";

// Pricing Toggle — single file, no dependencies besides React 18+.
// Copy this file into your app as components/pricing-toggle.tsx and render <PricingToggle />.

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

const PLANS = [
  { id: "starter", name: "Starter", detail: "1 project · community support", monthly: 0, yearly: 0, unit: "forever", free: true, popular: false },
  { id: "pro", name: "Pro", detail: "Unlimited projects · priority support", monthly: 12, yearly: 9.6, unit: "seat / month", free: false, popular: true },
  { id: "team", name: "Team", detail: "SSO · audit log · roles", monthly: 24, yearly: 19.2, unit: "seat / month", free: false, popular: false },
] as const;

type PlanId = (typeof PLANS)[number]["id"];

function usd(n: number, cents: boolean) {
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  });
}

export default function PricingToggle({
  theme = "dark",
  accent = { h: 259, s: 0.62, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [yearly, setYearly] = useState(true);
  const [seats, setSeats] = useState(5);
  const [plan, setPlan] = useState<PlanId>("pro");
  const [armed, setArmed] = useState(false);

  const chosen = PLANS.find((p) => p.id === plan) ?? PLANS[1];
  const per = yearly ? chosen.yearly : chosen.monthly;
  const total = chosen.free ? 0 : per * seats * (yearly ? 12 : 1);
  const save = chosen.free ? 0 : (chosen.monthly - chosen.yearly) * seats * 12;

  const step = (d: number) => setSeats((n) => Math.min(99, Math.max(1, n + d)));

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
        position: "relative",
        overflow: "hidden",
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
      }}
    >
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinejoin="round" aria-hidden>
          <path d="M3 8 12 3l9 5-9 4-9-4Z" />
          <path d="M8 10.5V16l4 2 4-2v-5.5" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Choose a plan</span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8, marginTop: 14 }}>
        <span style={{ fontSize: 12, color: yearly ? t.muted : t.ink }}>Monthly</span>
        <button
          type="button"
          role="switch"
          aria-checked={yearly}
          aria-label="Bill yearly"
          onClick={() => setYearly((v) => !v)}
          style={{
            width: 40,
            height: 24,
            borderRadius: 999,
            border: 0,
            padding: 2,
            cursor: "pointer",
            background: yearly ? t.accent : t.raised,
            boxShadow: yearly ? t.accentGlow : `inset 0 0 0 1px ${t.line}`,
          }}
        >
          <span
            style={{
              display: "block",
              width: 20,
              height: 20,
              borderRadius: "50%",
              background: "#fff",
              transform: yearly ? "translateX(16px)" : "translateX(0)",
              transition: "transform .16s ease",
              boxShadow: "0 1px 2px rgba(0,0,0,0.35)",
            }}
          />
        </button>
        <span style={{ fontSize: 12, color: yearly ? t.ink : t.muted }}>Yearly</span>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            marginLeft: 2,
            padding: "3px 8px",
            borderRadius: 999,
            background: t.dark ? "rgba(61,220,151,0.14)" : "rgba(18,133,90,0.12)",
            color: t.ok,
            fontSize: 10,
            fontWeight: 650,
          }}
        >
          <svg width="10" height="10" viewBox="0 0 24 24" fill={t.ok} aria-hidden>
            <path d="M12 2 9.5 9H3l5.2 3.8L6.2 20 12 16.2 17.8 20l-2-7.2L21 9h-6.5L12 2Z" />
          </svg>
          Save 20%
        </span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8, marginTop: 12 }}>
        <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>SEATS</span>
        <div style={{ display: "flex", alignItems: "center", gap: 2, padding: 2, borderRadius: 8, background: t.raised, border: `1px solid ${t.line}` }}>
          <button type="button" aria-label="Remove a seat" onClick={() => step(-1)} style={stepBtn}>−</button>
          <span style={{ minWidth: 18, textAlign: "center", fontFamily: MONO, fontSize: 12, fontVariantNumeric: "tabular-nums" }}>{seats}</span>
          <button type="button" aria-label="Add a seat" onClick={() => step(1)} style={stepBtn}>+</button>
        </div>
      </div>

      <div role="radiogroup" aria-label="Plan" style={{ position: "relative", display: "grid", gap: 8, marginTop: 12 }}>
        {PLANS.map((p) => {
          const on = plan === p.id;
          const show = yearly ? p.yearly : p.monthly;
          return (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={p.name}
              onClick={() => {
                setPlan(p.id);
                setArmed(false);
              }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                textAlign: "left",
                width: "100%",
                padding: "10px 12px",
                borderRadius: 12,
                cursor: "pointer",
                font: "inherit",
                color: t.ink,
                background: on ? t.accentSoft : t.dark ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.02)",
                border: `1px solid ${on ? t.accent : t.line}`,
                boxShadow: on ? t.accentGlow : "none",
              }}
            >
              <span
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: "50%",
                  flex: "none",
                  display: "grid",
                  placeItems: "center",
                  boxShadow: `inset 0 0 0 1.6px ${on ? t.accent : t.muted}`,
                }}
              >
                {on && <span style={{ width: 8, height: 8, borderRadius: "50%", background: t.accent }} />}
              </span>
              <span style={{ minWidth: 0, flex: 1 }}>
                <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontSize: 13, fontWeight: 640 }}>{p.name}</span>
                  {p.popular && (
                    <span style={{ fontSize: 8, letterSpacing: "0.08em", fontWeight: 700, color: t.accent, background: t.dark ? "rgba(0,0,0,0.28)" : "#fff", border: `1px solid ${t.accent}`, borderRadius: 999, padding: "1px 5px" }}>
                      POPULAR
                    </span>
                  )}
                </span>
                <span style={{ display: "block", marginTop: 2, fontSize: 10.5, color: t.muted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {p.detail}
                </span>
              </span>
              <span style={{ textAlign: "right", flex: "none" }}>
                <span style={{ display: "block", fontSize: 16, fontWeight: 650, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
                  {p.free ? "Free" : usd(show, true)}
                </span>
                <span style={{ display: "block", fontSize: 9.5, color: t.muted }}>{p.unit}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 10, marginTop: 14, paddingTop: 12, borderTop: `1px solid ${t.line}` }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
            <span style={{ fontSize: 26, fontWeight: 640, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{usd(total, false)}</span>
            <span style={{ fontSize: 11, color: t.muted }}>/ {yearly ? "year" : "month"}</span>
          </div>
          <div style={{ marginTop: 2, fontSize: 11, color: yearly && save > 0 ? t.ok : t.muted }}>
            {yearly && save > 0 ? `You save ${usd(save, false)} a year` : chosen.free ? "No card required" : "Billed monthly"}
          </div>
        </div>
        <button
          type="button"
          aria-label={armed ? `Continuing with ${chosen.name}` : "Continue"}
          onClick={() => setArmed(true)}
          style={{
            border: 0,
            borderRadius: 12,
            padding: "12px 18px",
            background: t.accent,
            color: "#141414",
            font: "inherit",
            fontSize: 13,
            fontWeight: 680,
            cursor: "pointer",
            boxShadow: t.accentGlow,
            flex: "none",
          }}
        >
          {armed ? "Continuing" : "Continue"}
        </button>
      </div>
    </div>
  );
}

const stepBtn = {
  width: 22,
  height: 22,
  border: 0,
  borderRadius: 6,
  background: "transparent",
  color: "inherit",
  fontSize: 14,
  cursor: "pointer",
  fontFamily: "inherit",
  lineHeight: 1,
} as const;
