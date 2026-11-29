"use client";

// Status Page — single file, no dependencies besides React 18+.
// Copy this file into your app as components/status-page.tsx and render <StatusPage />.

import { useMemo, useState } from "react";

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

type Day = 0 | 1 | 2; // 0 operational, 1 degraded, 2 outage
type Service = { name: string; note: string; seed: number; incidents: Record<number, Day> };

const SERVICES: Service[] = [
  { name: "API", note: "api.northwind.io", seed: 3, incidents: { 14: 1, 41: 2, 72: 1 } },
  { name: "Web app", note: "app.northwind.io", seed: 7, incidents: { 33: 1, 88: 1 } },
  { name: "Dashboard", note: "dash.northwind.io", seed: 11, incidents: { 5: 1, 58: 2, 89: 1 } },
];

const DAYS = 90;

export default function StatusPage({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<{ s: number; d: number } | null>(null);

  const series = useMemo(
    () =>
      SERVICES.map((svc) =>
        Array.from({ length: DAYS }, (_, i): Day => svc.incidents[i] ?? 0),
      ),
    [],
  );

  const colorFor = (d: Day) => (d === 0 ? t.ok : d === 1 ? t.warn : t.bad);
  const uptime = (s: number) => {
    const bad = series[s].reduce<number>((a, d) => a + (d === 2 ? 0.6 : d === 1 ? 0.12 : 0), 0);
    return (100 - (bad / DAYS) * 100).toFixed(2);
  };
  const labelFor = (d: Day) => (d === 0 ? "No incidents" : d === 1 ? "Degraded performance" : "Partial outage");
  const dateFor = (idx: number) => {
    const dt = new Date(2025, 2, 20);
    dt.setDate(dt.getDate() - (DAYS - 1 - idx));
    return dt.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 9,
          padding: "10px 12px",
          borderRadius: 10,
          background: `${t.ok}14`,
          border: `1px solid ${t.ok}40`,
        }}
      >
        <span style={{ width: 8, height: 8, borderRadius: 999, background: t.ok, boxShadow: `0 0 0 3px ${t.ok}30` }} />
        <div style={{ fontSize: 12.5, fontWeight: 600, color: t.ink }}>All systems operational</div>
        <span style={{ marginLeft: "auto", fontSize: 9.5, fontFamily: MONO, color: t.muted }}>updated 42s ago</span>
      </div>

      <div style={{ marginTop: 14, display: "grid", gap: 14 }}>
        {SERVICES.map((svc, s) => {
          const h = hover && hover.s === s ? hover.d : null;
          return (
            <div key={svc.name}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 7 }}>
                <span style={{ fontSize: 12, fontWeight: 600 }}>{svc.name}</span>
                <span style={{ fontSize: 9.5, fontFamily: MONO, color: t.muted }}>{svc.note}</span>
                <span style={{ marginLeft: "auto", fontSize: 10.5, fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: t.ink2 }}>
                  {uptime(s)}%
                </span>
              </div>
              <div style={{ display: "flex", gap: 1.5, marginTop: 7, height: 26 }} onMouseLeave={() => setHover(null)}>
                {series[s].map((d, i) => (
                  <div
                    key={i}
                    onMouseEnter={() => setHover({ s, d: i })}
                    style={{
                      flex: 1,
                      borderRadius: 1.5,
                      background: colorFor(d),
                      opacity: h === null || h === i ? 1 : 0.55,
                      transform: h === i ? "scaleY(1.12)" : "none",
                      transition: "opacity 0.12s ease, transform 0.12s ease",
                    }}
                  />
                ))}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 5, fontSize: 9.5, fontFamily: MONO, color: t.muted, minHeight: 13 }}>
                {h === null ? (
                  <>
                    <span>90 days ago</span>
                    <span>today</span>
                  </>
                ) : (
                  <>
                    <span>{dateFor(h)}</span>
                    <span style={{ color: colorFor(series[s][h]) }}>{labelFor(series[s][h])}</span>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", gap: 12, marginTop: 14, paddingTop: 11, borderTop: `1px solid ${t.line}` }}>
        {([["Operational", t.ok], ["Degraded", t.warn], ["Outage", t.bad]] as [string, string][]).map(([label, c]) => (
          <span key={label} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 9.5, color: t.muted, fontFamily: MONO }}>
            <span style={{ width: 7, height: 7, borderRadius: 2, background: c }} />
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
