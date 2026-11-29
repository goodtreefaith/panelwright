"use client";

// Storage Bar — single file, no dependencies besides React 18+.
// Copy this file into your app as components/storage-bar.tsx and render <StorageBar />.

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

type Seg = { label: string; gb: number; files: string; color: string };

const TOTAL = 250;
const SEGS: Seg[] = [
  { label: "Photos", gb: 84.2, files: "12,480 files", color: "#0a6c86" },
  { label: "Videos", gb: 61.5, files: "318 files", color: "#1b7f4c" },
  { label: "Documents", gb: 18.3, files: "2,904 files", color: "#9a6200" },
  { label: "Other", gb: 12.0, files: "1,172 files", color: "#6f7c82" },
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
        <div style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          Team · 250 GB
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
            fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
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
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 5, fontSize: 9.5, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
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
              <div style={{ fontSize: 9.5, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>{s.files}</div>
            </div>
            <span style={{ marginLeft: "auto", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 11, color: t.ink, fontVariantNumeric: "tabular-nums" }}>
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
