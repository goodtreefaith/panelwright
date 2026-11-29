"use client";

// Stock Runway — single file, no dependencies besides React 18+.
// Copy this file into your app as components/stock-runway.tsx and render <StockRunway />.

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

const MONO = "ui-monospace, monospace";

type Sku = { sku: string; name: string; onHand: number; perDay: number; lead: number };

const SKUS: Sku[] = [
  { sku: "TS-BLK-M", name: "Heavyweight Tee · Black M", onHand: 214, perDay: 31, lead: 21 },
  { sku: "HD-GRY-L", name: "Fleece Hoodie · Grey L", onHand: 388, perDay: 14, lead: 28 },
  { sku: "CP-NVY-OS", name: "Dad Cap · Navy", onHand: 902, perDay: 22, lead: 18 },
  { sku: "TB-STL-32", name: "Steel Bottle 32oz", onHand: 96, perDay: 17, lead: 24 },
  { sku: "TT-CRM-OS", name: "Canvas Tote · Cream", onHand: 520, perDay: 9, lead: 14 },
];

const SCALE = 70; // days shown on the bar

export default function StockRunway({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<string | null>(null);
  const [ordered, setOrdered] = useState<string[]>([]);

  const rows = SKUS.map((s) => {
    const isOrdered = ordered.includes(s.sku);
    const days = s.onHand / (s.perDay || 1) + (isOrdered ? 30 : 0);
    return { ...s, days, isOrdered };
  }).sort((a, b) => a.days - b.days);

  const critical = rows.filter((r) => r.days < r.lead).length;
  const soonest = rows[0];

  const state = (r: { days: number; lead: number }) => (r.days < r.lead ? t.bad : r.days < r.lead * 1.5 ? t.warn : t.ok);

  return (
    <div
      style={{
        width: 364,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Inventory runway</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 7, marginTop: 4 }}>
            <span style={{ fontSize: 27, fontWeight: 600, letterSpacing: "-0.03em", color: critical ? t.bad : t.ink, fontVariantNumeric: "tabular-nums" }}>
              {critical}
            </span>
            <span style={{ fontSize: 11.5, color: t.muted }}>of {SKUS.length} SKUs below lead time</span>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gap: 4, marginTop: 14 }}>
        {rows.map((r) => {
          const c = state(r);
          const active = hover === r.sku;
          const pct = Math.min((r.days / SCALE) * 100, 100);
          const leadPct = Math.min((r.lead / SCALE) * 100, 100);
          return (
            <div
              key={r.sku}
              onMouseEnter={() => setHover(r.sku)}
              onMouseLeave={() => setHover(null)}
              style={{ padding: "7px 8px", borderRadius: 8, background: active ? t.panel : "transparent", transition: "background .12s ease" }}
            >
              <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 11.5, color: t.ink, fontWeight: 550, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.name}</div>
                  <div style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted, marginTop: 1, fontVariantNumeric: "tabular-nums" }}>
                    {r.sku} · {r.onHand} on hand · {r.perDay}/day
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <span style={{ fontFamily: MONO, fontSize: 14, fontWeight: 600, color: c, fontVariantNumeric: "tabular-nums" }}>{Math.round(r.days)}</span>
                  <span style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted }}> d</span>
                </div>
              </div>
              <div style={{ position: "relative", height: 6, borderRadius: 999, background: t.line, marginTop: 7 }}>
                <div style={{ width: `${pct}%`, height: "100%", borderRadius: 999, background: c, transition: "width .3s ease" }} />
                <div style={{ position: "absolute", top: -3, bottom: -3, left: `${leadPct}%`, width: 1.5, background: t.ink, opacity: 0.7 }} />
              </div>
              <div style={{ display: "flex", alignItems: "center", marginTop: 6, fontSize: 9.5, fontFamily: MONO, color: t.muted }}>
                <span>reorder at {r.lead}d lead</span>
                {r.days < r.lead * 1.5 && !r.isOrdered ? (
                  <button
                    aria-label={`Create purchase order for ${r.name}`}
                    onClick={() => setOrdered((o) => [...o, r.sku])}
                    style={{
                      marginLeft: "auto",
                      border: `1px solid ${c}`,
                      background: `${c}14`,
                      color: c,
                      borderRadius: 5,
                      padding: "1px 7px",
                      fontSize: 9.5,
                      fontFamily: MONO,
                      cursor: "pointer",
                    }}
                  >
                    reorder
                  </button>
                ) : r.isOrdered ? (
                  <span style={{ marginLeft: "auto", color: t.ok }}>PO sent · +30d</span>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", marginTop: 12, paddingTop: 11, borderTop: `1px solid ${t.line}`, fontSize: 10.5, color: t.muted }}>
        <span>
          Soonest stock-out: <b style={{ color: t.ink2, fontWeight: 550 }}>{soonest.sku}</b>
        </span>
        <span style={{ marginLeft: "auto", fontFamily: MONO }}>| = lead time</span>
      </div>
    </div>
  );
}
