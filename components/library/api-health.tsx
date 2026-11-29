"use client";

// API Health — single file, no dependencies besides React 18+.
// Copy this file into your app as components/api-health.tsx and render <ApiHealth />.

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

const ENDPOINTS = [
  { path: "/v1/chat", base: 210 },
  { path: "/v1/embed", base: 50 },
  { path: "/v1/files", base: 99 },
  { path: "/auth/token", base: 39 },
];
const CHECKS = 30;

function rnd(n: number) {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

type Check = { ms: number; ok: boolean };

function series(ep: number, seed: number, incident: boolean): Check[] {
  const { base } = ENDPOINTS[ep];
  return Array.from({ length: CHECKS }, (_, i) => {
    const r = rnd(ep * 101 + i * 7 + seed * 31);
    const bumpy = ep === 2 && i === 18;
    const hit = incident && ep === 0 && i > CHECKS - 12;
    const flaky = hit && rnd(i + seed) > 0.55;
    const ms = Math.round(base * (0.82 + r * 0.36) * (hit ? 4.2 : 1) * (bumpy ? 2.4 : 1));
    return { ms, ok: !(bumpy || flaky) };
  });
}

export default function ApiHealth({
  theme = "dark",
  accent = { h: 17, s: 0.74, v: 0.84 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [incident, setIncident] = useState(false);
  const [seeds, setSeeds] = useState([0, 0, 0, 0]);

  const data = useMemo(() => ENDPOINTS.map((_, i) => series(i, seeds[i], incident)), [seeds, incident]);

  const all = data.flat();
  const uptime = (all.filter((c) => c.ok).length / (all.length || 1)) * 100;
  const degraded = incident || uptime < 99.5;

  return (
    <div
      style={{
        width: 352,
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
      {t.dark && (
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M3 12h4l2-5 4 10 2-5h6" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>API health</span>
        <span
          style={{
            marginLeft: "auto",
            padding: "3px 8px",
            borderRadius: 7,
            fontSize: 9.5,
            fontWeight: 600,
            color: degraded ? t.warn : t.ok,
            background: `${degraded ? t.warn : t.ok}1f`,
            border: `1px solid ${degraded ? t.warn : t.ok}44`,
          }}
        >
          {degraded ? "Degraded" : "Operational"}
        </span>
      </div>

      <div style={{ position: "relative", marginTop: 14, display: "flex", alignItems: "baseline", gap: 6 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          {uptime.toFixed(2)}%
        </span>
        <span style={{ fontSize: 10.5, color: t.ink2 }}>uptime</span>
      </div>
      <div style={{ position: "relative", marginTop: 6, display: "flex", alignItems: "center", gap: 6, fontSize: 9.5, color: t.ink2 }}>
        <span style={{ width: 6, height: 6, borderRadius: 3, background: degraded ? t.warn : t.ok, boxShadow: `0 0 8px ${degraded ? t.warn : t.ok}` }} />
        4 endpoints · {CHECKS} checks · every 1.2 s
      </div>

      <div style={{ position: "relative", marginTop: 10 }}>
        {ENDPOINTS.map((e, i) => {
          const d = data[i];
          const last = d[d.length - 1];
          const pct = (d.filter((c) => c.ok).length / (d.length || 1)) * 100;
          const maxMs = Math.max(...d.map((c) => c.ms)) || 1;
          const slow = last.ms > e.base * 2;
          return (
            <div key={e.path} style={{ padding: "9px 0", borderTop: i ? `1px solid ${t.line}` : "none" }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                <span style={{ fontFamily: MONO, fontSize: 11, fontWeight: 600 }}>{e.path}</span>
                <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10.5, fontWeight: 600, fontVariantNumeric: "tabular-nums", color: slow ? t.warn : t.ink }}>
                  {last.ms}
                </span>
                <span style={{ fontFamily: MONO, fontSize: 9, color: t.muted }}>ms</span>
                <button
                  aria-label={`Re-run checks for ${e.path}`}
                  onClick={() => setSeeds((s) => s.map((v, k) => (k === i ? v + 1 : v)))}
                  style={{ border: 0, background: "transparent", padding: 2, cursor: "pointer", display: "grid", placeItems: "center" }}
                >
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={t.muted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 12a9 9 0 1 1-3-6.7" />
                    <path d="M21 4v5h-5" />
                  </svg>
                </button>
              </div>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 8, marginTop: 7 }}>
                <div style={{ flex: 1, display: "flex", alignItems: "flex-end", gap: 1.5, height: 14 }}>
                  {d.map((c, k) => (
                    <div
                      key={k}
                      style={{
                        flex: 1,
                        height: `${Math.max(55, (c.ms / maxMs) * 100)}%`,
                        borderRadius: 1.5,
                        background: c.ok ? t.ok : t.bad,
                        opacity: c.ok ? (k === d.length - 1 ? 1 : 0.55) : 1,
                        boxShadow: c.ok && k === d.length - 1 ? `0 0 6px ${t.ok}88` : c.ok ? "none" : `0 0 6px ${t.bad}88`,
                      }}
                    />
                  ))}
                </div>
                <span style={{ width: 34, textAlign: "right", fontFamily: MONO, fontSize: 9, color: pct < 100 ? t.accent : t.muted, fontVariantNumeric: "tabular-nums" }}>
                  {pct.toFixed(1)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          gap: 10,
          marginTop: 4,
          paddingTop: 12,
          borderTop: `1px solid ${t.line}`,
        }}
      >
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 10.5, fontWeight: 600 }}>Simulate an incident</div>
          <div style={{ fontSize: 9, color: t.muted, marginTop: 2 }}>Makes /v1/chat slow and flaky</div>
        </div>
        <button
          role="switch"
          aria-checked={incident}
          aria-label="Simulate an incident"
          onClick={() => setIncident((v) => !v)}
          style={{
            position: "relative",
            width: 36,
            height: 20,
            borderRadius: 10,
            border: `1px solid ${t.line}`,
            background: incident ? t.accent : t.raised,
            cursor: "pointer",
            padding: 0,
            boxShadow: incident ? t.accentGlow : "none",
            transition: "background .16s ease",
          }}
        >
          <span
            style={{
              position: "absolute",
              top: 2,
              left: incident ? 18 : 2,
              width: 14,
              height: 14,
              borderRadius: 7,
              background: "#f5f5f4",
              boxShadow: "0 1px 2px rgba(0,0,0,0.4)",
              transition: "left .16s ease",
            }}
          />
        </button>
      </div>
    </div>
  );
}
