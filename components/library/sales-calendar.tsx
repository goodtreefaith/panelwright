"use client";

// Sales Calendar — single file, no dependencies besides React 18+.
// Copy this file into your app as components/sales-calendar.tsx and render <SalesCalendar />.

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

const WEEKS = 22;
const ORDERS = [
  11, 0, 0, 10, 13, 9, 9, 10, 12, 12, 11, 12, 9, 9, 11, 0, 13, 12, 14, 11, 10, 13, 16, 12, 16, 12, 10,
  9, 12, 12, 16, 16, 13, 12, 9, 19, 17, 14, 15, 17, 10, 10, 13, 19, 19, 14, 17, 12, 10, 18, 14, 15, 20,
  0, 14, 11, 17, 20, 15, 14, 16, 10, 14, 24, 18, 18, 15, 15, 11, 0, 24, 22, 20, 19, 22, 12, 12, 18, 22,
  23, 27, 0, 14, 11, 22, 18, 19, 17, 19, 16, 17, 27, 22, 0, 23, 26, 0, 17, 20, 23, 23, 26, 17, 17, 12,
  22, 35, 34, 30, 19, 19, 20, 22, 28, 19, 29, 26, 12, 20, 26, 24, 20, 20, 20, 17, 15, 36, 24, 37, 23, 22,
  15, 15, 29, 31, 15, 37, 22, 14, 19, 22, 36, 42, 43, 42, 16, 13, 43, 44, 42, 24, 25, 15, 19,
];

const MONTHS = [
  { week: 1, label: "JUL" },
  { week: 5, label: "AUG" },
  { week: 10, label: "SEP" },
  { week: 14, label: "OCT" },
  { week: 18, label: "NOV" },
];

const ROW_LABELS: Record<number, string> = { 2: "Mon", 4: "Wed", 6: "Fri" };
const START = Date.UTC(2026, 5, 27);
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function revenueOf(orders: number, i: number) {
  return orders * (42 + (i % 7) * 4);
}

export default function SalesCalendar({
  theme = "dark",
  accent = { h: 149, s: 0.76, v: 0.87 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [mode, setMode] = useState<"Orders" | "Revenue">("Orders");
  const [hover, setHover] = useState<number | null>(null);

  const orderTotal = ORDERS.reduce((a, b) => a + b, 0);
  const revenueTotal = ORDERS.reduce((a, b, i) => a + revenueOf(b, i), 0);
  const values = mode === "Orders" ? ORDERS : ORDERS.map(revenueOf);
  const max = Math.max(...values, 1);
  let streak = 0;
  for (let i = ORDERS.length - 1; i >= 0; i--) {
    if (ORDERS[i] > 0) streak += 1;
    else break;
  }

  const hoverDate = hover === null ? null : new Date(START + hover * 86400000);
  const headline = mode === "Orders" ? orderTotal.toLocaleString() : `$${Math.round(revenueTotal / 1000)}k`;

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
      {t.dark && (
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(100% 50% at 50% 120%, ${t.accent}22, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <rect x="4" y="5" width="16" height="15" rx="2" />
          <path d="M8 3v4M16 3v4M4 10h16" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Daily sales</span>
        <div
          style={{
            marginLeft: "auto",
            display: "flex",
            gap: 1,
            padding: 2,
            borderRadius: 7,
            background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)",
            border: `1px solid ${t.line}`,
          }}
        >
          {(["Orders", "Revenue"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 7px",
                font: "inherit",
                fontSize: 9.5,
                cursor: "pointer",
                background: mode === m ? t.raised : "transparent",
                color: mode === m ? t.ink : t.muted,
                boxShadow: mode === m ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 8, marginTop: 10 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          {headline}
        </span>
        <span style={{ fontSize: 12.5, color: t.ink2 }}>
          {mode === "Orders" ? "orders" : "revenue"} in {WEEKS} weeks
        </span>
      </div>
      <div style={{ position: "relative", display: "flex", alignItems: "center", marginTop: 4 }}>
        <span style={{ fontSize: 11, color: t.muted }}>
          {hoverDate
            ? `${DAY_NAMES[hoverDate.getUTCDay()]} ${MONTH_NAMES[hoverDate.getUTCMonth()]} ${hoverDate.getUTCDate()} · ${
                mode === "Orders" ? `${ORDERS[hover ?? 0]} orders` : `$${revenueOf(ORDERS[hover ?? 0], hover ?? 0).toLocaleString()}`
              }`
            : "Sat, Jun 27 to today"}
        </span>
        <span
          style={{
            marginLeft: "auto",
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            padding: "3px 8px",
            borderRadius: 99,
            background: `${t.ok}22`,
            color: t.ok,
            fontSize: 10.5,
            fontWeight: 650,
          }}
        >
          <span style={{ width: 6, height: 6, borderRadius: 99, background: t.ok }} />
          {streak}-day streak
        </span>
      </div>

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "28px 1fr", gap: 6, marginTop: 12 }}>
        <div />
        <div style={{ position: "relative", height: 12 }}>
          {MONTHS.map((m) => (
            <span
              key={m.label}
              style={{
                position: "absolute",
                left: `${(m.week / WEEKS) * 100}%`,
                fontFamily: MONO,
                fontSize: 8,
                letterSpacing: "0.08em",
                color: t.muted,
              }}
            >
              {m.label}
            </span>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateRows: "repeat(7, 10px)", gap: 3, alignItems: "center" }}>
          {Array.from({ length: 7 }, (_, r) => (
            <span key={r} style={{ fontSize: 8, color: t.muted, lineHeight: "10px" }}>
              {ROW_LABELS[r] ?? ""}
            </span>
          ))}
        </div>
        <div
          style={{ display: "grid", gridTemplateRows: "repeat(7, 10px)", gridAutoFlow: "column", gridAutoColumns: "10px", gap: 3 }}
          onMouseLeave={() => setHover(null)}
        >
          {ORDERS.map((orders, i) => {
            const v = values[i] ?? 0;
            const level = orders === 0 ? 0 : Math.max(1, Math.round((v / max) * 5));
            const opacity = [0, 0.22, 0.4, 0.58, 0.78, 1][level] ?? 1;
            return (
              <button
                key={i}
                type="button"
                aria-label={`Day ${i + 1}`}
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                style={{
                  width: 10,
                  height: 10,
                  padding: 0,
                  border: 0,
                  borderRadius: 2,
                  cursor: "pointer",
                  background: level === 0 ? "transparent" : t.accent,
                  opacity: level === 0 ? 1 : opacity,
                  boxShadow: level === 5 ? `0 0 8px ${t.accent}88` : "none",
                  position: "relative",
                }}
              >
                {level === 0 && (
                  <span
                    style={{
                      position: "absolute",
                      left: 2,
                      right: 2,
                      top: 4,
                      height: 1.5,
                      borderRadius: 1,
                      background: t.lineStrong,
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 4, marginTop: 10 }}>
        <span style={{ fontFamily: MONO, fontSize: 8, letterSpacing: "0.1em", color: t.muted }}>LESS</span>
        {[0.2, 0.4, 0.6, 0.8, 1].map((o) => (
          <span key={o} style={{ width: 8, height: 8, borderRadius: 2, background: t.accent, opacity: o }} />
        ))}
        <span style={{ fontFamily: MONO, fontSize: 8, letterSpacing: "0.1em", color: t.muted }}>MORE</span>
      </div>
    </div>
  );
}
