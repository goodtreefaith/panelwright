"use client";

// User Journey — single file, no dependencies besides React 18+.
// Copy this file into your app as components/user-journey.tsx and render <UserJourney />.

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

type Touch = { label: string; short: string; count: number; gap: string };

const TOUCHES: Touch[] = [
  { label: "Ad click", short: "Ad", count: 12400, gap: "" },
  { label: "Landing page", short: "Land", count: 8960, gap: "4s" },
  { label: "Pricing view", short: "Price", count: 4130, gap: "1m 20s" },
  { label: "Signup", short: "Sign", count: 1720, gap: "2d 3h" },
  { label: "Onboarding", short: "Onbd", count: 1190, gap: "6m" },
  { label: "First report", short: "Rpt", count: 640, gap: "1d" },
  { label: "Paid", short: "Paid", count: 188, gap: "9d" },
];

export default function UserJourney({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [sel, setSel] = useState<number>(3);

  const top = TOUCHES[0].count;
  const end = TOUCHES[TOUCHES.length - 1].count;
  const prev = sel > 0 ? TOUCHES[sel - 1].count : TOUCHES[sel].count;
  const drop = prev - TOUCHES[sel].count;
  const dropPct = (drop / (prev || 1)) * 100;

  const worst = TOUCHES.slice(1).reduce((acc, s, i) => {
    const p = TOUCHES[i].count;
    const d = (p - s.count) / (p || 1);
    return d > acc.d ? { d, i: i + 1 } : acc;
  }, { d: 0, i: 1 });

  const H = 84;

  return (
    <div
      style={{
        width: 372,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>Paid-acquisition journey</div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "baseline", gap: 5 }}>
          <span style={{ fontSize: 20, fontWeight: 600, letterSpacing: "-0.02em", color: t.accent, fontVariantNumeric: "tabular-nums" }}>
            {((end / (top || 1)) * 100).toFixed(2)}%
          </span>
          <span style={{ fontSize: 10, color: t.muted }}>click → paid</span>
        </div>
      </div>
      <div style={{ fontSize: 10.5, color: t.muted, marginTop: 2 }}>median time between touchpoints shown under each step</div>

      <div style={{ display: "flex", alignItems: "flex-end", gap: 0, marginTop: 16 }}>
        {TOUCHES.map((s, i) => {
          const h = Math.max((s.count / top) * H, 8);
          const isSel = sel === i;
          return (
            <div key={s.label} style={{ display: "flex", alignItems: "flex-end", flex: 1, minWidth: 0 }}>
              <button
                aria-label={`${s.label}: ${s.count.toLocaleString()} users`}
                onClick={() => setSel(i)}
                style={{
                  all: "unset",
                  boxSizing: "border-box",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  width: "100%",
                  height: H + 34,
                  gap: 4,
                }}
              >
                <span style={{ fontFamily: MONO, fontSize: 9, color: isSel ? t.ink : t.muted, fontVariantNumeric: "tabular-nums" }}>
                  {s.count >= 1000 ? `${(s.count / 1000).toFixed(1)}k` : s.count}
                </span>
                <span
                  style={{
                    width: "78%",
                    height: h,
                    borderRadius: "4px 4px 2px 2px",
                    background: t.accent,
                    opacity: isSel ? 1 : 0.28 + (1 - i / TOUCHES.length) * 0.4,
                    transition: "opacity .15s ease",
                  }}
                />
              </button>
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", marginTop: 6 }}>
        {TOUCHES.map((s, i) => (
          <div key={s.label} style={{ flex: 1, minWidth: 0, textAlign: "center" }}>
            <div style={{ fontSize: 9, fontFamily: MONO, color: sel === i ? t.ink : t.muted, fontWeight: sel === i ? 600 : 400 }}>{s.short}</div>
            <div style={{ fontSize: 8.5, fontFamily: MONO, color: t.muted, marginTop: 2, opacity: 0.85, height: 11 }}>
              {s.gap ? `+${s.gap}` : ""}
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 12, paddingTop: 11, borderTop: `1px solid ${t.line}` }}>
        <div style={{ display: "flex", alignItems: "baseline", fontSize: 11.5 }}>
          <span style={{ color: t.ink, fontWeight: 600 }}>{TOUCHES[sel].label}</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 11, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>
            {TOUCHES[sel].count.toLocaleString()} users
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", fontSize: 10.5, color: t.muted, marginTop: 4 }}>
          {sel === 0 ? (
            <span>Entry point · {top.toLocaleString()} ad clicks</span>
          ) : (
            <>
              <span>
                lost <b style={{ color: dropPct > 50 ? t.bad : t.warn, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{drop.toLocaleString()}</b> from {TOUCHES[sel - 1].label.toLowerCase()}
              </span>
              <span style={{ marginLeft: "auto", fontFamily: MONO, color: dropPct > 50 ? t.bad : t.warn, fontVariantNumeric: "tabular-nums" }}>
                −{dropPct.toFixed(1)}%
              </span>
            </>
          )}
        </div>
        <div style={{ fontSize: 10.5, color: t.muted, marginTop: 6 }}>
          Biggest leak: <b style={{ color: t.ink2, fontWeight: 550 }}>{TOUCHES[worst.i - 1].short} → {TOUCHES[worst.i].short}</b> at −{(worst.d * 100).toFixed(1)}%
        </div>
      </div>
    </div>
  );
}
