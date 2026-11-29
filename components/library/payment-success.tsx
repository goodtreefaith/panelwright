"use client";

// Payment Success — single file, no dependencies besides React 18+.
// Copy this file into your app as components/payment-success.tsx and render <PaymentSuccess />.

import { useEffect, useState } from "react";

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

type Phase = "checkout" | "processing" | "paid";

export default function PaymentSuccess({
  theme = "dark",
  accent = { h: 148, s: 0.77, v: 0.86 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [phase, setPhase] = useState<Phase>("checkout");
  const wash = `hsl(${accent.h} ${accent.s * 100}% ${t.dark ? 66 : 46}% / 0.1)`;
  const onInk = t.dark ? "#141414" : "#ffffff";
  const paid = phase === "paid";

  useEffect(() => {
    if (phase !== "processing") return;
    const id = window.setTimeout(() => setPhase("paid"), 700);
    return () => window.clearTimeout(id);
  }, [phase]);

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
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {t.dark && <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(90% 60% at 50% 110%, ${wash}, transparent 60%)` }} />}
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <rect x="2" y="5" width="20" height="14" rx="2" />
            <path d="M2 10h20" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>{paid ? "Receipt" : "Checkout"}</span>
          <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 4, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M12 3 5 6v6c0 4.2 2.8 7.4 7 9 4.2-1.6 7-4.8 7-9V6l-7-3z" />
            </svg>
            SECURE
          </span>
        </div>

        <div style={{ display: "grid", placeItems: "center", marginTop: 22 }}>
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: 99,
              border: `1px solid ${t.lineStrong}`,
              display: "grid",
              placeItems: "center",
              background: t.sunken,
              boxShadow: paid ? `0 0 22px hsl(${accent.h} ${accent.s * 100}% 62% / 0.35)` : "none",
            }}
          >
            {paid ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M5 12.5 10 17.5 19 7" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <rect x="2" y="5" width="20" height="14" rx="2" />
                <path d="M2 10h20" />
              </svg>
            )}
          </div>
        </div>

        <div style={{ textAlign: "center", marginTop: 16 }}>
          <div style={{ fontSize: 32, fontWeight: 640, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>$49.00</div>
          <div style={{ marginTop: 4, fontSize: 12, color: t.ink2 }}>{paid ? "Pro plan is active" : "Pro plan · yearly"}</div>
        </div>

        <button
          type="button"
          disabled={phase !== "checkout"}
          onClick={() => setPhase("processing")}
          style={{
            marginTop: 22,
            width: "100%",
            border: 0,
            borderRadius: 10,
            padding: "11px 14px",
            background: t.accent,
            color: onInk,
            font: "inherit",
            fontSize: 13.5,
            fontWeight: 650,
            cursor: phase === "checkout" ? "pointer" : "default",
            boxShadow: `0 8px 24px -10px hsl(${accent.h} ${accent.s * 100}% 50% / 0.7)`,
          }}
        >
          {phase === "processing" ? "Processing…" : paid ? "Paid · $49.00" : "Pay $49.00"}
        </button>
        {paid && <div style={{ marginTop: 8, textAlign: "center", fontSize: 10.5, color: t.muted }}>Receipt sent to your inbox.</div>}
      </div>
    </div>
  );
}
