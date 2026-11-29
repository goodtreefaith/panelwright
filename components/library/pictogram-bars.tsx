"use client";

// Pictogram Bars — single file, no dependencies besides React 18+.
// Copy this file into your app as components/pictogram-bars.tsx and render <PictogramBars />.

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

type Tab = "coffee" | "hires" | "deploys";

const SETS: Record<
  Tab,
  { noun: string; unit: string; rows: { name: string; value: number }[] }
> = {
  coffee: {
    noun: "cups this month",
    unit: "cups",
    rows: [
      { name: "Engineering", value: 142 },
      { name: "Sales", value: 118 },
      { name: "Design", value: 96 },
      { name: "Support", value: 64 },
    ],
  },
  hires: {
    noun: "hires this month",
    unit: "hires",
    rows: [
      { name: "Engineering", value: 8 },
      { name: "Sales", value: 4 },
      { name: "Design", value: 3 },
      { name: "Support", value: 3 },
    ],
  },
  deploys: {
    noun: "deploys this month",
    unit: "deploys",
    rows: [
      { name: "Engineering", value: 41 },
      { name: "Sales", value: 6 },
      { name: "Design", value: 14 },
      { name: "Support", value: 25 },
    ],
  },
};

const SCALES = [5, 10, 20] as const;

function Glyph({ tab, color }: { tab: Tab; color: string }) {
  if (tab === "hires") {
    return (
      <svg width="100%" height="100%" viewBox="0 0 16 16" aria-hidden>
        <circle cx="8" cy="5" r="2.3" fill={color} />
        <path fill={color} d="M3.4 13.2c.5-2.6 2.3-3.8 4.6-3.8s4.1 1.2 4.6 3.8c.1.4-.2.8-.7.8H4.1c-.5 0-.8-.4-.7-.8Z" />
      </svg>
    );
  }
  if (tab === "deploys") {
    return (
      <svg width="100%" height="100%" viewBox="0 0 16 16" aria-hidden>
        <path fill={color} d="M8 1.6 13.2 7H10v3.2H6V7H2.8L8 1.6Z" />
        <path fill={color} d="M3.2 12.2h9.6v1.6H3.2z" opacity="0.85" />
      </svg>
    );
  }
  return (
    <svg width="100%" height="100%" viewBox="0 0 16 16" aria-hidden>
      <path fill={color} d="M3 6.2h7.4v4.2a2.7 2.7 0 0 1-2.7 2.7H5.7A2.7 2.7 0 0 1 3 10.4V6.2Z" />
      <path fill={color} d="M10.4 7.1h1.3a1.7 1.7 0 0 1 0 3.4h-1.3V9.4h1.1a.6.6 0 0 0 0-1.2h-1.1V7.1Z" />
      <path d="M5.2 2.4c.35.55.25 1.05-.15 1.6M7.6 2.4c.35.55.25 1.05-.15 1.6" stroke={color} strokeWidth="1.1" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export default function PictogramBars({
  theme = "dark",
  accent = { h: 40, s: 0.82, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [tab, setTab] = useState<Tab>("coffee");
  const [scale, setScale] = useState<(typeof SCALES)[number]>(10);
  const set = SETS[tab];
  const total = set.rows.reduce((s, r) => s + r.value, 0);
  const peak = Math.max(...set.rows.map((r) => r.value));
  const slots = Math.max(1, Math.ceil(peak / (scale || 1)));
  const icon = Math.max(7, Math.min(13, Math.floor((196 - (slots - 1) * 2) / slots)));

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
            background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M4 20V10M10 20V4M16 20v-7M21 20H3" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Team habits</span>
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
          {(["coffee", "hires", "deploys"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              aria-pressed={tab === k}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 7px",
                font: "inherit",
                fontSize: 9.5,
                cursor: "pointer",
                textTransform: "capitalize",
                background: tab === k ? t.raised : "transparent",
                color: tab === k ? t.ink : t.muted,
                boxShadow: tab === k ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {k === "coffee" ? "Coffee" : k === "hires" ? "Hires" : "Deploys"}
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 14, display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          {total.toLocaleString()}
        </span>
        <span style={{ fontSize: 12, color: t.ink2 }}>{set.noun}</span>
      </div>

      <div style={{ position: "relative", marginTop: 14, display: "flex", flexDirection: "column", gap: 10 }}>
        {set.rows.map((row) => {
          const filled = row.value / (scale || 1);
          const whole = Math.floor(filled);
          const frac = filled - whole;
          const isPeak = row.value === peak;
          return (
            <div key={row.name}>
              <div style={{ display: "flex", alignItems: "baseline", marginBottom: 4 }}>
                <span style={{ fontSize: 11.5, color: t.ink2 }}>{row.name}</span>
                <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 12, fontVariantNumeric: "tabular-nums", color: isPeak ? t.ink : t.ink2 }}>
                  {row.value}
                </span>
              </div>
              <div style={{ display: "flex", gap: 2, alignItems: "center" }} aria-hidden>
                {Array.from({ length: slots }, (_, i) => {
                  const amount = i < whole ? 1 : i === whole ? frac : 0;
                  return (
                    <div key={i} style={{ width: icon, height: icon, position: "relative", flex: "0 0 auto" }}>
                      <div style={{ position: "absolute", inset: 0, opacity: 0.16 }}>
                        <Glyph tab={tab} color={t.accent} />
                      </div>
                      {amount > 0 && (
                        <div
                          style={{
                            position: "absolute",
                            inset: 0,
                            width: `${amount * 100}%`,
                            overflow: "hidden",
                            filter: isPeak && amount === 1 ? `drop-shadow(0 0 4px ${t.accent}aa)` : undefined,
                          }}
                        >
                          <div style={{ width: icon, height: icon, opacity: isPeak ? 1 : 0.72 }}>
                            <Glyph tab={tab} color={t.accent} />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          position: "relative",
          marginTop: 14,
          paddingTop: 10,
          borderTop: `1px solid ${t.line}`,
          display: "flex",
          alignItems: "center",
          gap: 8,
          color: t.muted,
          fontSize: 11,
        }}
      >
        <span style={{ width: 14, height: 14, display: "inline-flex" }}>
          <Glyph tab={tab} color={t.accent} />
        </span>
        <span>=</span>
        {SCALES.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setScale(n)}
            aria-pressed={scale === n}
            style={{
              border: 0,
              borderRadius: 6,
              padding: "2px 7px",
              fontFamily: MONO,
              fontSize: 11,
              fontVariantNumeric: "tabular-nums",
              cursor: "pointer",
              background: scale === n ? t.raised : "transparent",
              color: scale === n ? t.ink : t.muted,
              boxShadow: scale === n ? `0 1px 0 ${t.lineStrong}, ${t.accentGlow}` : "none",
            }}
          >
            {n}
          </button>
        ))}
        <span>{set.unit}</span>
      </div>
    </div>
  );
}
