"use client";

// Swipe Confirm — single file, no dependencies besides React 18+.
// Copy this file into your app as components/swipe-confirm.tsx and render <SwipeConfirm />.

import { useRef, useState } from "react";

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
const KNOB = 48;

export default function SwipeConfirm({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [frac, setFrac] = useState(0);
  const [done, setDone] = useState(false);
  const [dragging, setDragging] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const startX = useRef(0);
  const startFrac = useRef(0);

  const travel = () => {
    const el = trackRef.current;
    return Math.max(1, (el ? el.getBoundingClientRect().width : 270) - KNOB - 8);
  };

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (done) return;
    setDragging(true);
    startX.current = e.clientX;
    startFrac.current = frac;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setFrac(Math.max(0, Math.min(1, startFrac.current + (e.clientX - startX.current) / travel())));
  };
  const onUp = () => {
    if (!dragging) return;
    setDragging(false);
    if (frac >= 0.88) {
      setFrac(1);
      setDone(true);
    } else {
      setFrac(0);
    }
  };

  const reset = () => {
    setDone(false);
    setFrac(0);
  };

  return (
    <div
      style={{
        width: 320,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <style>{`
        @keyframes sc-shimmer { 0% { background-position: -120px 0; } 100% { background-position: 220px 0; } }
      `}</style>

      <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>
        Transfer
      </div>
      <div style={{ display: "flex", alignItems: "baseline", marginTop: 4 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums" }}>₱12,500.00</span>
        <span style={{ marginLeft: "auto", fontSize: 11, color: t.muted }}>to Maria Santos</span>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: t.muted, marginTop: 6 }}>
        <span>From <span style={{ color: t.ink2 }}>Savings ••4208</span></span>
        <span>Fee <span style={{ color: t.ink2, fontFamily: MONO }}>₱0.00</span></span>
      </div>

      <div
        ref={trackRef}
        style={{
          position: "relative",
          height: KNOB + 8,
          marginTop: 16,
          borderRadius: 999,
          background: done ? t.ok : t.panel,
          border: `1px solid ${done ? t.ok : t.line}`,
          overflow: "hidden",
          boxSizing: "border-box",
          transition: "background 0.25s ease, border-color 0.25s ease",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: `calc(${KNOB + 8}px + ${frac} * (100% - ${KNOB + 8}px))`,
            background: done ? t.ok : t.accent,
            opacity: done ? 1 : 0.18,
            borderRadius: 999,
            transition: dragging ? "none" : "width 0.25s ease",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
            paddingLeft: done ? 0 : KNOB / 2,
            fontSize: 12.5,
            fontWeight: 500,
            color: done ? "#fff" : "transparent",
            backgroundImage: done ? "none" : `linear-gradient(90deg, ${t.muted} 0%, ${t.ink} 50%, ${t.muted} 100%)`,
            backgroundSize: "120px 100%",
            backgroundRepeat: "no-repeat",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            animation: done ? "none" : "sc-shimmer 2.2s linear infinite",
            opacity: done ? 1 : Math.max(0, 1 - frac * 1.6),
            pointerEvents: "none",
          }}
        >
          {done ? "Sent — confirmation #TX-90412" : "Swipe to confirm"}
        </div>
        <div
          role="slider"
          aria-label="Swipe to confirm transfer"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(frac * 100)}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              setFrac(1);
              setDone(true);
            }
          }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          style={{
            position: "absolute",
            top: 3,
            left: `calc(3px + ${frac} * (100% - ${KNOB + 6}px))`,
            width: KNOB,
            height: KNOB,
            borderRadius: 999,
            background: t.bg,
            boxShadow: "0 1px 4px rgba(0,0,0,.25)",
            display: "grid",
            placeItems: "center",
            cursor: done ? "default" : dragging ? "grabbing" : "grab",
            touchAction: "none",
            outline: "none",
            color: done ? t.ok : t.accent,
            transition: dragging ? "none" : "left 0.25s ease",
          }}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {done ? <path d="M4 9.5 L7.5 13 L14 5.5" /> : <path d="M3 9h11M10 4.5 14.5 9 10 13.5" />}
          </svg>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", marginTop: 10, fontSize: 10.5, color: t.muted, height: 16 }}>
        {done ? (
          <>
            <span>Funds arrive in ~2 minutes.</span>
            <button
              aria-label="Reset demo"
              onClick={reset}
              style={{ marginLeft: "auto", background: "none", border: "none", padding: 0, color: t.accent, cursor: "pointer", fontSize: 10.5, fontFamily: "inherit" }}
            >
              Undo demo
            </button>
          </>
        ) : (
          <>
            <span>Drag all the way to the right to send.</span>
            <span style={{ marginLeft: "auto", fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{Math.round(frac * 100)}%</span>
          </>
        )}
      </div>
    </div>
  );
}
