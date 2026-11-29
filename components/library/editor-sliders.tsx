"use client";

// Editor Sliders — single file, no dependencies besides React 18+.
// Copy this file into your app as components/editor-sliders.tsx and render <EditorSliders />.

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

type Slider = { key: string; label: string; min: number; max: number; unit: string; init: number };

const SLIDERS: Slider[] = [
  { key: "blur", label: "Blur", min: 0, max: 40, unit: "px", init: 12 },
  { key: "spread", label: "Spread", min: 0, max: 60, unit: "px", init: 24 },
  { key: "opacity", label: "Opacity", min: 0, max: 100, unit: "%", init: 64 },
  { key: "radius", label: "Radius", min: 0, max: 48, unit: "px", init: 14 },
];

export default function EditorSliders({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [values, setValues] = useState<Record<string, number>>(() =>
    Object.fromEntries(SLIDERS.map((s) => [s.key, s.init])),
  );

  return (
    <div
      style={{
        width: 326,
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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Shadow editor</div>
        <span style={{ marginLeft: "auto", fontSize: 9.5, color: t.muted, fontFamily: "ui-monospace, monospace" }}>
          live css
        </span>
      </div>

      {/* preview swatch */}
      <div
        style={{
          marginTop: 12,
          height: 62,
          borderRadius: 10,
          background: t.panel,
          display: "grid",
          placeItems: "center",
        }}
      >
        <div
          style={{
            width: 54,
            height: 34,
            borderRadius: values.radius / 3,
            background: t.bg,
            border: `1px solid ${t.line}`,
            boxShadow: `0 ${values.spread / 3}px ${values.blur}px rgba(0,0,0,${values.opacity / 100 * 0.4})`,
            transition: "box-shadow 0.1s linear",
          }}
        />
      </div>

      <div style={{ marginTop: 14, display: "grid", gap: 13 }}>
        {SLIDERS.map((s) => {
          const v = values[s.key];
          const pct = ((v - s.min) / (s.max - s.min)) * 100;
          return (
            <div key={s.key}>
              <div style={{ display: "flex", alignItems: "baseline", marginBottom: 4 }}>
                <span style={{ fontSize: 11.5, color: t.ink2 }}>{s.label}</span>
                <span
                  style={{
                    marginLeft: "auto",
                    fontFamily: "ui-monospace, monospace",
                    fontSize: 10.5,
                    color: t.muted,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {v}
                  {s.unit}
                </span>
              </div>
              <div style={{ position: "relative", height: 18, display: "flex", alignItems: "center" }}>
                <div style={{ position: "absolute", left: 0, right: 0, height: 4, borderRadius: 999, background: t.panel }} />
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
                  min={s.min}
                  max={s.max}
                  value={v}
                  onChange={(e) => setValues((p) => ({ ...p, [s.key]: Number(e.target.value) }))}
                  aria-label={s.label}
                  style={{
                    position: "relative",
                    width: "100%",
                    height: 18,
                    margin: 0,
                    background: "transparent",
                    appearance: "none",
                    opacity: 0,
                    cursor: "pointer",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 14,
          paddingTop: 10,
          borderTop: `1px solid ${t.line}`,
          fontFamily: "ui-monospace, monospace",
          fontSize: 9.5,
          color: t.muted,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        box-shadow: 0 {Math.round(values.spread / 3)}px {values.blur}px rgba(0,0,0,.
        {(values.opacity / 100 * 0.4).toFixed(2)})
      </div>
    </div>
  );
}
