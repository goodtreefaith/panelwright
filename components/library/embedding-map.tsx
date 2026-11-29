"use client";

// Embedding Map — single file, no dependencies besides React 18+.
// Copy this file into your app as components/embedding-map.tsx and render <EmbeddingMap />.

import { useMemo, useState } from "react";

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

type Cluster = "Billing" | "Auth" | "Data" | "Charts";
type Dot = { id: string; cluster: Cluster; x: number; y: number; r: number; label?: string; neighbors?: { title: string; d: string }[] };

const LABELS: Record<Cluster, { title: string; neighbors: { title: string; d: string }[] }> = {
  Billing: {
    title: "Invoice failed after upgrade",
    neighbors: [
      { title: "Update a card", d: "0.03" },
      { title: "Prorated charges", d: "0.05" },
      { title: "Refund a payment", d: "0.07" },
      { title: "Tax on invoices", d: "0.09" },
    ],
  },
  Auth: {
    title: "locked out after password reset",
    neighbors: [
      { title: "Locked out of account", d: "0.01" },
      { title: "Setting up SSO (3)", d: "0.02" },
      { title: "Reset your password", d: "0.04" },
      { title: "Setting up SSO (2)", d: "0.04" },
    ],
  },
  Data: {
    title: "Export rows to a warehouse",
    neighbors: [
      { title: "Warehouse sync", d: "0.02" },
      { title: "CSV column map", d: "0.05" },
      { title: "Retention window", d: "0.06" },
      { title: "Backfill a table", d: "0.08" },
    ],
  },
  Charts: {
    title: "Axis labels overlap on mobile",
    neighbors: [
      { title: "Chart theme tokens", d: "0.03" },
      { title: "Missing legend", d: "0.04" },
      { title: "Time zone on axes", d: "0.06" },
      { title: "Export a chart", d: "0.08" },
    ],
  },
};

function makeDots(): Dot[] {
  const spots: { cluster: Cluster; cx: number; cy: number; rx: number; ry: number; n: number; seed: number }[] = [
    { cluster: "Billing", cx: 78, cy: 48, rx: 52, ry: 26, n: 14, seed: 0.4 },
    { cluster: "Auth", cx: 230, cy: 46, rx: 54, ry: 28, n: 16, seed: 1.7 },
    { cluster: "Data", cx: 86, cy: 112, rx: 50, ry: 22, n: 13, seed: 2.4 },
    { cluster: "Charts", cx: 228, cy: 116, rx: 48, ry: 22, n: 13, seed: 3.1 },
  ];
  const dots: Dot[] = [];
  spots.forEach((s) => {
    for (let i = 0; i < s.n; i += 1) {
      const t = s.seed + i * 2.399;
      const rad = Math.sqrt((i + 0.5) / s.n);
      dots.push({
        id: `${s.cluster}-${i}`,
        cluster: s.cluster,
        x: s.cx + Math.cos(t) * s.rx * rad,
        y: s.cy + Math.sin(t * 1.17) * s.ry * rad,
        r: i % 5 === 0 ? 4.2 : 2.6,
      });
    }
  });
  return dots;
}

const DOTS = makeDots();

export default function EmbeddingMap({
  theme = "dark",
  accent = { h: 253, s: 0.57, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const clusters: Cluster[] = ["Billing", "Auth", "Data", "Charts"];
  const [on, setOn] = useState<Record<Cluster, boolean>>({ Billing: true, Auth: true, Data: true, Charts: true });
  const [sel, setSel] = useState("Auth-4");
  const selected = useMemo(() => DOTS.find((d) => d.id === sel) ?? DOTS[0], [sel]);
  const info = LABELS[selected?.cluster ?? "Auth"];
  const visible = DOTS.filter((d) => on[d.cluster]).length;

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% 110%, ${t.accent}16, transparent 55%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <circle cx="6" cy="8" r="2" />
          <circle cx="17" cy="6" r="2" />
          <circle cx="14" cy="16" r="2" />
          <path d="M8 9l7-2M7 10l6 5" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Help-center embeddings</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>{DOTS.length} CHUNKS</span>
      </div>

      <div style={{ position: "relative", marginTop: 10, display: "flex", gap: 6, flexWrap: "wrap" }}>
        {clusters.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setOn((s) => ({ ...s, [c]: !s[c] }))}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              border: `1px solid ${on[c] ? t.lineStrong : t.line}`,
              background: on[c] ? t.raised : "transparent",
              color: on[c] ? t.ink : t.muted,
              borderRadius: 999,
              padding: "3px 8px",
              font: "inherit",
              fontSize: 11,
              cursor: "pointer",
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: 99, background: t.accent, opacity: on[c] ? 1 : 0.3 }} />
            {c}
          </button>
        ))}
      </div>

      <svg viewBox="0 0 310 150" width="100%" height="158" style={{ position: "relative", marginTop: 8, background: t.sunken, borderRadius: 12, border: `1px solid ${t.line}` }} role="img" aria-label={`${visible} chunks in view`}>
        {Array.from({ length: 16 }, (_, i) => (
          <line key={`v${i}`} x1={10 + i * 19} y1={8} x2={10 + i * 19} y2={142} stroke={t.line} strokeWidth="1" />
        ))}
        {Array.from({ length: 8 }, (_, i) => (
          <line key={`h${i}`} x1={8} y1={10 + i * 18} x2={302} y2={10 + i * 18} stroke={t.line} strokeWidth="1" />
        ))}
        {(["Billing", "Auth", "Data", "Charts"] as const).map((c) => {
          const spot = { Billing: [78, 36], Auth: [230, 34], Data: [86, 96], Charts: [228, 100] }[c];
          return (
            <text key={c} x={spot[0]} y={spot[1]} textAnchor="middle" fill={t.muted} fontSize="9" fontFamily={SANS}>
              {c}
            </text>
          );
        })}
        {DOTS.map((d) => {
          const live = on[d.cluster];
          const hot = d.id === sel;
          return (
            <circle
              key={d.id}
              cx={d.x}
              cy={d.y}
              r={hot ? 5 : d.r}
              fill={t.accent}
              opacity={live ? (hot ? 1 : 0.55) : 0.08}
              stroke={hot ? t.ink : "none"}
              strokeWidth={hot ? 1.4 : 0}
              style={{ cursor: "pointer", filter: hot ? `drop-shadow(0 0 5px ${t.accent})` : undefined }}
              onClick={() => setSel(d.id)}
            />
          );
        })}
      </svg>

      <div style={{ position: "relative", marginTop: 8, display: "flex", alignItems: "center", gap: 8, height: 32, borderRadius: 10, border: `1px solid ${t.line}`, background: t.raised, padding: "0 10px" }}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <circle cx="11" cy="11" r="6" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <span style={{ fontSize: 12.5 }}>{info.title}</span>
      </div>

      <div style={{ position: "relative", marginTop: 10, fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>NEAREST NEIGHBOURS</div>
      <div style={{ position: "relative" }}>
        {info.neighbors.map((n) => (
          <div key={n.title} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0", borderTop: `1px solid ${t.line}` }}>
            <span style={{ width: 6, height: 6, borderRadius: 99, background: t.accent, opacity: 0.8 }} />
            <span style={{ fontSize: 12 }}>{n.title}</span>
            <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.muted }}>distance {n.d}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
