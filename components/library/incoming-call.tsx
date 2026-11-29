"use client";

// Incoming Call — single file, no dependencies besides React 18+.
// Copy this file into your app as components/incoming-call.tsx and render <IncomingCall />.

import { useEffect, useState } from "react";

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

type CallState = "ringing" | "connected" | "declined";

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

function PhoneIcon({ rotate = 0 }: { rotate?: number }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transform: `rotate(${rotate}deg)` }}>
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
    </svg>
  );
}

export default function IncomingCall({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [state, setState] = useState<CallState>("ringing");
  const [secs, setSecs] = useState(0);

  useEffect(() => {
    if (state !== "connected") return;
    const id = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [state]);

  const reset = () => {
    setSecs(0);
    setState("ringing");
  };

  const circle = (bg: string): React.CSSProperties => ({
    width: 52,
    height: 52,
    borderRadius: 999,
    border: 0,
    background: bg,
    color: t.bg,
    display: "grid",
    placeItems: "center",
    cursor: "pointer",
    boxShadow: "0 6px 14px -8px rgba(0,0,0,.4)",
  });

  return (
    <div
      style={{
        width: 300,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>
        {state === "ringing" ? "Incoming video call" : state === "connected" ? "Connected" : "Call ended"}
      </div>

      <div style={{ position: "relative", width: 84, height: 84, margin: "18px auto 0" }}>
        {state === "ringing" &&
          [0, 1].map((i) => (
            <span
              key={i}
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: 999,
                border: `2px solid ${t.ok}`,
                animation: `icring 1.8s ease-out ${i * 0.9}s infinite`,
              }}
            />
          ))}
        <div
          style={{
            position: "absolute",
            inset: 6,
            borderRadius: 999,
            background: "hsl(18 62% 54%)",
            color: "#fff",
            display: "grid",
            placeItems: "center",
            fontSize: 22,
            fontWeight: 700,
            boxShadow: `0 0 0 3px ${t.bg}, 0 0 0 4px ${t.line}`,
          }}
        >
          NO
        </div>
      </div>

      <div style={{ fontSize: 17, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 14 }}>Nadia Okafor</div>
      <div style={{ fontSize: 11, color: t.muted, marginTop: 2 }}>Product Design · Lagos</div>

      {state === "ringing" && (
        <div style={{ display: "flex", justifyContent: "center", gap: 44, marginTop: 20 }}>
          <div>
            <button aria-label="Decline call" onClick={() => setState("declined")} style={circle(t.bad)}>
              <PhoneIcon rotate={135} />
            </button>
            <div style={{ fontSize: 10, color: t.muted, marginTop: 6 }}>Decline</div>
          </div>
          <div>
            <button aria-label="Accept call" onClick={() => setState("connected")} style={{ ...circle(t.ok), animation: "icshake 1.6s ease-in-out infinite" }}>
              <PhoneIcon />
            </button>
            <div style={{ fontSize: 10, color: t.muted, marginTop: 6 }}>Accept</div>
          </div>
        </div>
      )}

      {state === "connected" && (
        <div style={{ marginTop: 18 }}>
          <div style={{ fontSize: 26, fontWeight: 600, fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: t.ok }}>{fmt(secs)}</div>
          <button
            aria-label="End call"
            onClick={() => setState("declined")}
            style={{ ...circle(t.bad), margin: "12px auto 0", width: 44, height: 44 }}
          >
            <PhoneIcon rotate={135} />
          </button>
        </div>
      )}

      {state === "declined" && (
        <div style={{ marginTop: 18 }}>
          <div style={{ fontSize: 11.5, color: t.ink2 }}>{secs > 0 ? `Call lasted ${fmt(secs)}` : "You declined the call"}</div>
          <button
            onClick={reset}
            style={{
              marginTop: 12,
              border: `1px solid ${t.line}`,
              background: "transparent",
              color: t.ink2,
              borderRadius: 7,
              padding: "6px 12px",
              fontSize: 10.5,
              fontFamily: MONO,
              cursor: "pointer",
            }}
          >
            ring again
          </button>
        </div>
      )}

      <style>{`@keyframes icring{0%{transform:scale(.8);opacity:.7}100%{transform:scale(1.5);opacity:0}}@keyframes icshake{0%,60%,100%{transform:rotate(0)}10%,30%{transform:rotate(-10deg)}20%,40%{transform:rotate(10deg)}}`}</style>
    </div>
  );
}
