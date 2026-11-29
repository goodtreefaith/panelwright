"use client";

// Update Installer — single file, no dependencies besides React 18+.
// Copy this file into your app as components/update-installer.tsx and render <UpdateInstaller />.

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

type Phase = "idle" | "installing" | "done" | "later";

const NOTES: string[] = [
  "Faster cold start — 38% quicker on large workspaces",
  "New keyboard shortcut palette (⌘K)",
  "Fixes a crash when pasting images over 8 MB",
];

export default function UpdateInstaller({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [phase, setPhase] = useState<Phase>("idle");
  const [pct, setPct] = useState(0);

  useEffect(() => {
    if (phase !== "installing") return;
    const id = setInterval(() => setPct((p) => Math.min(100, p + 3 + ((p * 7) % 5))), 120);
    return () => clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (pct >= 100) setPhase("done");
  }, [pct]);

  const reset = () => {
    setPct(0);
    setPhase("idle");
  };

  const mb = ((pct / 100) * 86.4).toFixed(1);

  if (phase === "later") {
    return (
      <div
        style={{
          width: 340,
          padding: 22,
          border: `1px dashed ${t.line}`,
          borderRadius: 14,
          textAlign: "center",
          color: t.muted,
          fontSize: 11.5,
          fontFamily: MONO,
          boxSizing: "border-box",
        }}
      >
        we&apos;ll remind you tomorrow ·{" "}
        <button onClick={reset} style={{ border: 0, background: "transparent", color: t.accent, cursor: "pointer", font: "inherit" }}>
          undo
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        width: 340,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: phase === "done" ? `${t.ok}1c` : `${t.accent}1c`,
            color: phase === "done" ? t.ok : t.accent,
            display: "grid",
            placeItems: "center",
            flexShrink: 0,
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            {phase === "done" ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 20h14" />}
          </svg>
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>
            {phase === "done" ? "Update installed" : "Update available"}
          </div>
          <div style={{ fontSize: 10.5, color: t.muted, marginTop: 1 }}>Meridian Desktop · 86.4 MB</div>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          marginTop: 14,
          padding: "9px 0",
          background: t.panel,
          border: `1px solid ${t.line}`,
          borderRadius: 9,
          fontFamily: MONO,
          fontVariantNumeric: "tabular-nums",
          fontSize: 13,
        }}
      >
        <span style={{ color: t.muted, textDecoration: phase === "done" ? "none" : "line-through" }}>v4.12.1</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={t.muted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-label="to"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        <span style={{ color: phase === "done" ? t.ok : t.ink, fontWeight: 600 }}>v4.13.0</span>
      </div>

      {phase === "installing" || phase === "done" ? (
        <div style={{ marginTop: 14 }}>
          <div style={{ height: 5, borderRadius: 999, background: t.panel, overflow: "hidden" }}>
            <div style={{ width: `${pct}%`, height: "100%", background: phase === "done" ? t.ok : t.accent, borderRadius: 999, transition: "width .12s linear" }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 10, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
            <span>{phase === "done" ? "Ready to relaunch" : "Installing…"}</span>
            <span>
              {mb} / 86.4 MB · {Math.round(pct)}%
            </span>
          </div>
        </div>
      ) : (
        <ul style={{ margin: "14px 0 0", padding: 0, listStyle: "none", display: "grid", gap: 6 }}>
          {NOTES.map((n) => (
            <li key={n} style={{ display: "flex", gap: 8, fontSize: 11, color: t.ink2, lineHeight: 1.45 }}>
              <span style={{ color: t.accent, fontWeight: 700 }}>+</span>
              {n}
            </li>
          ))}
        </ul>
      )}

      <div style={{ display: "flex", gap: 7, marginTop: 15 }}>
        {phase === "done" ? (
          <button
            onClick={reset}
            style={{ flex: 1, height: 32, border: 0, borderRadius: 8, background: t.ink, color: t.bg, fontSize: 11.5, fontWeight: 550, fontFamily: "inherit", cursor: "pointer" }}
          >
            Relaunch now
          </button>
        ) : (
          <>
            <button
              onClick={() => setPhase("installing")}
              disabled={phase === "installing"}
              style={{
                flex: 1,
                height: 32,
                border: 0,
                borderRadius: 8,
                background: t.ink,
                color: t.bg,
                fontSize: 11.5,
                fontWeight: 550,
                fontFamily: "inherit",
                cursor: phase === "installing" ? "default" : "pointer",
                opacity: phase === "installing" ? 0.55 : 1,
              }}
            >
              {phase === "installing" ? "Installing…" : "Install now"}
            </button>
            <button
              onClick={() => setPhase("later")}
              disabled={phase === "installing"}
              style={{
                height: 32,
                padding: "0 14px",
                border: `1px solid ${t.line}`,
                borderRadius: 8,
                background: "transparent",
                color: t.ink2,
                fontSize: 11.5,
                fontFamily: "inherit",
                cursor: phase === "installing" ? "default" : "pointer",
                opacity: phase === "installing" ? 0.5 : 1,
              }}
            >
              Later
            </button>
          </>
        )}
      </div>
    </div>
  );
}
