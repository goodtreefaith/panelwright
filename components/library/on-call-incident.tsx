"use client";

// On-call Incident — single file, no dependencies besides React 18+.
// Copy this file into your app as components/on-call-incident.tsx and render <OnCallIncident />.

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

const MONO = "ui-monospace, monospace";
const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';

type State = "triggered" | "acknowledged" | "resolved";

const SERVICES: { name: string; state: "down" | "degraded" }[] = [
  { name: "checkout-api", state: "down" },
  { name: "payments-worker", state: "degraded" },
  { name: "webhooks", state: "degraded" },
];

const START = 23 * 60 + 8; // incident has been open 23m08s when the component mounts

export default function OnCallIncident({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [state, setState] = useState<State>("triggered");
  const [secs, setSecs] = useState(START);

  useEffect(() => {
    if (state === "resolved") return;
    const id = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [state]);

  const pad = (n: number) => String(n).padStart(2, "0");
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  const clock = h ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;

  const stateColor = state === "triggered" ? t.bad : state === "acknowledged" ? t.warn : t.ok;
  const onAccent = theme === "dark" ? "#171716" : "#ffffff";

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${state === "triggered" ? `${t.bad}66` : t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        fontSize: 12,
        boxSizing: "border-box",
        boxShadow: state === "triggered" ? `0 0 0 3px ${t.bad}14` : "none",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span
          style={{
            fontFamily: MONO,
            fontSize: 10.5,
            fontWeight: 700,
            letterSpacing: "0.06em",
            color: "#ffffff",
            background: t.bad,
            borderRadius: 5,
            padding: "2px 7px",
          }}
        >
          SEV-1
        </span>
        <span style={{ fontFamily: MONO, fontSize: 10.5, color: t.muted }}>INC-2217</span>
        <span
          style={{
            marginLeft: "auto",
            display: "flex",
            alignItems: "center",
            gap: 5,
            fontFamily: MONO,
            fontSize: 9.5,
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            color: stateColor,
          }}
        >
          <span style={{ width: 6, height: 6, borderRadius: 999, background: stateColor, animation: state === "resolved" ? "none" : "oc 1.2s ease-in-out infinite" }} />
          {state}
        </span>
      </div>

      <div style={{ marginTop: 10, fontSize: 14, fontWeight: 600, lineHeight: 1.35 }}>Checkout failing for 38% of EU requests</div>
      <div style={{ marginTop: 4, fontSize: 11, color: t.muted }}>Started 14:02 UTC · detected by synthetic probe</div>

      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: 8,
          marginTop: 14,
          padding: "10px 12px",
          background: t.panel,
          border: `1px solid ${t.line}`,
          borderRadius: 10,
        }}
      >
        <span style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>
          {state === "resolved" ? "Total" : "Duration"}
        </span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 24, fontWeight: 600, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums", color: stateColor }}>{clock}</span>
      </div>

      <div style={{ marginTop: 14, fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Affected services</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6 }}>
        {SERVICES.map((sv) => {
          const c = state === "resolved" ? t.ok : sv.state === "down" ? t.bad : t.warn;
          return (
            <span
              key={sv.name}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                fontFamily: MONO,
                fontSize: 10.5,
                color: t.ink2,
                border: `1px solid ${t.line}`,
                borderRadius: 999,
                padding: "2px 8px",
              }}
            >
              <span style={{ width: 6, height: 6, borderRadius: 999, background: c }} />
              {sv.name}
            </span>
          );
        })}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 16, paddingTop: 12, borderTop: `1px solid ${t.line}` }}>
        <span
          style={{
            width: 22,
            height: 22,
            borderRadius: 999,
            background: t.panel,
            border: `1px solid ${t.line}`,
            display: "grid",
            placeItems: "center",
            fontFamily: MONO,
            fontSize: 8.5,
            fontWeight: 600,
            color: t.ink2,
          }}
        >
          MK
        </span>
        <span style={{ fontSize: 11, color: t.muted }}>
          On-call: <span style={{ color: t.ink2 }}>Maya K.</span>
        </span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
          <button
            aria-label="Acknowledge incident"
            disabled={state !== "triggered"}
            onClick={() => setState("acknowledged")}
            style={{
              border: `1px solid ${t.line}`,
              background: "transparent",
              color: state === "triggered" ? t.ink : t.muted,
              borderRadius: 6,
              padding: "5px 10px",
              fontSize: 11,
              fontWeight: 600,
              cursor: state === "triggered" ? "pointer" : "default",
              fontFamily: SANS,
            }}
          >
            {state === "triggered" ? "Acknowledge" : "Acked"}
          </button>
          <button
            aria-label="Resolve incident"
            disabled={state === "resolved"}
            onClick={() => setState("resolved")}
            style={{
              border: "none",
              background: state === "resolved" ? t.panel : t.ok,
              color: state === "resolved" ? t.muted : onAccent,
              borderRadius: 6,
              padding: "5px 10px",
              fontSize: 11,
              fontWeight: 600,
              cursor: state === "resolved" ? "default" : "pointer",
              fontFamily: SANS,
            }}
          >
            {state === "resolved" ? "Resolved" : "Resolve"}
          </button>
        </div>
      </div>

      <style>{`@keyframes oc{0%,100%{opacity:1}50%{opacity:.3}}`}</style>
    </div>
  );
}
