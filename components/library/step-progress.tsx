"use client";

// Step Progress — single file, no dependencies besides React 18+.
// Copy this file into your app as components/step-progress.tsx and render <StepProgress />.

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

type Step = { title: string; desc: string; meta: string };

const STEPS: Step[] = [
  { title: "Order placed", desc: "Payment confirmed for order #48213.", meta: "Nov 26 · 9:14 AM" },
  { title: "Packed", desc: "Two items packed at Cebu warehouse.", meta: "Nov 26 · 4:40 PM" },
  { title: "In transit", desc: "Handed to courier, now in Davao hub.", meta: "Nov 28 · 7:05 AM" },
  { title: "Out for delivery", desc: "Rider assigned, ETA before 5 PM.", meta: "Est. Nov 29" },
  { title: "Delivered", desc: "Signature on receipt.", meta: "Pending" },
];

export default function StepProgress({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [current, setCurrent] = useState(3);
  const last = STEPS.length - 1;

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
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div>
          <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>
            Shipment
          </div>
          <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2, fontFamily: MONO }}>GT-4821-PH</div>
        </div>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 11, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          step {current + 1}/{STEPS.length}
        </span>
      </div>

      <div style={{ marginTop: 16 }}>
        {STEPS.map((s, i) => {
          const done = i < current;
          const now = i === current;
          return (
            <button
              key={s.title}
              aria-label={`Go to step ${i + 1}: ${s.title}`}
              onClick={() => setCurrent(i)}
              style={{
                display: "flex",
                gap: 12,
                width: "100%",
                textAlign: "left",
                background: "none",
                border: "none",
                padding: 0,
                cursor: "pointer",
                fontFamily: "inherit",
                color: "inherit",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 22 }}>
                <span
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 999,
                    display: "grid",
                    placeItems: "center",
                    flexShrink: 0,
                    background: done ? t.ok : now ? t.accent : t.bg,
                    border: `2px solid ${done ? t.ok : now ? t.accent : t.line}`,
                    boxShadow: now ? `0 0 0 4px ${t.panel}` : "none",
                    color: "#fff",
                    fontSize: 10,
                    fontFamily: MONO,
                    transition: "all 0.2s ease",
                  }}
                >
                  {done ? (
                    <svg width="11" height="11" viewBox="0 0 11 11">
                      <path d="M2.4 5.7 L4.6 7.8 L8.6 3.4" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : now ? (
                    <span style={{ width: 6, height: 6, borderRadius: 999, background: "#fff" }} />
                  ) : (
                    <span style={{ color: t.muted }}>{i + 1}</span>
                  )}
                </span>
                {i < last && (
                  <span style={{ width: 2, flex: 1, minHeight: 26, margin: "2px 0", borderRadius: 1, background: done ? t.ok : t.line }} />
                )}
              </div>
              <div style={{ paddingBottom: i < last ? 14 : 0, flex: 1, minWidth: 0, opacity: !done && !now ? 0.55 : 1 }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                  <span style={{ fontSize: 12.5, fontWeight: now ? 600 : 500, color: now ? t.accent : t.ink }}>{s.title}</span>
                  <span style={{ marginLeft: "auto", fontSize: 9.5, fontFamily: MONO, color: t.muted, whiteSpace: "nowrap" }}>{s.meta}</span>
                </div>
                {(now || done) && <div style={{ fontSize: 11, color: t.muted, marginTop: 2, lineHeight: 1.4 }}>{s.desc}</div>}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
