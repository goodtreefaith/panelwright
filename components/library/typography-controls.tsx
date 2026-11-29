"use client";

// Typography Controls — single file, no dependencies besides React 18+.
// Copy this file into your app as components/typography-controls.tsx and render <TypographyControls />.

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

type Family = { name: string; stack: string };

const FAMILIES: Family[] = [
  { name: "Inter", stack: 'Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif' },
  { name: "Georgia", stack: 'Georgia, "Times New Roman", serif' },
  { name: "Playfair Display", stack: '"Playfair Display", Georgia, serif' },
  { name: "JetBrains Mono", stack: '"JetBrains Mono", ui-monospace, monospace' },
  { name: "Avenir Next", stack: '"Avenir Next", "Segoe UI", sans-serif' },
];
const WEIGHTS: number[] = [300, 400, 500, 600, 700];
const WEIGHT_NAMES: Record<number, string> = { 300: "Light", 400: "Regular", 500: "Medium", 600: "Semibold", 700: "Bold" };

export default function TypographyControls({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [family, setFamily] = useState("Georgia");
  const [size, setSize] = useState(28);
  const [weight, setWeight] = useState(600);
  const [tracking, setTracking] = useState(-0.02);

  const stack = (FAMILIES.find((f) => f.name === family) ?? FAMILIES[0]).stack;
  const label = {
    fontSize: 10,
    letterSpacing: "0.12em",
    textTransform: "uppercase" as const,
    fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
    color: t.muted,
  };
  const stepBtn = (disabled: boolean) => ({
    width: 28,
    height: 28,
    border: "none",
    background: "transparent",
    color: disabled ? t.line : t.ink2,
    cursor: disabled ? "default" : "pointer",
    fontSize: 15,
    fontFamily: "inherit",
    padding: 0,
  });
  const pct = ((tracking + 0.1) / 0.3) * 100;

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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Text style</div>
        <span style={{ marginLeft: "auto", fontSize: 9.5, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          Heading / H2
        </span>
      </div>

      <div
        style={{
          marginTop: 12,
          height: 84,
          padding: "0 14px",
          borderRadius: 10,
          background: t.panel,
          display: "flex",
          alignItems: "center",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            fontFamily: stack,
            fontSize: size,
            fontWeight: weight,
            letterSpacing: `${tracking}em`,
            lineHeight: 1.1,
            color: t.ink,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          Quiet confidence
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 10, marginTop: 14, alignItems: "end" }}>
        <div>
          <div style={label}>Family</div>
          <div style={{ position: "relative", marginTop: 5 }}>
            <select
              aria-label="Font family"
              value={family}
              onChange={(e) => setFamily(e.target.value)}
              style={{
                appearance: "none",
                width: "100%",
                height: 30,
                padding: "0 26px 0 10px",
                borderRadius: 8,
                border: `1px solid ${t.line}`,
                background: t.panel,
                color: t.ink,
                fontSize: 12,
                fontFamily: "inherit",
                cursor: "pointer",
              }}
            >
              {FAMILIES.map((f) => (
                <option key={f.name} value={f.name}>
                  {f.name}
                </option>
              ))}
            </select>
            <svg width="10" height="10" viewBox="0 0 10 10" style={{ position: "absolute", right: 9, top: 10, pointerEvents: "none", color: t.muted }}>
              <path d="M2 3.8 L5 6.8 L8 3.8" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
        <div>
          <div style={label}>Size</div>
          <div style={{ display: "flex", alignItems: "center", marginTop: 5, height: 30, borderRadius: 8, border: `1px solid ${t.line}`, background: t.panel }}>
            <button aria-label="Decrease size" disabled={size <= 10} onClick={() => setSize((s) => Math.max(10, s - 1))} style={stepBtn(size <= 10)}>
              −
            </button>
            <span style={{ width: 30, textAlign: "center", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 11.5, fontVariantNumeric: "tabular-nums" }}>{size}</span>
            <button aria-label="Increase size" disabled={size >= 40} onClick={() => setSize((s) => Math.min(40, s + 1))} style={stepBtn(size >= 40)}>
              +
            </button>
          </div>
        </div>
      </div>

      <div style={{ ...label, marginTop: 14 }}>Weight</div>
      <div style={{ display: "flex", gap: 3, marginTop: 5, padding: 3, borderRadius: 9, background: t.panel }}>
        {WEIGHTS.map((w) => (
          <button
            key={w}
            aria-label={`Weight ${w} ${WEIGHT_NAMES[w]}`}
            aria-pressed={weight === w}
            onClick={() => setWeight(w)}
            style={{
              flex: 1,
              height: 26,
              borderRadius: 6,
              border: "none",
              background: weight === w ? t.bg : "transparent",
              boxShadow: weight === w ? `0 1px 3px rgba(0,0,0,.12), 0 0 0 1px ${t.line}` : "none",
              color: weight === w ? t.ink : t.muted,
              fontWeight: w,
              fontSize: 12,
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            Aa
          </button>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "baseline", marginTop: 14 }}>
        <span style={label}>Letter spacing</span>
        <span style={{ marginLeft: "auto", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 10.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          {tracking >= 0 ? "+" : ""}
          {tracking.toFixed(2)}em
        </span>
      </div>
      <div style={{ position: "relative", height: 18, display: "flex", alignItems: "center", marginTop: 2 }}>
        <div style={{ position: "absolute", left: 0, right: 0, height: 4, borderRadius: 999, background: t.panel }} />
        <div style={{ position: "absolute", left: "33.3%", width: 1, height: 10, background: t.line }} />
        <div style={{ position: "absolute", left: 0, width: `${pct}%`, height: 4, borderRadius: 999, background: t.accent }} />
        <div
          style={{
            position: "absolute",
            left: `calc(${pct}% - 7px)`,
            width: 14,
            height: 14,
            borderRadius: 999,
            background: t.bg,
            border: `2px solid ${t.accent}`,
            boxShadow: "0 1px 3px rgba(0,0,0,.18)",
            pointerEvents: "none",
          }}
        />
        <input
          type="range"
          min={-0.1}
          max={0.2}
          step={0.01}
          value={tracking}
          onChange={(e) => setTracking(Number(e.target.value))}
          aria-label="Letter spacing"
          style={{ position: "relative", width: "100%", height: 18, margin: 0, appearance: "none", background: "transparent", opacity: 0, cursor: "pointer" }}
        />
      </div>

      <div style={{ marginTop: 12, paddingTop: 10, borderTop: `1px solid ${t.line}`, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 9.5, color: t.muted, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
        {family} · {WEIGHT_NAMES[weight]} {weight} · {size}px · {tracking.toFixed(2)}em
      </div>
    </div>
  );
}
