"use client";

// WebSocket Inspector — single file, no dependencies besides React 18+.
// Copy this file into your app as components/websocket-inspector.tsx and render <WebsocketInspector />.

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

type Frame = { id: number; dir: "up" | "down"; type: "text" | "ping" | "pong" | "close"; size: number; at: string; payload: string };

const FRAMES: Frame[] = [
  { id: 1, dir: "up", type: "text", size: 74, at: "14:20:01.112", payload: '{"op":"subscribe","channel":"orders.eu","since":1789352400}' },
  { id: 2, dir: "down", type: "text", size: 52, at: "14:20:01.148", payload: '{"op":"ack","channel":"orders.eu","seq":0}' },
  { id: 3, dir: "down", type: "text", size: 188, at: "14:20:02.903", payload: '{"op":"event","seq":1,"data":{"order":"ord_8f3a","total":12900,"currency":"eur"}}' },
  { id: 4, dir: "up", type: "ping", size: 0, at: "14:20:15.002", payload: "(empty)" },
  { id: 5, dir: "down", type: "pong", size: 0, at: "14:20:15.031", payload: "(empty)" },
  { id: 6, dir: "down", type: "text", size: 164, at: "14:20:17.540", payload: '{"op":"event","seq":2,"data":{"order":"ord_8f3b","total":4900,"currency":"eur"}}' },
];

export default function WebsocketInspector({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [sel, setSel] = useState<number>(3);
  const selected = FRAMES.find((f) => f.id === sel) ?? FRAMES[0];

  const up = FRAMES.filter((f) => f.dir === "up").reduce((a, f) => a + f.size, 0);
  const down = FRAMES.filter((f) => f.dir === "down").reduce((a, f) => a + f.size, 0);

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
        <span style={{ fontWeight: 600, fontSize: 13 }}>WebSocket</span>
        <span
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            fontFamily: MONO,
            fontSize: 9.5,
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            color: t.ok,
            background: `${t.ok}18`,
            borderRadius: 999,
            padding: "2px 8px",
          }}
        >
          <span style={{ width: 5, height: 5, borderRadius: 999, background: t.ok, animation: "ws 1.8s ease-in-out infinite" }} />
          connected
        </span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.muted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 140 }}>
          wss://stream.acme.io/v2
        </span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "18px 44px 1fr 44px", gap: 8, padding: "7px 16px", fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>
        <span />
        <span>type</span>
        <span>time</span>
        <span style={{ textAlign: "right" }}>size</span>
      </div>

      {FRAMES.map((f) => {
        const on = sel === f.id;
        const c = f.dir === "up" ? t.warn : t.ok;
        return (
          <button
            key={f.id}
            aria-label={`Inspect frame ${f.id}`}
            onClick={() => setSel(f.id)}
            style={{
              display: "grid",
              gridTemplateColumns: "18px 44px 1fr 44px",
              gap: 8,
              alignItems: "center",
              width: "100%",
              border: "none",
              borderTop: `1px solid ${t.line}`,
              background: on ? `${t.accent}12` : "transparent",
              boxShadow: on ? `inset 2px 0 0 ${t.accent}` : "none",
              color: "inherit",
              font: "inherit",
              textAlign: "left",
              padding: "7px 16px",
              cursor: "pointer",
              fontFamily: MONO,
              fontSize: 10.5,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            <span style={{ color: c, fontSize: 12, fontWeight: 700 }}>{f.dir === "up" ? "↑" : "↓"}</span>
            <span style={{ color: t.ink2 }}>{f.type}</span>
            <span style={{ color: t.muted }}>{f.at}</span>
            <span style={{ textAlign: "right", color: t.ink2 }}>{f.size} B</span>
          </button>
        );
      })}

      <div style={{ borderTop: `1px solid ${t.line}`, padding: "10px 16px 12px", background: t.panel }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 9.5, color: t.muted, marginBottom: 6 }}>
          <span>
            frame #{selected.id} · {selected.dir === "up" ? "sent" : "received"}
          </span>
          <span style={{ fontVariantNumeric: "tabular-nums" }}>↑ {up} B · ↓ {down} B</span>
        </div>
        <div
          style={{
            background: theme === "dark" ? "#121211" : t.bg,
            border: `1px solid ${t.line}`,
            borderRadius: 8,
            padding: "8px 10px",
            fontFamily: MONO,
            fontSize: 10.5,
            lineHeight: 1.6,
            color: t.ink2,
            wordBreak: "break-all",
          }}
        >
          {selected.payload}
        </div>
      </div>

      <style>{`@keyframes ws{0%,100%{opacity:1}50%{opacity:.3}}`}</style>
    </div>
  );
}
