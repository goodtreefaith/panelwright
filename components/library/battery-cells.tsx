"use client";

// Battery Cells — single file, no dependencies besides React 18+.
// Copy this file into your app as components/battery-cells.tsx and render <BatteryCells />.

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
const CELLS = 10;

type Pack = { name: string; pct: number; cycles: number; temp: number };

const PACKS: Pack[] = [
  { name: "Pack A", pct: 82, cycles: 214, temp: 31 },
  { name: "Pack B", pct: 47, cycles: 388, temp: 34 },
  { name: "Pack C", pct: 14, cycles: 702, temp: 39 },
];

export default function BatteryCells({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [sel, setSel] = useState(0);
  const pack = PACKS[sel];
  const filled = pack.pct / 100 * CELLS;
  const color = pack.pct <= 20 ? t.bad : pack.pct <= 50 ? t.warn : t.ok;
  const volts = 3.2 + (pack.pct / 100) * 1.0; // per-cell, LiFePO4-ish demo curve
  const packV = volts * 12;
  const remainingH = (pack.pct / 100) * 9.5;

  return (
    <div
      style={{
        width: 330,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center" }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>Battery bank</div>
        <span style={{ marginLeft: "auto", fontSize: 9.5, color: t.muted, fontFamily: MONO }}>3 packs · 12S</span>
      </div>

      <div style={{ display: "flex", gap: 4, marginTop: 12, background: t.panel, padding: 3, borderRadius: 8 }}>
        {PACKS.map((p, i) => (
          <button
            key={p.name}
            aria-label={`Select ${p.name}`}
            onClick={() => setSel(i)}
            style={{
              flex: 1,
              border: "none",
              borderRadius: 6,
              padding: "5px 0",
              fontSize: 10.5,
              cursor: "pointer",
              background: sel === i ? t.bg : "transparent",
              color: sel === i ? t.ink : t.muted,
              boxShadow: sel === i ? `0 0 0 1px ${t.line}` : "none",
              fontFamily: "inherit",
            }}
          >
            {p.name}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 16 }}>
        <span style={{ fontSize: 38, fontWeight: 600, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums", color }}>
          {pack.pct}
        </span>
        <span style={{ fontSize: 16, color: t.muted }}>%</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 12, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>
          {packV.toFixed(1)} V
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "center", marginTop: 12 }}>
        <div style={{ display: "flex", gap: 3, flex: 1, padding: 3, border: `1.5px solid ${t.muted}`, borderRadius: 7 }}>
          {Array.from({ length: CELLS }, (_, i) => {
            const f = Math.max(0, Math.min(1, filled - i));
            return (
              <div key={i} style={{ flex: 1, height: 28, borderRadius: 3, background: t.panel, position: "relative", overflow: "hidden" }}>
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    bottom: 0,
                    height: `${f * 100}%`,
                    background: color,
                    opacity: f < 1 ? 0.55 : 1,
                    transition: "height 0.35s ease, background 0.2s ease",
                  }}
                />
              </div>
            );
          })}
        </div>
        <div style={{ width: 4, height: 14, background: t.muted, borderRadius: "0 2px 2px 0", marginLeft: 1 }} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginTop: 14 }}>
        {[
          { k: "Cell", v: `${volts.toFixed(2)} V` },
          { k: "Cycles", v: String(pack.cycles) },
          { k: "Temp", v: `${pack.temp}°C` },
        ].map((m) => (
          <div key={m.k} style={{ background: t.panel, borderRadius: 8, padding: "8px 10px" }}>
            <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>{m.k}</div>
            <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{m.v}</div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 12, fontSize: 11, color: t.muted }}>
        {pack.pct <= 20 ? "Low — charge soon · " : "Discharging · "}
        <span style={{ color: t.ink2, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>~{remainingH.toFixed(1)} h</span> remaining
      </div>
    </div>
  );
}
