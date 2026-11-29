"use client";

// Undo Toast — single file, no dependencies besides React 18+.
// Copy this file into your app as components/undo-toast.tsx and render <UndoToast />.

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = "ui-monospace, monospace";
const TOTAL = 6000;
const TICK = 50;

export default function UndoToast({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [left, setLeft] = useState(TOTAL);
  const [phase, setPhase] = useState<"running" | "undone" | "done">("running");

  useEffect(() => {
    if (phase !== "running") return;
    const id = setInterval(() => {
      setLeft((l) => {
        if (l - TICK <= 0) {
          setPhase("done");
          return 0;
        }
        return l - TICK;
      });
    }, TICK);
    return () => clearInterval(id);
  }, [phase]);

  const replay = () => {
    setLeft(TOTAL);
    setPhase("running");
  };

  const pct = (left / TOTAL) * 100;
  const secs = Math.ceil(left / 1000);

  return (
    <div style={{ width: 340, fontFamily: SANS, boxSizing: "border-box" }}>
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          background: t.ink,
          color: t.bg,
          borderRadius: 11,
          padding: "11px 12px 14px",
          display: "flex",
          alignItems: "center",
          gap: 10,
          boxShadow: "0 14px 30px -18px rgba(0,0,0,.5)",
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={t.bg} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.8, flexShrink: 0 }}>
          <path d="M4 7h16M9 7V4.5h6V7M6.5 7l.8 12.5h9.4L17.5 7" />
        </svg>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 11.5, fontWeight: 580 }}>
            {phase === "undone" ? "Restored" : phase === "done" ? "Deleted for good" : "3 files moved to trash"}
          </div>
          <div style={{ fontSize: 10.5, opacity: 0.65, marginTop: 1 }}>
            {phase === "undone" ? "brand-kit, logo.svg, deck.key are back" : phase === "done" ? "Undo window closed" : "brand-kit.zip, logo.svg, deck.key"}
          </div>
        </div>
        {phase === "running" ? (
          <>
            <span style={{ fontFamily: MONO, fontSize: 10.5, fontVariantNumeric: "tabular-nums", opacity: 0.6 }}>{secs}s</span>
            <button
              onClick={() => setPhase("undone")}
              aria-label="Undo"
              style={{
                border: `1px solid ${t.bg}55`,
                background: "transparent",
                color: t.bg,
                borderRadius: 6,
                padding: "4px 10px",
                fontSize: 11,
                fontWeight: 600,
                fontFamily: "inherit",
                cursor: "pointer",
              }}
            >
              Undo
            </button>
          </>
        ) : (
          <button
            onClick={replay}
            aria-label="Replay"
            style={{ border: 0, background: "transparent", color: t.bg, opacity: 0.7, fontSize: 10.5, fontFamily: MONO, cursor: "pointer" }}
          >
            replay
          </button>
        )}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 3, background: `${t.bg}22` }}>
          <div
            style={{
              height: "100%",
              width: `${phase === "running" ? pct : phase === "undone" ? 100 : 0}%`,
              background: phase === "undone" ? t.ok : t.bg,
              opacity: phase === "undone" ? 1 : 0.85,
              transition: `width ${TICK}ms linear`,
            }}
          />
        </div>
      </div>
      <div style={{ marginTop: 8, fontSize: 10, fontFamily: MONO, color: t.muted, textAlign: "center", letterSpacing: "0.06em" }}>
        {phase === "running" ? "bar drains over 6s — click Undo to restore" : "demo finished"}
      </div>
    </div>
  );
}
