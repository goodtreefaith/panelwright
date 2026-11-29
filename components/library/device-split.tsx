"use client";

// Device Split — single file, no dependencies besides React 18+.
// Copy this file into your app as components/device-split.tsx and render <DeviceSplit />.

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

const DEVICES = [
  { id: "mobile", name: "Mobile", count: 58420, share: 0.559 },
  { id: "desktop", name: "Desktop", count: 37150, share: 0.356 },
  { id: "tablet", name: "Tablet", count: 8930, share: 0.085 },
] as const;

const TICKS = 56;

function iconPath(id: string) {
  if (id === "mobile") return "M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm4 16.2h.01";
  if (id === "desktop") return "M4 5h16v10H4zM8 19h8M12 15v4";
  return "M6 4h12a1 1 0 0 1 1 1v12H5V5a1 1 0 0 1 1-1zM8 20h8";
}

export default function DeviceSplit({
  theme = "dark",
  accent = { h: 223, s: 0.65, v: 0.99 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [active, setActive] = useState<(typeof DEVICES)[number]["id"]>("mobile");
  const current = DEVICES.find((d) => d.id === active) ?? DEVICES[0];

  const ticks = Array.from({ length: TICKS }, (_, i) => {
    const pos = (i + 0.5) / TICKS;
    let acc = 0;
    let id: (typeof DEVICES)[number]["id"] = "tablet";
    for (const d of DEVICES) {
      acc += d.share;
      if (pos <= acc) {
        id = d.id;
        break;
      }
    }
    const ang = -Math.PI / 2 + (i / TICKS) * Math.PI * 2;
    const r0 = 46;
    const r1 = 62;
    return {
      id,
      x1: 80 + Math.cos(ang) * r0,
      y1: 80 + Math.sin(ang) * r0,
      x2: 80 + Math.cos(ang) * r1,
      y2: 80 + Math.sin(ang) * r1,
    };
  });

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 15,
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
            background: `radial-gradient(90% 60% at 50% 42%, ${t.accent}16, transparent 62%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
            <rect x="3" y="5" width="8" height="6" rx="1" />
            <rect x="13" y="8" width="8" height="11" rx="1" />
            <path d="M6 19h4" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Sessions by device</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
            30 DAYS
          </span>
        </div>

        <div style={{ display: "grid", placeItems: "center", marginTop: 6 }}>
          <svg width="168" height="168" viewBox="0 0 160 160" role="img" aria-label={`${current.name} ${Math.round(current.share * 100)} percent`}>
            {ticks.map((tick, i) => {
              const on = tick.id === active;
              return (
                <line
                  key={i}
                  x1={tick.x1}
                  y1={tick.y1}
                  x2={tick.x2}
                  y2={tick.y2}
                  stroke={t.accent}
                  strokeWidth={on ? 3.1 : 2.4}
                  strokeLinecap="round"
                  opacity={on ? 1 : 0.28}
                />
              );
            })}
            <text x="80" y="76" textAnchor="middle" fontSize="26" fontWeight="650" fill={t.ink} fontFamily={SANS}>
              {Math.round(current.share * 100)}%
            </text>
            <text x="80" y="92" textAnchor="middle" fontSize="8" letterSpacing="1.4" fill={t.muted} fontFamily={MONO}>
              {current.name.toUpperCase()}
            </text>
          </svg>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {DEVICES.map((d) => {
            const on = d.id === active;
            return (
              <button
                key={d.id}
                type="button"
                aria-pressed={on}
                onClick={() => setActive(d.id)}
                style={{
                  display: "grid",
                  gridTemplateColumns: "16px 1fr auto auto",
                  gap: 8,
                  alignItems: "center",
                  border: 0,
                  borderRadius: 8,
                  background: on ? t.raised : "transparent",
                  color: t.ink,
                  font: "inherit",
                  padding: "7px 8px",
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="1.8" opacity={on ? 1 : 0.45} aria-hidden>
                  <path d={iconPath(d.id)} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span style={{ fontSize: 13, fontWeight: on ? 640 : 500 }}>{d.name}</span>
                <span style={{ fontFamily: MONO, fontSize: 12, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>
                  {d.count.toLocaleString()}
                </span>
                <span style={{ fontFamily: MONO, fontSize: 12, fontWeight: 650, width: 48, textAlign: "right", fontVariantNumeric: "tabular-nums", color: on ? t.ink : t.ink2 }}>
                  {(d.share * 100).toFixed(1)}%
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
