"use client";

// Quantity Stepper — single file, no dependencies besides React 18+.
// Copy this file into your app as components/quantity-stepper.tsx and render <QuantityStepper />.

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
const GOAL = 150;

type Item = { id: string; name: string; price: number; qty: number; icon: "keys" | "mat" | "cable" };

const START: Item[] = [
  { id: "kb", name: "Mechanical keyboard", price: 85, qty: 1, icon: "keys" },
  { id: "mat", name: "Felt desk mat", price: 24, qty: 1, icon: "mat" },
  { id: "cable", name: "Braided cable kit", price: 9.5, qty: 2, icon: "cable" },
];

function money(n: number) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

export default function QuantityStepper({
  theme = "dark",
  accent = { h: 148, s: 0.79, v: 0.87 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [items, setItems] = useState<Item[]>(START);
  const [placed, setPlaced] = useState(false);

  const units = items.reduce((a, it) => a + it.qty, 0);
  const sub = items.reduce((a, it) => a + it.price * it.qty, 0);
  const remain = Math.max(0, GOAL - sub);
  const pct = Math.min(100, (sub / (GOAL || 1)) * 100);

  const setQty = (id: string, qty: number) => {
    setPlaced(false);
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, qty: Math.min(9, Math.max(1, qty)) } : it)));
  };
  const remove = (id: string) => {
    setPlaced(false);
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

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
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <circle cx="8" cy="20" r="1.4" fill={t.accent} />
          <circle cx="18" cy="20" r="1.4" fill={t.accent} />
          <path d="M3 4h2l2.2 11h11.3l2-7.5H7" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Your cart</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>
          {units} {units === 1 ? "ITEM" : "ITEMS"}
        </span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 8, marginTop: 12 }}>
        <span style={{ fontSize: 28, fontWeight: 640, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{money(sub)}</span>
        <span style={{ fontSize: 12, color: t.muted }}>subtotal</span>
      </div>

      <div style={{ position: "relative", display: "grid", gap: 8, marginTop: 12 }}>
        {items.length === 0 && <div style={{ fontSize: 12, color: t.muted, padding: "12px 0" }}>Your cart is empty.</div>}
        {items.map((it) => (
          <div key={it.id} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 34, height: 34, borderRadius: "50%", background: t.accentSoft, display: "grid", placeItems: "center", flex: "none" }}>
              <Icon kind={it.icon} color={t.accent} />
            </span>
            <span style={{ minWidth: 0, flex: 1 }}>
              <span style={{ display: "block", fontSize: 12.5, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{it.name}</span>
              <span style={{ display: "block", marginTop: 1, fontFamily: MONO, fontSize: 10, color: t.muted }}>{money(it.price)} each</span>
            </span>
            <button type="button" aria-label={`Remove ${it.name}`} onClick={() => remove(it.id)} style={iconBtn}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={t.bad} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M4 7h16M9 7V5h6v2M7 7l1 13h8l1-13" />
              </svg>
            </button>
            <div style={{ display: "flex", alignItems: "center", gap: 2, padding: "2px 3px", borderRadius: 8, background: t.raised, border: `1px solid ${t.line}`, flex: "none" }}>
              <button type="button" aria-label={`Decrease ${it.name}`} onClick={() => setQty(it.id, it.qty - 1)} disabled={it.qty <= 1} style={{ ...mini, color: it.qty <= 1 ? t.muted : t.ink }}>−</button>
              <span style={{ minWidth: 14, textAlign: "center", fontFamily: MONO, fontSize: 12, fontVariantNumeric: "tabular-nums" }}>{it.qty}</span>
              <button type="button" aria-label={`Increase ${it.name}`} onClick={() => setQty(it.id, it.qty + 1)} style={{ ...mini, color: t.ink }}>+</button>
            </div>
          </div>
        ))}
      </div>

      <div style={{ position: "relative", marginTop: 14, paddingTop: 12, borderTop: `1px solid ${t.line}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: remain === 0 ? t.ok : t.ink2 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M3 7h11v8H3zM14 10h4l3 3v2h-7" />
            <circle cx="7" cy="18" r="1.4" />
            <circle cx="17" cy="18" r="1.4" />
          </svg>
          {remain === 0 ? "Free shipping unlocked" : <>Add <b style={{ color: t.accent, fontWeight: 650 }}>{money(remain)}</b> for free shipping</>}
        </div>
        <div style={{ position: "relative", height: 8, marginTop: 8, borderRadius: 4, background: t.raised, overflow: "hidden" }}>
          <div style={{ width: `${pct}%`, height: "100%", borderRadius: 4, background: t.accent, boxShadow: t.accentGlow }} />
          {pct < 100 && (
            <div
              aria-hidden
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                right: 0,
                width: `${100 - pct}%`,
                backgroundImage: `repeating-linear-gradient(90deg, transparent 0 5px, ${t.lineStrong} 5px 6px)`,
              }}
            />
          )}
        </div>
        <button
          type="button"
          aria-label={placed ? "Order placed" : `Checkout ${money(sub)}`}
          disabled={items.length === 0 || placed}
          onClick={() => setPlaced(true)}
          style={{
            width: "100%",
            marginTop: 12,
            height: 40,
            border: 0,
            borderRadius: 10,
            background: items.length === 0 ? t.raised : t.accent,
            color: items.length === 0 ? t.muted : "#102117",
            font: "inherit",
            fontSize: 13.5,
            fontWeight: 700,
            cursor: items.length === 0 || placed ? "default" : "pointer",
            boxShadow: items.length === 0 ? "none" : t.accentGlow,
          }}
        >
          {placed ? "Order placed" : `Checkout · ${money(sub)}`}
        </button>
      </div>
    </div>
  );
}

function Icon({ kind, color }: { kind: Item["icon"]; color: string }) {
  if (kind === "keys") {
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" aria-hidden>
        <rect x="3" y="6" width="18" height="12" rx="2" />
        <path d="M7 10h.01M12 10h.01M17 10h.01M8 14h8" />
      </svg>
    );
  }
  if (kind === "mat") {
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" aria-hidden>
        <rect x="4" y="5" width="16" height="14" rx="2" />
      </svg>
    );
  }
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M8 7v4M16 7v4" />
      <path d="M8 11h8v3a4 4 0 0 1-8 0v-3Z" />
      <path d="M12 18v3" />
    </svg>
  );
}

const iconBtn = {
  width: 26,
  height: 26,
  border: 0,
  borderRadius: 7,
  background: "transparent",
  display: "grid",
  placeItems: "center",
  cursor: "pointer",
  padding: 0,
} as const;

const mini = {
  width: 20,
  height: 22,
  border: 0,
  borderRadius: 5,
  background: "transparent",
  fontFamily: "inherit",
  fontSize: 14,
  cursor: "pointer",
  lineHeight: 1,
} as const;
