"use client";

// Driver Tree — single file, no dependencies besides React 18+.
// Copy this file into your app as components/driver-tree.tsx and render <DriverTree />.

import { useRef, useState } from "react";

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

const BASE_V = 12400;
const BASE_C = 3.2;
const BASE_A = 86;

const CHANNELS = [
  { id: "all", label: "All channels", detail: "3 channels", visitors: 12400 },
  { id: "paid", label: "Paid", detail: "1 channel", visitors: 8200 },
  { id: "organic", label: "Organic", detail: "2 channels", visitors: 4200 },
] as const;

function TickSlider({
  min,
  max,
  value,
  onChange,
  tick,
}: {
  min: number;
  max: number;
  value: number;
  onChange: (v: number) => void;
  tick: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const pct = Math.min(1, Math.max(0, (value - min) / (max - min || 1)));
  const setFrom = (clientX: number) => {
    const box = ref.current?.getBoundingClientRect();
    if (!box || box.width === 0) return;
    const p = Math.min(1, Math.max(0, (clientX - box.left) / box.width));
    onChange(min + p * (max - min));
  };
  return (
    <div
      ref={ref}
      role="slider"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={Math.round(value)}
      tabIndex={0}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        setFrom(e.clientX);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) setFrom(e.clientX);
      }}
      style={{ position: "relative", height: 18, cursor: "pointer", touchAction: "none" }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 8,
          height: 3,
          backgroundImage: `repeating-linear-gradient(90deg, ${tick} 0 1px, transparent 1px 4px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: `calc(${pct * 100}% - 7px)`,
          top: 2,
          width: 14,
          height: 14,
          borderRadius: 999,
          background: "#fff",
          boxShadow: "0 1px 3px rgba(0,0,0,0.45)",
        }}
      />
    </div>
  );
}

function delta(value: number, base: number) {
  const p = ((value - base) / (base || 1)) * 100;
  const rounded = Math.round(p);
  if (rounded === 0) return "0%";
  return `${rounded > 0 ? "+" : ""}${rounded}%`;
}

export default function DriverTree({
  theme = "dark",
  accent = { h: 258, s: 0.49, v: 0.9 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [visitors, setVisitors] = useState(BASE_V);
  const [conv, setConv] = useState(BASE_C);
  const [aov, setAov] = useState(BASE_A);
  const [channel, setChannel] = useState<(typeof CHANNELS)[number]["id"]>("all");
  const [menu, setMenu] = useState(false);

  const revenue = visitors * (conv / 100) * aov;
  const baseRev = BASE_V * (BASE_C / 100) * BASE_A;
  const revDelta = ((revenue - baseRev) / (baseRev || 1)) * 100;
  const atBase = Math.abs(revenue - baseRev) < 1;
  const current = CHANNELS.find((c) => c.id === channel) ?? CHANNELS[0];
  const mix = Math.round(visitors) === current.visitors ? current.detail : "Custom mix";

  const reset = () => {
    setVisitors(BASE_V);
    setConv(BASE_C);
    setAov(BASE_A);
    setChannel("all");
    setMenu(false);
  };

  const cards = [
    {
      key: "visitors",
      title: "Visitors",
      value: Math.round(visitors).toLocaleString(),
      sub: mix,
      change: delta(visitors, BASE_V),
      up: visitors >= BASE_V,
      slider: <TickSlider min={2000} max={22800} value={visitors} onChange={setVisitors} tick={t.lineStrong} />,
    },
    {
      key: "conv",
      title: "Conversion",
      value: `${conv.toFixed(2)}%`,
      sub: "of visitors buy",
      change: delta(conv, BASE_C),
      up: conv >= BASE_C,
      slider: <TickSlider min={0} max={6.4} value={conv} onChange={setConv} tick={t.lineStrong} />,
    },
    {
      key: "aov",
      title: "Order value",
      value: `$${aov.toFixed(2)}`,
      sub: "per order",
      change: delta(aov, BASE_A),
      up: aov >= BASE_A,
      slider: <TickSlider min={20} max={152} value={aov} onChange={setAov} tick={t.lineStrong} />,
    },
  ];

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
            background: `radial-gradient(120% 70% at 50% -20%, ${t.accent}14, transparent 55%), radial-gradient(70% 36% at 50% 120%, ${t.accent}16, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
            <rect x="3" y="3" width="6" height="6" rx="1" />
            <rect x="15" y="3" width="6" height="6" rx="1" />
            <rect x="9" y="15" width="6" height="6" rx="1" />
            <path d="M6 9v3h6M12 12v3" fill="none" stroke={t.bg} strokeWidth="1.4" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Revenue drivers</span>
          <button
            type="button"
            onClick={reset}
            style={{
              marginLeft: "auto",
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              border: `1px solid ${t.line}`,
              background: "transparent",
              color: t.ink2,
              borderRadius: 8,
              padding: "3px 8px",
              font: "inherit",
              fontSize: 10.5,
              cursor: "pointer",
            }}
          >
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M4 12a8 8 0 1 0 2-5" strokeLinecap="round" />
              <path d="M4 4v5h5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Reset
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 12 }}>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
            ${Math.round(revenue).toLocaleString()}
          </span>
          <span style={{ fontSize: 12, color: atBase ? t.muted : revDelta >= 0 ? t.ok : t.bad, fontVariantNumeric: "tabular-nums" }}>
            {atBase ? "Baseline" : `${revDelta >= 0 ? "+" : ""}${revDelta.toFixed(1)}%`}
          </span>
        </div>
        <div style={{ marginTop: 3, fontFamily: MONO, fontSize: 10.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          {Math.round(visitors).toLocaleString()} visitors × {conv.toFixed(2)}% × ${aov.toFixed(2)}
        </div>

        <div style={{ position: "relative", marginTop: 14, paddingLeft: 12 }}>
          <div style={{ position: "absolute", left: 3, top: 16, bottom: 16, borderLeft: `1px dashed ${t.lineStrong}` }} />
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {cards.map((card) => (
              <div key={card.key} style={{ borderRadius: 12, border: `1px solid ${t.line}`, background: t.dark ? "rgba(255,255,255,0.03)" : t.sunken, padding: "8px 10px 6px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontSize: 12.5, fontWeight: 620 }}>{card.title}</span>
                  {card.key === "visitors" && (
                    <span style={{ position: "relative" }}>
                      <button
                        type="button"
                        onClick={() => setMenu((v) => !v)}
                        style={{
                          border: `1px solid ${t.line}`,
                          background: t.raised,
                          color: t.ink2,
                          borderRadius: 6,
                          padding: "2px 6px",
                          font: "inherit",
                          fontSize: 10,
                          cursor: "pointer",
                        }}
                      >
                        By channel ▾
                      </button>
                      {menu && (
                        <div
                          style={{
                            position: "absolute",
                            top: 22,
                            left: 0,
                            zIndex: 2,
                            background: t.raised,
                            border: `1px solid ${t.lineStrong}`,
                            borderRadius: 8,
                            padding: 4,
                            minWidth: 120,
                            boxShadow: "0 10px 24px rgba(0,0,0,0.35)",
                          }}
                        >
                          {CHANNELS.map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => {
                                setChannel(c.id);
                                setVisitors(c.visitors);
                                setMenu(false);
                              }}
                              style={{
                                display: "block",
                                width: "100%",
                                textAlign: "left",
                                border: 0,
                                borderRadius: 5,
                                background: channel === c.id ? t.sunken : "transparent",
                                color: t.ink,
                                font: "inherit",
                                fontSize: 11,
                                padding: "5px 6px",
                                cursor: "pointer",
                              }}
                            >
                              {c.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </span>
                  )}
                  <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 13, fontWeight: 650, fontVariantNumeric: "tabular-nums" }}>
                    {card.value}
                  </span>
                </div>
                <div style={{ fontSize: 10.5, color: t.muted, marginTop: 1 }}>{card.sub}</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 8, alignItems: "center" }}>
                  {card.slider}
                  <span style={{ fontFamily: MONO, fontSize: 10, color: card.change === "0%" ? t.muted : card.up ? t.ok : t.bad, fontVariantNumeric: "tabular-nums" }}>
                    {card.change}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
