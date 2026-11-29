"use client";

// Server Metrics — single file, no dependencies besides React 18+.
// Copy this file into your app as components/server-metrics.tsx and render <ServerMetrics />.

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

type Host = "web-1" | "web-2" | "db-1";

const HOSTS: Record<Host, { cpu: number; mem: number; memUsed: string; memTotal: string; down: number; up: number; disk: number; bars: number[] }> = {
  "web-1": {
    cpu: 43,
    mem: 64,
    memUsed: "20.4",
    memTotal: "32 GB",
    down: 69,
    up: 18,
    disk: 71,
    bars: [38, 44, 41, 36, 48, 52, 46, 40, 43, 39, 47, 55, 49, 42, 38, 45, 51, 44, 40, 46, 50, 43, 37, 41, 48, 53, 46, 42, 39, 44, 47, 43],
  },
  "web-2": {
    cpu: 61,
    mem: 71,
    memUsed: "22.7",
    memTotal: "32 GB",
    down: 40,
    up: 12,
    disk: 64,
    bars: [52, 58, 61, 55, 63, 70, 66, 60, 57, 64, 72, 68, 61, 59, 63, 67, 71, 65, 60, 58, 62, 66, 69, 64, 61, 63, 67, 70, 65, 62, 60, 61],
  },
  "db-1": {
    cpu: 28,
    mem: 82,
    memUsed: "52.5",
    memTotal: "64 GB",
    down: 110,
    up: 24,
    disk: 80,
    bars: [22, 26, 24, 30, 28, 25, 21, 27, 32, 29, 24, 26, 31, 28, 23, 25, 27, 30, 26, 22, 24, 29, 33, 28, 25, 23, 27, 30, 26, 24, 28, 28],
  },
};

export default function ServerMetrics({
  theme = "dark",
  accent = { h: 146, s: 0.73, v: 0.85 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [host, setHost] = useState<Host>("web-1");
  const [spike, setSpike] = useState(false);
  const base = HOSTS[host];
  const cpu = spike && host === "web-1" ? 91 : base.cpu;
  const disk = spike && host === "web-1" ? 84 : base.disk;
  const bars = spike && host === "web-1" ? base.bars.slice(1).concat(91) : base.bars;
  const alert = cpu >= 85;
  const max = 100;

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 14,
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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
            <rect x="4" y="4" width="16" height="16" rx="2" />
            <path d="M9 9h6M9 12h6M9 15h3" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>{host}</span>
          <div style={{ marginLeft: "auto", display: "flex", gap: 1, padding: 2, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
            {(["web-1", "web-2", "db-1"] as const).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={host === k}
                onClick={() => {
                  setHost(k);
                  setSpike(false);
                }}
                style={{
                  border: 0,
                  borderRadius: 5,
                  padding: "3px 7px",
                  font: "inherit",
                  fontSize: 9.5,
                  cursor: "pointer",
                  background: host === k ? t.raised : "transparent",
                  color: host === k ? t.ink : t.muted,
                  boxShadow: host === k ? `0 1px 0 ${t.lineStrong}` : "none",
                }}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 12 }}>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", color: alert ? t.bad : t.ink }}>{cpu}%</span>
          <span style={{ fontSize: 13, color: t.ink2 }}>CPU</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: alert ? t.bad : t.muted }}>{alert ? "alert" : "alert at 85%"}</span>
        </div>

        <div style={{ position: "relative", height: 64, marginTop: 8 }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 64 * 0.15, borderTop: `1px dashed ${alert ? t.bad : t.lineStrong}` }} />
          <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 64 }}>
            {bars.map((v, i) => {
              const hot = i === bars.length - 1;
              return (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    height: `${Math.max(4, (v / max) * 100)}%`,
                    borderRadius: 2,
                    background: v >= 85 ? t.bad : t.accent,
                    opacity: hot ? 1 : 0.55,
                    boxShadow: hot ? t.accentGlow : "none",
                  }}
                />
              );
            })}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 12 }}>
          <div>
            <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>MEMORY</div>
            <svg width="120" height="68" viewBox="0 0 120 68" style={{ marginTop: 4 }}>
              <path d="M10 60 A 50 50 0 0 1 110 60" fill="none" stroke={t.raised} strokeWidth="8" strokeLinecap="round" />
              <path
                d="M10 60 A 50 50 0 0 1 110 60"
                fill="none"
                stroke={t.accent}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${(base.mem / 100) * 157} 157`}
                style={{ filter: `drop-shadow(0 0 4px ${t.accent})` }}
              />
              <text x="60" y="52" textAnchor="middle" fill={t.ink} fontFamily={SANS} fontSize="16" fontWeight="600">{base.mem}%</text>
            </svg>
            <div style={{ fontFamily: MONO, fontSize: 10, color: t.muted }}>{base.memUsed} of {base.memTotal}</div>
          </div>
          <div>
            <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>NETWORK</div>
            <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 6, color: t.ok, fontSize: 13, fontWeight: 600 }}>
              <span>↓</span> {base.down} <span style={{ fontSize: 11, fontWeight: 500, color: t.ink2 }}>MB/s</span>
            </div>
            <div style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 6, color: t.accent, fontSize: 13, fontWeight: 600 }}>
              <span>↑</span> {base.up} <span style={{ fontSize: 11, fontWeight: 500, color: t.ink2 }}>MB/s</span>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 9, color: t.muted }}>
              <span>DISK /VAR</span>
              <span style={{ color: t.ink }}>{disk}%</span>
            </div>
            <div style={{ display: "flex", gap: 2, marginTop: 6 }}>
              {Array.from({ length: 24 }, (_, i) => (
                <span key={i} style={{ flex: 1, height: 8, borderRadius: 2, background: i / 24 < disk / 100 ? t.accent : t.raised, boxShadow: i === Math.round((disk / 100) * 23) ? t.accentGlow : "none" }} />
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSpike(true)}
            style={{
              border: `1px solid ${alert ? t.bad : t.line}`,
              background: alert ? t.accentSoft : "transparent",
              color: alert ? t.bad : t.ink,
              borderRadius: 8,
              padding: "6px 8px",
              font: "inherit",
              fontSize: 11,
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            ⚡ {alert ? "CPU alert" : "Load spike"}
          </button>
        </div>
      </div>
    </div>
  );
}
