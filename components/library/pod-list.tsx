"use client";

// Pod List — single file, no dependencies besides React 18+.
// Copy this file into your app as components/pod-list.tsx and render <PodList />.

import { useState } from "react";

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

const MONO = "ui-monospace, monospace";
const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';

type Status = "Running" | "CrashLoopBackOff" | "Pending" | "Completed";
type Pod = { name: string; status: Status; ready: string; restarts: number; cpu: number; mem: number; age: string };

const PODS: Pod[] = [
  { name: "api-7d9f6c8b5-x2k4p", status: "Running", ready: "2/2", restarts: 0, cpu: 38, mem: 52, age: "6d" },
  { name: "api-7d9f6c8b5-m8q1z", status: "Running", ready: "2/2", restarts: 1, cpu: 44, mem: 57, age: "6d" },
  { name: "worker-5c7b9d4f6-9tn2v", status: "CrashLoopBackOff", ready: "0/1", restarts: 14, cpu: 2, mem: 91, age: "2h" },
  { name: "worker-5c7b9d4f6-k4w8d", status: "Running", ready: "1/1", restarts: 0, cpu: 61, mem: 68, age: "2h" },
  { name: "redis-0", status: "Running", ready: "1/1", restarts: 0, cpu: 12, mem: 34, age: "21d" },
  { name: "migrate-29481-zq7lp", status: "Completed", ready: "0/1", restarts: 0, cpu: 0, mem: 0, age: "41m" },
];

export default function PodList({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [sel, setSel] = useState<string | null>("worker-5c7b9d4f6-9tn2v");

  const sColor = (s: Status) => (s === "Running" ? t.ok : s === "CrashLoopBackOff" ? t.bad : s === "Pending" ? t.warn : t.muted);
  const bad = PODS.filter((p) => p.status === "CrashLoopBackOff").length;

  const meter = (v: number, c: string) => (
    <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
      <span style={{ flex: 1, height: 3, borderRadius: 999, background: t.panel, overflow: "hidden" }}>
        <span style={{ display: "block", width: `${v}%`, height: "100%", background: c }} />
      </span>
      <span style={{ width: 22, textAlign: "right", fontFamily: MONO, fontSize: 9.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{v}</span>
    </span>
  );

  return (
    <div
      style={{
        width: 380,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        color: t.ink,
        fontFamily: SANS,
        fontSize: 12,
        overflow: "hidden",
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 16px", background: t.panel, borderBottom: `1px solid ${t.line}` }}>
        <span style={{ fontWeight: 600, fontSize: 13 }}>Pods</span>
        <span style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted, border: `1px solid ${t.line}`, borderRadius: 4, padding: "1px 5px" }}>
          ns/production
        </span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10.5, color: bad ? t.bad : t.ok, fontVariantNumeric: "tabular-nums" }}>
          {PODS.length - bad}/{PODS.length} healthy
        </span>
      </div>

      {PODS.map((p, i) => {
        const on = sel === p.name;
        const c = sColor(p.status);
        return (
          <button
            key={p.name}
            aria-label={`Select pod ${p.name}`}
            onClick={() => setSel(on ? null : p.name)}
            style={{
              display: "block",
              width: "100%",
              border: "none",
              borderTop: i === 0 ? "none" : `1px solid ${t.line}`,
              background: on ? `${c}0f` : "transparent",
              color: "inherit",
              font: "inherit",
              textAlign: "left",
              padding: "9px 16px",
              cursor: "pointer",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <span style={{ width: 7, height: 7, borderRadius: 999, background: c, flexShrink: 0, animation: p.status === "CrashLoopBackOff" ? "pl 1.2s ease-in-out infinite" : "none" }} />
              <span style={{ fontFamily: MONO, fontSize: 11, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1, minWidth: 0 }}>
                {p.name}
              </span>
              <span style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{p.age}</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "104px 32px 40px 1fr 1fr", gap: 8, alignItems: "center", marginTop: 6, paddingLeft: 14 }}>
              <span style={{ fontFamily: MONO, fontSize: 9.5, color: c }}>{p.status}</span>
              <span style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{p.ready}</span>
              <span style={{ fontFamily: MONO, fontSize: 9.5, color: p.restarts > 5 ? t.bad : t.muted, fontVariantNumeric: "tabular-nums" }}>↻ {p.restarts}</span>
              {meter(p.cpu, t.accent)}
              {meter(p.mem, p.mem > 85 ? t.bad : t.ink2)}
            </div>
          </button>
        );
      })}

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, padding: "7px 16px", borderTop: `1px solid ${t.line}`, fontFamily: MONO, fontSize: 9.5, color: t.muted }}>
        <span>cols: status · ready · restarts · cpu% · mem%</span>
      </div>

      <style>{`@keyframes pl{0%,100%{opacity:1}50%{opacity:.3}}`}</style>
    </div>
  );
}
