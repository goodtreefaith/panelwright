"use client";

// Metric Alerts — single file, no dependencies besides React 18+.
// Copy this file into your app as components/metric-alerts.tsx and render <MetricAlerts />.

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

const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

type Alert = {
  id: string;
  metric: string;
  op: ">" | "<";
  threshold: number;
  current: number;
  unit: string;
  since: string;
};

const ALERTS: Alert[] = [
  { id: "m1", metric: "API error rate", op: ">", threshold: 1.5, current: 2.8, unit: "%", since: "firing 14m" },
  { id: "m2", metric: "p95 latency", op: ">", threshold: 400, current: 612, unit: "ms", since: "firing 41m" },
  { id: "m3", metric: "Signup conversion", op: "<", threshold: 3.5, current: 4.1, unit: "%", since: "ok 3h" },
  { id: "m4", metric: "Payment success", op: "<", threshold: 97, current: 98.6, unit: "%", since: "ok 6h" },
  { id: "m5", metric: "Queue depth", op: ">", threshold: 5000, current: 1840, unit: "", since: "ok 2d" },
];

const isFiring = (a: Alert) => (a.op === ">" ? a.current > a.threshold : a.current < a.threshold);

export default function MetricAlerts({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [muted, setMuted] = useState<string[]>(["m2"]);

  const toggle = (id: string) => setMuted((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));
  const firing = ALERTS.filter((a) => isFiring(a) && !muted.includes(a.id)).length;
  const fmt = (n: number, unit: string) => `${n >= 1000 ? n.toLocaleString() : n}${unit}`;

  return (
    <div
      style={{
        width: 364,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span
          style={{
            width: 7,
            height: 7,
            borderRadius: 999,
            background: firing ? t.bad : t.ok,
            boxShadow: `0 0 0 3px ${(firing ? t.bad : t.ok)}22`,
            animation: firing ? "mapulse 1.6s ease-in-out infinite" : "none",
          }}
        />
        <span style={{ fontSize: 12, fontWeight: 600 }}>Alert rules</span>
        <span
          style={{
            marginLeft: "auto",
            fontFamily: MONO,
            fontSize: 10.5,
            fontWeight: 600,
            color: firing ? t.bad : t.ok,
            background: `${firing ? t.bad : t.ok}14`,
            padding: "1px 7px",
            borderRadius: 999,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {firing ? `${firing} firing` : "all clear"}
        </span>
      </div>

      <div style={{ display: "grid", marginTop: 10 }}>
        {ALERTS.map((a) => {
          const f = isFiring(a);
          const isMuted = muted.includes(a.id);
          const c = isMuted ? t.muted : f ? t.bad : t.ok;
          const label = isMuted ? "muted" : f ? "firing" : "ok";
          return (
            <div
              key={a.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 9,
                padding: "10px 0",
                borderTop: `1px solid ${t.line}`,
                opacity: isMuted ? 0.7 : 1,
              }}
            >
              <span style={{ width: 3, alignSelf: "stretch", borderRadius: 2, background: c }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontSize: 11.5, fontWeight: 550, color: t.ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.metric}</span>
                  <span
                    style={{
                      fontFamily: MONO,
                      fontSize: 9,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      color: c,
                      border: `1px solid ${c}55`,
                      borderRadius: 4,
                      padding: "0 4px",
                    }}
                  >
                    {label}
                  </span>
                </div>
                <div style={{ display: "flex", gap: 6, marginTop: 3, fontFamily: MONO, fontSize: 9.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
                  <span>
                    when {a.op} {fmt(a.threshold, a.unit)}
                  </span>
                  <span>·</span>
                  <span>{a.since}</span>
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontFamily: MONO, fontSize: 13, fontWeight: 600, color: f ? t.bad : t.ink, fontVariantNumeric: "tabular-nums" }}>
                  {fmt(a.current, a.unit)}
                </div>
                <div style={{ fontSize: 9, fontFamily: MONO, color: t.muted }}>now</div>
              </div>
              <button
                aria-label={isMuted ? `Unmute ${a.metric}` : `Mute ${a.metric}`}
                aria-pressed={isMuted}
                onClick={() => toggle(a.id)}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  border: `1px solid ${isMuted ? t.ink2 : t.line}`,
                  background: isMuted ? t.panel : "transparent",
                  color: isMuted ? t.ink : t.muted,
                  cursor: "pointer",
                  display: "grid",
                  placeItems: "center",
                  padding: 0,
                }}
              >
                <svg width={14} height={14} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 8a5 5 0 0 1 10 0c0 4 1.5 5 1.5 5h-13S5 12 5 8zM8.5 16a1.6 1.6 0 0 0 3 0" />
                  {isMuted && <path d="M3 3l14 14" />}
                </svg>
              </button>
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", marginTop: 4, paddingTop: 11, borderTop: `1px solid ${t.line}`, fontSize: 10.5, color: t.muted }}>
        <span>Notifies #oncall-platform via Slack</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO }}>eval every 60s</span>
      </div>
      <style>{`@keyframes mapulse{0%,100%{opacity:1}50%{opacity:.4}}`}</style>
    </div>
  );
}
