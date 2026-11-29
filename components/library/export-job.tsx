"use client";

// Export Job — single file, no dependencies besides React 18+.
// Copy this file into your app as components/export-job.tsx and render <ExportJob />.

import { useEffect, useState, type ReactNode } from "react";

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';
const TOTAL = 12480;
const START = 2913;
const STEPS = ["Querying rows...", "Formatting CSV", "Compressing"];

function Ico({ c, size = 14, children }: { c: string; size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flex: "none" }}>
      {children}
    </svg>
  );
}

export default function ExportJob({
  theme = "dark",
  accent = { h: 192, s: 0.72, v: 0.92 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [rows, setRows] = useState(START);
  const [running, setRunning] = useState(true);
  const done = rows >= TOTAL;
  const pct = rows === START ? 21 : Math.min(100, Math.round((rows / (TOTAL || 1)) * 100));
  const left = done ? 0 : Math.max(1, Math.round(((TOTAL - rows) / ((TOTAL - START) || 1)) * 5));
  const step = done ? 3 : pct >= 78 ? 2 : pct >= 45 ? 1 : 0;
  const wash = `hsl(${accent.h} ${accent.s * 100}% 55% / 0.18)`;

  useEffect(() => {
    if (!running || done) return;
    const id = window.setInterval(() => setRows((r) => Math.min(TOTAL, r + 340)), 450);
    return () => window.clearInterval(id);
  }, [running, done]);

  const status = !running && !done ? "Cancelled" : done ? "Ready" : "Running";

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
          ? "inset 0 1px 0 rgba(255,255,255,0.05), 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "inset 0 1px 0 rgba(255,255,255,0.9), 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {t.dark && <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(90% 40% at 50% 115%, ${wash}, transparent 70%)` }} />}
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 22, height: 22, borderRadius: 6, background: t.accentSoft, color: t.accent, display: "grid", placeItems: "center", fontFamily: MONO, fontSize: 7, fontWeight: 800, letterSpacing: "0.04em" }}>CSV</span>
          <span style={{ fontSize: 13.5, fontWeight: 680 }}>Customers export</span>
          <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 5, borderRadius: 999, padding: "3px 8px", background: t.accentSoft, color: status === "Cancelled" ? t.warn : t.accent, fontSize: 11, fontWeight: 650 }}>
            <span style={{ width: 6, height: 6, borderRadius: 99, background: "currentColor" }} />
            {status}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 14 }}>
          <span style={{ fontSize: 34, fontWeight: 680, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{pct}%</span>
          <span style={{ fontSize: 13, color: t.ink2 }}>{done ? "finished" : running ? `about ${left}s left` : "stopped"}</span>
        </div>
        <div style={{ position: "relative", marginTop: 10, height: 8 }}>
          <div aria-hidden style={{ position: "absolute", inset: 0, backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 5px)`, opacity: 0.85 }} />
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${pct}%`, background: t.accent, borderRadius: 2, boxShadow: t.accentGlow }} />
        </div>
        <div style={{ marginTop: 6, fontFamily: MONO, fontSize: 10.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          {rows.toLocaleString()} of {TOTAL.toLocaleString()} rows
        </div>

        <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 7 }}>
          {STEPS.map((label, i) => {
            const state = !running && !done ? "wait" : i < step ? "done" : i === step && !done ? "now" : done ? "done" : "wait";
            return (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, color: state === "wait" ? t.muted : t.ink }}>
                <span style={{ width: 14, height: 14, borderRadius: 99, border: `1.5px solid ${state === "wait" ? t.lineStrong : t.accent}`, display: "grid", placeItems: "center", boxShadow: state === "now" ? t.accentGlow : "none" }}>
                  {state === "done" ? <span style={{ width: 6, height: 6, borderRadius: 99, background: t.accent }} /> : state === "now" ? <span style={{ width: 6, height: 6, borderRadius: 99, background: t.accent }} /> : null}
                </span>
                {label.replace("...", state === "done" ? "" : "...")}
              </div>
            );
          })}
        </div>

        {done ? (
          <button
            onClick={() => { setRows(START); setRunning(true); }}
            style={{ marginTop: 14, width: "100%", height: 40, borderRadius: 12, border: 0, background: t.accent, color: t.dark ? "#062028" : "#fff", font: "inherit", fontSize: 13, fontWeight: 680, cursor: "pointer" }}
          >
            Download CSV
          </button>
        ) : (
          <button
            onClick={() => setRunning(false)}
            disabled={!running}
            style={{ marginTop: 14, width: "100%", height: 40, borderRadius: 12, border: `1px solid ${t.line}`, background: t.raised, color: running ? t.ink : t.muted, font: "inherit", fontSize: 13, fontWeight: 650, cursor: running ? "pointer" : "default", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6 }}
          >
            <Ico c="currentColor" size={12}><path d="M6 6l12 12M18 6 6 18" /></Ico>
            {running ? "Cancel" : "Cancelled"}
          </button>
        )}
        {!running && !done && (
          <button onClick={() => setRunning(true)} style={{ marginTop: 8, width: "100%", border: 0, background: "transparent", color: t.accent, font: "inherit", fontSize: 12, fontWeight: 650, cursor: "pointer" }}>
            Resume
          </button>
        )}
      </div>
    </div>
  );
}
