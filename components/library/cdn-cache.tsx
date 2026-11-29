"use client";

// CDN Cache — single file, no dependencies besides React 18+.
// Copy this file into your app as components/cdn-cache.tsx and render <CdnCache />.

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

const RANGES = ["1m", "1h", "1d"] as const;
type Range = (typeof RANGES)[number];

const EDGES = [
  { id: "fra", hit: 96 },
  { id: "iad", hit: 92 },
  { id: "sin", hit: 86 },
  { id: "gru", hit: 81 },
  { id: "syd", hit: 88 },
];

const LIVE = [1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1];

export default function CdnCache({
  theme = "dark",
  accent = { h: 15, s: 0.74, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [range, setRange] = useState<Range>("1h");
  const [path, setPath] = useState("/assets/app.js");
  const [purged, setPurged] = useState<string | null>(null);
  const ratio = range === "1m" ? 94 : range === "1h" ? 91 : 87;
  const reqs = range === "1m" ? "1,204" : range === "1h" ? "10,084" : "186,420";
  const saved = range === "1m" ? "180 MB" : range === "1h" ? "1.6 GB" : "28 GB";
  const chart = `hsl(${(accent.h + 177) % 360} ${Math.round(accent.s * 78)}% ${t.dark ? 58 : 36}%)`;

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% 120%, ${chart}22, transparent 55%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={chart} strokeWidth="2" aria-hidden>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.4 2.6 2.4 15.4 0 18M12 3c-2.4 2.6-2.4 15.4 0 18" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em", fontFamily: MONO }}>cdn.oversight.app</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 1, padding: 2, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
          {RANGES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              aria-pressed={range === r}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 7px",
                font: "inherit",
                fontSize: 9.5,
                cursor: "pointer",
                background: range === r ? t.raised : "transparent",
                color: range === r ? t.ink : t.muted,
                boxShadow: range === r ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{ratio}%</span>
        <span style={{ fontSize: 12, color: t.ink2 }}>hit ratio</span>
      </div>
      <div style={{ position: "relative", fontSize: 11, color: t.muted, marginTop: 2 }}>
        {reqs} requests · {saved} saved
      </div>

      <div style={{ position: "relative", marginTop: 8, height: 8, borderRadius: 4, background: t.raised }}>
        <div style={{ width: `${ratio}%`, height: "100%", borderRadius: 4, background: `linear-gradient(90deg, ${chart}99, ${chart})`, boxShadow: `0 0 16px ${chart}66` }} />
        <div style={{ position: "absolute", left: `${ratio}%`, top: -3, width: 2, height: 14, borderRadius: 1, background: t.ink }} />
      </div>

      <div style={{ position: "relative", marginTop: 14, display: "flex", alignItems: "center" }}>
        <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>LIVE REQUESTS</span>
        <span style={{ marginLeft: "auto", display: "flex", gap: 10, fontSize: 10, color: t.muted }}>
          <span><i style={{ display: "inline-block", width: 7, height: 7, borderRadius: 99, background: chart, marginRight: 4 }} />hit</span>
          <span><i style={{ display: "inline-block", width: 7, height: 7, borderRadius: 2, border: `1px solid ${t.muted}`, marginRight: 4 }} />miss to origin</span>
        </span>
      </div>
      <div style={{ position: "relative", marginTop: 8, display: "flex", gap: 4, flexWrap: "wrap" }}>
        {LIVE.map((hit, i) => (
          <span
            key={i}
            style={{
              width: 9,
              height: 9,
              borderRadius: hit ? 99 : 2,
              background: hit ? chart : "transparent",
              border: hit ? "none" : `1px solid ${t.muted}`,
              boxShadow: hit && i === 7 ? `0 0 8px ${chart}` : "none",
            }}
          />
        ))}
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", flexDirection: "column", gap: 6 }}>
        {EDGES.map((e) => (
          <div key={e.id} style={{ display: "grid", gridTemplateColumns: "28px 1fr 32px", gap: 8, alignItems: "center" }}>
            <span style={{ fontFamily: MONO, fontSize: 11, color: t.ink2 }}>{e.id}</span>
            <span style={{ height: 6, borderRadius: 3, background: t.raised, overflow: "hidden" }}>
              <span style={{ display: "block", width: `${e.hit}%`, height: "100%", borderRadius: 3, background: chart, opacity: 0.45 + (e.hit - 80) / 40 }} />
            </span>
            <span style={{ fontFamily: MONO, fontSize: 10.5, color: t.ink, textAlign: "right" }}>{e.hit}%</span>
          </div>
        ))}
      </div>

      <div style={{ position: "relative", marginTop: 14, display: "flex", gap: 6, alignItems: "center" }}>
        <input
          value={path}
          onChange={(e) => setPath(e.target.value)}
          aria-label="Path to purge"
          style={{
            flex: 1,
            minWidth: 0,
            height: 32,
            borderRadius: 999,
            border: `1px solid ${t.line}`,
            background: t.sunken,
            color: t.ink,
            font: "inherit",
            fontFamily: MONO,
            fontSize: 11,
            padding: "0 12px",
            outline: "none",
          }}
        />
        <button
          type="button"
          onClick={() => setPurged(path || "/")}
          style={{
            height: 32,
            borderRadius: 999,
            border: `1px solid ${t.lineStrong}`,
            background: "transparent",
            color: t.ink,
            font: "inherit",
            fontSize: 12,
            padding: "0 12px",
            cursor: "pointer",
          }}
        >
          Purge
        </button>
        <button
          type="button"
          onClick={() => setPurged("*")}
          style={{
            height: 32,
            borderRadius: 999,
            border: 0,
            background: t.accent,
            color: t.dark ? "#2a1008" : "#fff",
            font: "inherit",
            fontSize: 12,
            fontWeight: 650,
            padding: "0 12px",
            cursor: "pointer",
            boxShadow: t.accentGlow,
          }}
        >
          Purge all
        </button>
      </div>
      <div style={{ position: "relative", marginTop: 8, fontSize: 11, color: purged ? t.warn : t.ok }}>
        {purged === "*" ? "Purge queued for every edge." : purged ? `Purge queued for ${purged}` : "✓  All edges warm"}
      </div>
    </div>
  );
}
