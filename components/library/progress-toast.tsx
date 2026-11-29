"use client";

// Progress Toast — single file, no dependencies besides React 18+.
// Copy this file into your app as components/progress-toast.tsx and render <ProgressToast />.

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
const SIZE_MB = 84;

export default function ProgressToast({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [pct, setPct] = useState(37);
  const [paused, setPaused] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const done = pct >= 100;

  useEffect(() => {
    if (paused || cancelled || done) return;
    const id = setInterval(() => setPct((p) => Math.min(100, p + 1.4)), 120);
    return () => clearInterval(id);
  }, [paused, cancelled, done]);

  const restart = () => {
    setPct(0);
    setPaused(false);
    setCancelled(false);
  };

  const c = cancelled ? t.bad : done ? t.ok : paused ? t.warn : t.accent;
  const mb = (pct / 100) * SIZE_MB;
  const title = cancelled ? "Upload cancelled" : done ? "Upload complete" : paused ? "Upload paused" : "Uploading brand-kit.zip";

  return (
    <div style={{ width: 340, fontFamily: SANS, boxSizing: "border-box" }}>
      <div
        style={{
          background: t.bg,
          border: `1px solid ${t.line}`,
          borderRadius: 12,
          padding: "12px 13px",
          boxShadow: "0 14px 30px -20px rgba(0,0,0,.45)",
          color: t.ink,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ width: 28, height: 28, borderRadius: 8, background: `${c}16`, display: "grid", placeItems: "center", flexShrink: 0 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
              {done ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : cancelled ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M12 19V6M6.5 11.5L12 6l5.5 5.5" />}
            </svg>
          </span>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: 11.5, fontWeight: 580 }}>{title}</div>
            <div style={{ fontSize: 10.5, color: t.muted, marginTop: 1, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
              {mb.toFixed(1)} / {SIZE_MB}.0 MB{!done && !cancelled && !paused ? " · 2.1 MB/s" : ""}
            </div>
          </div>
          <span style={{ fontSize: 15, fontWeight: 600, fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: c, minWidth: 40, textAlign: "right" }}>
            {Math.floor(pct)}%
          </span>
        </div>

        <div style={{ height: 4, borderRadius: 999, background: t.panel, border: `1px solid ${t.line}`, marginTop: 11, overflow: "hidden", position: "relative" }}>
          <div style={{ width: `${pct}%`, height: "100%", background: c, transition: "width 0.12s linear, background 0.2s" }} />
          {!paused && !done && !cancelled && (
            <div
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                width: 40,
                left: `calc(${pct}% - 40px)`,
                background: "linear-gradient(90deg, transparent, rgba(255,255,255,.45), transparent)",
                animation: "ptsheen 1.1s ease-in-out infinite",
              }}
            />
          )}
        </div>

        <div style={{ display: "flex", gap: 12, marginTop: 10, alignItems: "center" }}>
          {done || cancelled ? (
            <button
              onClick={restart}
              aria-label="Restart upload"
              style={{ border: 0, background: "transparent", padding: 0, color: t.accent, fontSize: 10.5, fontFamily: MONO, cursor: "pointer" }}
            >
              restart
            </button>
          ) : (
            <>
              <button
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? "Resume upload" : "Pause upload"}
                style={{ border: 0, background: "transparent", padding: 0, color: t.ink2, fontSize: 10.5, fontFamily: MONO, cursor: "pointer" }}
              >
                {paused ? "resume" : "pause"}
              </button>
              <button
                onClick={() => setCancelled(true)}
                aria-label="Cancel upload"
                style={{ border: 0, background: "transparent", padding: 0, color: t.muted, fontSize: 10.5, fontFamily: MONO, cursor: "pointer" }}
              >
                cancel
              </button>
            </>
          )}
          <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
            {done || cancelled ? "" : paused ? "paused" : `${Math.max(1, Math.ceil(((100 - pct) / 100) * 40))}s left`}
          </span>
        </div>
      </div>
      <style>{`@keyframes ptsheen{0%{opacity:0}50%{opacity:1}100%{opacity:0}}`}</style>
    </div>
  );
}
