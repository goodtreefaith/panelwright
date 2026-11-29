"use client";

// Aspect Ratio Picker — single file, no dependencies besides React 18+.
// Copy this file into your app as components/aspect-ratio-picker.tsx and render <AspectRatioPicker />.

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

const RATIOS = [
  { label: "1:1", w: 1, h: 1, note: "Square" },
  { label: "4:5", w: 4, h: 5, note: "Portrait" },
  { label: "9:16", w: 9, h: 16, note: "Story" },
  { label: "16:9", w: 16, h: 9, note: "Wide" },
  { label: "4:3", w: 4, h: 3, note: "Photo" },
  { label: "21:9", w: 21, h: 9, note: "Cinema" },
];

export default function AspectRatioPicker({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [sel, setSel] = useState("16:9");
  const [locked, setLocked] = useState(true);

  return (
    <div
      style={{
        width: 332,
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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Crop aspect ratio</div>
        <button
          onClick={() => setLocked((l) => !l)}
          aria-label="Toggle lock"
          style={{
            marginLeft: "auto",
            display: "flex",
            alignItems: "center",
            gap: 4,
            border: `1px solid ${locked ? t.accent : t.line}`,
            background: locked ? `${t.accent}16` : "transparent",
            color: locked ? t.accent : t.muted,
            borderRadius: 5,
            padding: "2px 7px",
            fontSize: 9.5,
            fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
            cursor: "pointer",
          }}
        >
          <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
            <rect x="4" y="10" width="16" height="10" rx="2" />
            <path d={locked ? "M8 10V7a4 4 0 0 1 8 0v3" : "M8 10V7a4 4 0 0 1 7 0"} />
          </svg>
          {locked ? "locked" : "free"}
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 7, marginTop: 13 }}>
        {RATIOS.map((r) => {
          const active = sel === r.label;
          const boxW = 56;
          const boxH = (boxW * r.h) / r.w;
          const scale = Math.min(1, 40 / boxH, 56 / boxW);
          return (
            <button
              key={r.label}
              onClick={() => setSel(r.label)}
              style={{
                border: `1px solid ${active ? t.accent : t.line}`,
                background: active ? `${t.accent}0f` : "transparent",
                borderRadius: 8,
                padding: "10px 4px 8px",
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 6,
                font: "inherit",
                color: t.ink,
                transition: "border-color 0.14s ease, background 0.14s ease",
              }}
            >
              <div style={{ height: 42, display: "grid", placeItems: "center" }}>
                <div
                  style={{
                    width: boxW * scale,
                    height: boxH * scale,
                    borderRadius: 3,
                    border: `1.5px solid ${active ? t.accent : t.muted}`,
                    background: active ? `${t.accent}22` : t.panel,
                  }}
                />
              </div>
              <div style={{ fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 10, color: active ? t.accent : t.ink2 }}>
                {r.label}
              </div>
              <div style={{ fontSize: 8.5, color: t.muted }}>{r.note}</div>
            </button>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 13,
          paddingTop: 10,
          borderTop: `1px solid ${t.line}`,
          display: "flex",
          justifyContent: "space-between",
          fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
          fontSize: 10,
          color: t.muted,
        }}
      >
        <span>
          output <span style={{ color: t.ink2 }}>1920 × 1080</span>
        </span>
        <span>
          selected <span style={{ color: t.accent }}>{sel}</span>
        </span>
      </div>
    </div>
  );
}
