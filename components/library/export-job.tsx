"use client";

// Export Job — single file, no dependencies besides React 18+.
// Copy this file into your app as components/export-job.tsx and render <ExportJob />.

import { useEffect, useState } from "react";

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = "ui-monospace, monospace";
const TOTAL_ROWS = 48210;

type Fmt = "CSV" | "XLSX" | "JSON";

export default function ExportJob({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [fmt, setFmt] = useState<Fmt>("CSV");
  const [pct, setPct] = useState(0);
  const [running, setRunning] = useState(false);
  const done = pct >= 100;

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setPct((p) => {
        const n = Math.min(100, p + 3 + Math.random() * 5);
        if (n >= 100) setRunning(false);
        return n;
      });
    }, 160);
    return () => clearInterval(id);
  }, [running]);

  const start = () => {
    setPct(0);
    setRunning(true);
  };
  const rows = Math.round((Math.min(pct, 100) / 100) * TOTAL_ROWS);
  const size = fmt === "CSV" ? 6.4 : fmt === "XLSX" ? 4.1 : 9.8;
  const c = done ? t.ok : t.accent;

  return (
    <div
      style={{
        width: 336,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span
          style={{ width: 34, height: 34, borderRadius: 9, background: `${c}16`, display: "grid", placeItems: "center", flexShrink: 0 }}
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19h14" />
          </svg>
        </span>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>Export customers</div>
          <div style={{ fontSize: 10.5, color: t.muted, fontFamily: MONO }}>customers-2026-11.{fmt.toLowerCase()}</div>
        </div>
        <span style={{ marginLeft: "auto", fontSize: 18, fontWeight: 600, fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: c }}>
          {Math.floor(pct)}%
        </span>
      </div>

      <div style={{ height: 5, borderRadius: 999, background: t.panel, overflow: "hidden", marginTop: 14, border: `1px solid ${t.line}` }}>
        <div style={{ width: `${pct}%`, height: "100%", background: c, transition: "width 0.16s linear" }} />
      </div>

      <div style={{ display: "flex", marginTop: 8, fontSize: 10.5, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
        <span>
          {rows.toLocaleString()} / {TOTAL_ROWS.toLocaleString()} rows
        </span>
        <span style={{ marginLeft: "auto" }}>{done ? `${size.toFixed(1)} MB` : running ? "~ 4s left" : "ready"}</span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 14 }}>
        <span style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted, marginRight: 4 }}>Format</span>
        {(["CSV", "XLSX", "JSON"] as Fmt[]).map((f) => (
          <button
            key={f}
            onClick={() => !running && setFmt(f)}
            aria-label={`Export as ${f}`}
            style={{
              border: `1px solid ${fmt === f ? t.ink : t.line}`,
              background: fmt === f ? t.ink : "transparent",
              color: fmt === f ? t.bg : t.ink2,
              borderRadius: 6,
              padding: "3px 9px",
              fontSize: 10.5,
              fontFamily: MONO,
              cursor: running ? "default" : "pointer",
              opacity: running && fmt !== f ? 0.5 : 1,
            }}
          >
            {f}
          </button>
        ))}
      </div>

      <button
        onClick={done || !running ? start : undefined}
        disabled={running}
        aria-label={done ? "Download export" : "Start export"}
        style={{
          marginTop: 14,
          width: "100%",
          height: 34,
          borderRadius: 8,
          border: done ? 0 : `1px solid ${t.ink}`,
          background: done ? t.ok : running ? "transparent" : t.ink,
          color: done ? "#fff" : running ? t.muted : t.bg,
          fontSize: 11.5,
          fontWeight: 550,
          fontFamily: "inherit",
          cursor: running ? "default" : "pointer",
        }}
      >
        {done ? "Download file" : running ? "Preparing…" : "Start export"}
      </button>
      {done && (
        <button
          onClick={start}
          aria-label="Export again"
          style={{ display: "block", margin: "8px auto 0", border: 0, background: "transparent", color: t.muted, fontSize: 10.5, fontFamily: MONO, cursor: "pointer" }}
        >
          run again
        </button>
      )}
    </div>
  );
}
