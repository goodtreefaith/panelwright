"use client";

// Quantity Stepper — single file, no dependencies besides React 18+.
// Copy this file into your app as components/quantity-stepper.tsx and render <QuantityStepper />.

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
const MIN = 1;
const MAX = 24;
const UNIT = 18.5;

type Tier = { from: number; off: number };
const TIERS: Tier[] = [
  { from: 6, off: 0.1 },
  { from: 12, off: 0.15 },
];

const money = (n: number) => `$${n.toFixed(2)}`;

export default function QuantityStepper({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [qty, setQty] = useState(4);
  const [bump, setBump] = useState(0);

  const set = (n: number) => {
    const v = Math.max(MIN, Math.min(MAX, n));
    if (v !== qty) {
      setQty(v);
      setBump((b) => b + 1);
    }
  };

  const tier = [...TIERS].reverse().find((x) => qty >= x.from) ?? null;
  const subtotal = qty * UNIT;
  const discount = tier ? subtotal * tier.off : 0;
  const total = subtotal - discount;
  const next = TIERS.find((x) => qty < x.from) ?? null;

  const roundBtn = (disabled: boolean) =>
    ({
      width: 36,
      height: 36,
      borderRadius: 8,
      border: `1px solid ${t.line}`,
      background: disabled ? t.panel : t.bg,
      color: disabled ? t.muted : t.ink,
      cursor: disabled ? "not-allowed" : "pointer",
      display: "grid",
      placeItems: "center",
      padding: 0,
      opacity: disabled ? 0.6 : 1,
    }) as const;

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
      <style>{`@keyframes qs-pop { 0% { transform: scale(1.18); } 100% { transform: scale(1); } }`}</style>

      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: 10,
            background: `${t.warn}1f`,
            border: `1px solid ${t.line}`,
            boxSizing: "border-box",
            display: "grid",
            placeItems: "center",
            flexShrink: 0,
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={t.warn} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 9h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5zM17 10.5h1.5a2.5 2.5 0 0 1 0 5H17M9 3.5c0 1.2 1.2 1.2 1.2 2.4M13 3.5c0 1.2 1.2 1.2 1.2 2.4" />
          </svg>
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 600 }}>Ethiopia Guji, 250 g</div>
          <div style={{ fontSize: 11, color: t.muted, marginTop: 1 }}>Light roast · whole bean</div>
          <div style={{ fontSize: 11, color: t.ink2, marginTop: 3, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{money(UNIT)} each</div>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 16 }}>
        <span style={{ fontSize: 11, color: t.muted }}>Quantity</span>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button aria-label="Decrease quantity" disabled={qty <= MIN} onClick={() => set(qty - 1)} style={roundBtn(qty <= MIN)}>
            <svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M3 7h8" /></svg>
          </button>
          <div
            key={bump}
            aria-live="polite"
            style={{
              minWidth: 52,
              textAlign: "center",
              fontSize: 24,
              fontWeight: 600,
              letterSpacing: "-0.03em",
              fontVariantNumeric: "tabular-nums",
              animation: bump ? "qs-pop 0.16s ease" : "none",
            }}
          >
            {qty}
          </div>
          <button aria-label="Increase quantity" disabled={qty >= MAX} onClick={() => set(qty + 1)} style={roundBtn(qty >= MAX)}>
            <svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M3 7h8M7 3v8" /></svg>
          </button>
        </div>
      </div>

      <div style={{ display: "flex", gap: 6, marginTop: 12, justifyContent: "flex-end" }}>
        {[1, 6, 12].map((n) => (
          <button
            key={n}
            aria-label={`Set quantity to ${n}`}
            onClick={() => set(n)}
            style={{
              fontSize: 10,
              fontFamily: MONO,
              padding: "3px 9px",
              borderRadius: 6,
              cursor: "pointer",
              border: `1px solid ${qty === n ? t.accent : t.line}`,
              background: qty === n ? t.accent : "transparent",
              color: qty === n ? t.bg : t.muted,
            }}
          >
            ×{n}
          </button>
        ))}
      </div>

      <div style={{ marginTop: 14, paddingTop: 12, borderTop: `1px solid ${t.line}`, display: "grid", gap: 6, fontSize: 11.5 }}>
        <div style={{ display: "flex", color: t.muted }}>
          <span>{qty} × {money(UNIT)}</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: t.ink2 }}>{money(subtotal)}</span>
        </div>
        <div style={{ display: "flex", color: tier ? t.ok : t.muted }}>
          <span>{tier ? `Bulk discount (${Math.round(tier.off * 100)}%)` : "Bulk discount"}</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{tier ? `−${money(discount)}` : "—"}</span>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", marginTop: 4 }}>
          <span style={{ fontSize: 12, fontWeight: 600 }}>Total</span>
          <span style={{ marginLeft: "auto", fontSize: 22, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{money(total)}</span>
        </div>
      </div>

      <div style={{ marginTop: 10, fontSize: 10.5, color: t.muted, minHeight: 14 }}>
        {next ? (
          <span>
            Add <span style={{ fontFamily: MONO, color: t.ink2 }}>{next.from - qty}</span> more for {Math.round(next.off * 100)}% off.
          </span>
        ) : (
          "Best bulk rate applied."
        )}
      </div>
    </div>
  );
}
