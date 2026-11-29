"use client";

// FAQ Accordion — single file, no dependencies besides React 18+.
// Copy this file into your app as components/faq-accordion.tsx and render <FaqAccordion />.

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

type Item = { q: string; a: string };

const ITEMS: Item[] = [
  { q: "Can I change plans mid-cycle?", a: "Yes. Upgrades apply immediately and are prorated to the day. Downgrades take effect at your next renewal on Dec 1." },
  { q: "How does seat billing work?", a: "You pay $12 per active member per month. Members who haven't signed in for 30 days are not billed." },
  { q: "Do you offer refunds?", a: "Annual plans are refundable within 30 days of purchase. Monthly plans can be cancelled any time, no refund for the current month." },
  { q: "Is my data encrypted?", a: "All data is encrypted with AES-256 at rest and TLS 1.3 in transit. SOC 2 Type II report available on request." },
];

export default function FaqAccordion({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [open, setOpen] = useState<number | null>(1);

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
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>Billing questions</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          {ITEMS.length} answers
        </span>
      </div>

      <div style={{ marginTop: 8 }}>
        {ITEMS.map((it, i) => {
          const isOpen = open === i;
          return (
            <div key={it.q} style={{ borderTop: i === 0 ? "none" : `1px solid ${t.line}` }}>
              <button
                aria-label={it.q}
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : i)}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "12px 0",
                  border: "none",
                  background: "transparent",
                  color: isOpen ? t.ink : t.ink2,
                  fontSize: 12.5,
                  fontWeight: isOpen ? 600 : 500,
                  textAlign: "left",
                  cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                <span style={{ fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 10, color: isOpen ? t.accent : t.muted, fontVariantNumeric: "tabular-nums" }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span style={{ flex: 1 }}>{it.q}</span>
                <span
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: 999,
                    background: isOpen ? t.accent : t.panel,
                    color: isOpen ? t.bg : t.muted,
                    display: "grid",
                    placeItems: "center",
                    transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "transform 0.2s ease, background 0.2s ease",
                    flexShrink: 0,
                  }}
                >
                  <svg width="10" height="10" viewBox="0 0 10 10">
                    <path d="M2 3.8 L5 6.8 L8 3.8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </button>
              <div
                style={{
                  display: "grid",
                  gridTemplateRows: isOpen ? "1fr" : "0fr",
                  transition: "grid-template-rows 0.22s ease",
                }}
              >
                <div style={{ overflow: "hidden" }}>
                  <p style={{ margin: 0, padding: "0 30px 14px 24px", fontSize: 12, lineHeight: 1.55, color: t.ink2 }}>{it.a}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
