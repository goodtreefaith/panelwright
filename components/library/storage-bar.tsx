"use client";

// Storage Bar — single file, no dependencies besides React 18+.
// Copy this file into your app as components/storage-bar.tsx and render <StorageBar />.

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

type Seg = { label: string; gb: number; files: string; color: string };

const TOTAL = 250;
const SEGS: Seg[] = [
  { label: "Photos", gb: 84.2, files: "12,480 files", color: "#4b5bd6" },
  { label: "Videos", gb: 61.5, files: "318 files", color: "#1f8a5b" },
  { label: "Documents", gb: 18.3, files: "2,904 files", color: "#b8791a" },
  { label: "Other", gb: 12.0, files: "1,172 files", color: "#8a857c" },
];

export default function StorageBar({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number | null>(null);

  const used = SEGS.reduce((a, s) => a + s.gb, 0);
  const free = TOTAL - used;
  const pctUsed = (used / (TOTAL || 1)) * 100;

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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Cloud storage</div>
        <div style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: "ui-monospace, monospace" }}>
          Pro · 250 GB
        </div>
      </div>

      <div style={{ marginTop: 14, display: "flex", alignItems: "baseline", gap: 6 }}>
        <span style={{ fontSize: 30, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          {used.toFixed(1)}
        </span>
        <span style={{ fontSize: 12, color: t.muted }}>GB of {TOTAL} GB used</span>
        <span
          style={{
            marginLeft: "auto",
            fontSize: 10,
            fontFamily: "ui-monospace, monospace",
            color: pctUsed > 80 ? t.warn : t.ok,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {pctUsed.toFixed(0)}%
        </span>
      </div>

      <div
        style={{
          marginTop: 12,
          height: 14,
          borderRadius: 999,
          background: t.panel,
          display: "flex",
          gap: 2,
          overflow: "hidden",
          border: `1px solid ${t.line}`,
          padding: 1,
          boxSizing: "border-box",
        }}
      >
        {SEGS.map((s, i) => (
          <div
            key={s.label}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            title={`${s.label}: ${s.gb} GB`}
            style={{
              width: `${(s.gb / TOTAL) * 100}%`,
              background: s.color,
              borderRadius: i === 0 ? "999px 3px 3px 999px" : 3,
              opacity: hover === null || hover === i ? 1 : 0.3,
              transition: "opacity 0.15s ease",
            }}
          />
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 5, fontSize: 9.5, color: t.muted, fontFamily: "ui-monospace, monospace" }}>
        <span>0</span>
        <span>{free.toFixed(1)} GB free</span>
        <span>{TOTAL} GB</span>
      </div>

      <div style={{ marginTop: 14, display: "grid", gap: 2 }}>
        {SEGS.map((s, i) => (
          <div
            key={s.label}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              padding: "6px 8px",
              margin: "0 -8px",
              borderRadius: 8,
              background: hover === i ? t.panel : "transparent",
              opacity: hover === null || hover === i ? 1 : 0.55,
              transition: "background 0.15s ease, opacity 0.15s ease",
              cursor: "default",
            }}
          >
            <span style={{ width: 8, height: 8, borderRadius: 2, background: s.color, flexShrink: 0 }} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 12, color: t.ink2 }}>{s.label}</div>
              <div style={{ fontSize: 9.5, color: t.muted, fontFamily: "ui-monospace, monospace" }}>{s.files}</div>
            </div>
            <span style={{ marginLeft: "auto", fontFamily: "ui-monospace, monospace", fontSize: 11, color: t.ink, fontVariantNumeric: "tabular-nums" }}>
              {s.gb.toFixed(1)} GB
            </span>
          </div>
        ))}
      </div>

      <button
        aria-label="Manage storage"
        style={{
          marginTop: 12,
          width: "100%",
          height: 32,
          borderRadius: 8,
          border: `1px solid ${t.line}`,
          background: t.panel,
          color: t.ink,
          fontSize: 11.5,
          fontWeight: 550,
          cursor: "pointer",
          fontFamily: "inherit",
        }}
      >
        Manage storage
      </button>
    </div>
  );
}
