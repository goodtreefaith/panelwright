"use client";

// Sync Conflict — single file, no dependencies besides React 18+.
// Copy this file into your app as components/sync-conflict.tsx and render <SyncConflict />.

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

type Row = { name: string; state: "done" | "run" | "wait" | "conflict" };

const SEED: Row[] = [
  { name: "brand-kit.zip", state: "done" },
  { name: "roadmap.md", state: "done" },
  { name: "Q4-plan.fig", state: "run" },
  { name: "logo-final.svg", state: "wait" },
];

export default function SyncConflict({
  theme = "dark",
  accent = { h: 221, s: 0.6, v: 0.87 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [rows, setRows] = useState<Row[]>(SEED);
  const [keep, setKeep] = useState<"local" | "cloud" | null>(null);
  const done = rows.filter((r) => r.state === "done").length;
  const conflict = rows.find((r) => r.state === "conflict");
  const pct = Math.round((done / (rows.length || 1)) * 100);

  const resolve = (side: "local" | "cloud") => {
    setKeep(side);
    setRows((xs) => xs.map((r) => (r.state === "conflict" ? { ...r, state: "done" } : r)));
  };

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
      <style>{`@keyframes sy-spin { to { transform: rotate(360deg); } }`}</style>
      <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 56, pointerEvents: "none", background: `linear-gradient(180deg, transparent, hsl(${accent.h} ${accent.s * 100}% 50% / 0.16))` }} />
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M21 12a9 9 0 0 0-9-9 9 9 0 0 0-6.2 2.5L3 8" />
            <path d="M3 3v5h5" />
            <path d="M3 12a9 9 0 0 0 9 9 9 9 0 0 0 6.2-2.5L21 16" />
            <path d="M21 21v-5h-5" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Syncing</span>
          <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 5, borderRadius: 99, border: `1px solid hsl(${accent.h} ${accent.s * 100}% 60% / 0.4)`, color: t.accent, fontSize: 10.5, fontWeight: 650, padding: "3px 8px" }}>
            <span style={{ width: 6, height: 6, borderRadius: 99, background: t.accent }} />
            {conflict ? "Conflict" : done === rows.length ? "Done" : "Running"}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 12 }}>
          <span style={{ fontSize: 30, fontWeight: 680, letterSpacing: "-0.04em", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{done}</span>
          <span style={{ fontSize: 12.5, color: t.ink2 }}>of {rows.length} files synced</span>
        </div>

        <div style={{ position: "relative", height: 6, marginTop: 10, borderRadius: 99, background: t.sunken, overflow: "hidden" }}>
          <div aria-hidden style={{ position: "absolute", inset: 0, backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 4px)` }} />
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${pct}%`, background: t.accent }} />
        </div>

        <div style={{ display: "grid", gap: 6, marginTop: 12 }}>
          {rows.map((r) => (
            <button
              key={r.name}
              type="button"
              onClick={() => {
                if (r.state === "run") setRows((xs) => xs.map((x) => (x.name === r.name ? { ...x, state: "conflict" } : x)));
              }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                width: "100%",
                textAlign: "left",
                border: 0,
                background: "transparent",
                color: r.state === "wait" ? t.muted : t.ink,
                font: "inherit",
                fontFamily: MONO,
                fontSize: 12,
                padding: "3px 0",
                cursor: r.state === "run" ? "pointer" : "default",
              }}
            >
              {r.state === "done" && (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.ok} strokeWidth="2.4" aria-hidden><path d="M5 12.5 10 17.5 19 7" /></svg>
              )}
              {r.state === "run" && <span style={{ width: 12, height: 12, borderRadius: 99, border: `1.5px solid ${t.accent}`, borderTopColor: "transparent", animation: "sy-spin .8s linear infinite" }} />}
              {r.state === "wait" && <span style={{ width: 6, height: 6, margin: "0 3px", borderRadius: 99, background: t.muted }} />}
              {r.state === "conflict" && (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.warn} strokeWidth="2" aria-hidden><path d="M12 3 2 20h20z" /><path d="M12 10v4" /></svg>
              )}
              <span>{r.name}</span>
              {r.state === "conflict" && <span style={{ marginLeft: "auto", fontFamily: SANS, fontSize: 10, color: t.warn }}>Choose a version</span>}
            </button>
          ))}
        </div>

        {conflict && (
          <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
            <button type="button" onClick={() => resolve("local")} style={choiceBtn(t.line, t.ink, t.raised)}>Keep mine · 10:42</button>
            <button type="button" onClick={() => resolve("cloud")} style={choiceBtn(t.line, t.ink, t.raised)}>Keep cloud · 10:40</button>
          </div>
        )}
        {keep && <div style={{ marginTop: 8, fontSize: 11, color: t.ink2 }}>Kept the {keep === "local" ? "local" : "cloud"} copy of Q4-plan.fig.</div>}
      </div>
    </div>
  );
}

function choiceBtn(line: string, ink: string, bg: string) {
  return {
    flex: 1,
    borderRadius: 8,
    border: `1px solid ${line}`,
    background: bg,
    color: ink,
    font: "inherit",
    fontSize: 11,
    fontWeight: 620,
    padding: "7px 8px",
    cursor: "pointer",
  } as const;
}
