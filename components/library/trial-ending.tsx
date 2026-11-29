"use client";

// Trial Ending — single file, no dependencies besides React 18+.
// Copy this file into your app as components/trial-ending.tsx and render <TrialEnding />.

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

const TOTAL = 14;
const PLANS: { id: string; name: string; price: number; seats: string }[] = [
  { id: "team", name: "Team", price: 24, seats: "up to 10 seats" },
  { id: "business", name: "Business", price: 48, seats: "unlimited seats" },
];

export default function TrialEnding({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [left, setLeft] = useState(3);
  const [plan, setPlan] = useState("team");
  const [yearly, setYearly] = useState(true);
  const [done, setDone] = useState(false);

  const urgent = left <= 3;
  const c = left === 0 ? t.bad : urgent ? t.warn : t.accent;
  const sel = PLANS.find((p) => p.id === plan) ?? PLANS[0];
  const price = yearly ? Math.round(sel.price * 0.8) : sel.price;
  const R = 26;
  const C = 2 * Math.PI * R;
  const frac = Math.max(0, Math.min(1, left / TOTAL));

  if (done) {
    return (
      <div
        style={{
          width: 340,
          background: t.bg,
          border: `1px solid ${t.line}`,
          borderRadius: 14,
          padding: "26px 16px",
          textAlign: "center",
          color: t.ink,
          fontFamily: SANS,
          boxSizing: "border-box",
        }}
      >
        <div style={{ width: 34, height: 34, borderRadius: 999, background: `${t.ok}1c`, color: t.ok, display: "grid", placeItems: "center", margin: "0 auto" }}><Ico d={CHECK} s={16} /></div>
        <div style={{ fontSize: 14, fontWeight: 600, marginTop: 10 }}>Welcome to {sel.name}</div>
        <div style={{ fontSize: 11, color: t.muted, marginTop: 3 }}>
          ${price}/seat, billed {yearly ? "yearly" : "monthly"}
        </div>
        <button onClick={() => setDone(false)} style={{ marginTop: 12, border: 0, background: "transparent", color: t.accent, fontFamily: MONO, fontSize: 10.5, cursor: "pointer" }}>
          reset demo
        </button>
      </div>
    );
  }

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
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ position: "relative", width: 64, height: 64, flexShrink: 0 }}>
          <svg width="64" height="64" viewBox="0 0 64 64" style={{ transform: "rotate(-90deg)" }}>
            <circle cx="32" cy="32" r={R} fill="none" stroke={t.line} strokeWidth="5" />
            <circle
              cx="32"
              cy="32"
              r={R}
              fill="none"
              stroke={c}
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={C}
              strokeDashoffset={C * (1 - frac)}
              style={{ transition: "stroke-dashoffset .4s ease, stroke .2s ease" }}
            />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontSize: 20, fontWeight: 600, fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: c }}>
            {left}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-0.01em" }}>
            {left === 0 ? "Your trial has ended" : `${left} day${left === 1 ? "" : "s"} left in your trial`}
          </div>
          <div style={{ fontSize: 10.5, color: t.muted, marginTop: 3, lineHeight: 1.45 }}>
            Team trial ends Dec 12. Projects stay read-only after that.
          </div>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 14 }}>
        <span style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Choose plan</span>
        <button
          role="switch"
          aria-checked={yearly}
          aria-label="Bill yearly"
          onClick={() => setYearly((y) => !y)}
          style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6, border: 0, background: "transparent", cursor: "pointer", color: t.ink2, fontSize: 10, fontFamily: MONO, padding: 0 }}
        >
          yearly −20%
          <span style={{ width: 24, height: 14, borderRadius: 999, background: yearly ? t.ok : t.line, position: "relative", transition: "background .15s" }}>
            <span style={{ position: "absolute", top: 2, left: yearly ? 12 : 2, width: 10, height: 10, borderRadius: 999, background: "#fff", transition: "left .15s" }} />
          </span>
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 7, marginTop: 8 }}>
        {PLANS.map((p) => {
          const on = p.id === plan;
          const pr = yearly ? Math.round(p.price * 0.8) : p.price;
          return (
            <button
              key={p.id}
              aria-label={`Select ${p.name} plan`}
              onClick={() => setPlan(p.id)}
              style={{
                textAlign: "left",
                padding: "9px 10px",
                borderRadius: 9,
                border: `1px solid ${on ? t.ink : t.line}`,
                background: on ? t.panel : "transparent",
                cursor: "pointer",
                fontFamily: "inherit",
                color: t.ink,
              }}
            >
              <div style={{ fontSize: 11.5, fontWeight: 600 }}>{p.name}</div>
              <div style={{ fontSize: 15, fontWeight: 600, fontFamily: MONO, fontVariantNumeric: "tabular-nums", marginTop: 3 }}>
                ${pr}
                <span style={{ fontSize: 9.5, color: t.muted, fontWeight: 400 }}>/seat/mo</span>
              </div>
              <div style={{ fontSize: 9.5, color: t.muted, marginTop: 1 }}>{p.seats}</div>
            </button>
          );
        })}
      </div>

      <button
        onClick={() => setDone(true)}
        style={{ marginTop: 13, width: "100%", height: 33, border: 0, borderRadius: 8, background: t.ink, color: t.bg, fontSize: 11.5, fontWeight: 550, fontFamily: "inherit", cursor: "pointer" }}
      >
        Upgrade to {sel.name}
      </button>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 9.5, color: t.muted, fontFamily: MONO }}>
        <span>no card charged today</span>
        <button
          aria-label="Simulate one day passing"
          onClick={() => setLeft((l) => (l === 0 ? 3 : l - 1))}
          style={{ border: 0, background: "transparent", color: t.muted, fontFamily: "inherit", fontSize: "inherit", cursor: "pointer", padding: 0 }}
        >
          skip a day
        </button>
      </div>
    </div>
  );
}
