"use client";

// Shortcut Recorder — single file, no dependencies besides React 18+.
// Copy this file into your app as components/shortcut-recorder.tsx and render <ShortcutRecorder />.

import { useEffect, useState } from "react";

type Accent = { h: number; s: number; v: number };

function kit(theme: "light" | "dark", a: Accent) {
  const A = (l: number, s = a.s * 100) => `hsl(${a.h} ${s}% ${l}%)`;
  const dark = theme === "dark";
  return {
    dark,
    bg: dark ? "#181818" : "#ffffff",
    raised: dark ? "#202020" : "#f6f6f5",
    sunken: dark ? "#141414" : "#fafafa",
    ink: dark ? "#f5f5f4" : "#101010",
    ink2: dark ? "#a3a3a1" : "#4a4a48",
    muted: dark ? "#6f6f6d" : "#8a8a86",
    line: dark ? "rgba(255,255,255,0.075)" : "rgba(0,0,0,0.085)",
    lineStrong: dark ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.16)",
    accent: A(dark ? 66 : 46),
    accentSoft: A(dark ? 22 : 92),
    accentGlow: `0 0 20px ${A(62)}55`,
    ok: dark ? "#3ddc97" : "#12855a",
    warn: dark ? "#f0b354" : "#a86a10",
    bad: dark ? "#f2705f" : "#bf4132",
  };
}

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

type Row = { id: string; label: string; keys: string[] | null };

const DEFAULTS: Row[] = [
  { id: "palette", label: "Command palette", keys: ["⌘", "K"] },
  { id: "new", label: "New document", keys: ["⌘", "N"] },
  { id: "sidebar", label: "Toggle sidebar", keys: ["⌘", "\\"] },
  { id: "search", label: "Search files", keys: ["⌘", "⇧", "F"] },
  { id: "focus", label: "Focus mode", keys: null },
];

const MODS = new Set(["Meta", "Control", "Alt", "Shift"]);

function chord(e: KeyboardEvent) {
  const parts: string[] = [];
  if (e.metaKey) parts.push("⌘");
  if (e.ctrlKey) parts.push("⌃");
  if (e.altKey) parts.push("⌥");
  if (e.shiftKey) parts.push("⇧");
  if (MODS.has(e.key)) return null;
  const key = e.key === " " ? "Space" : e.key.length === 1 ? e.key.toUpperCase() : e.key;
  parts.push(key);
  return parts;
}

export default function ShortcutRecorder({
  theme = "dark",
  accent = { h: 223, s: 0.69, v: 0.65 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [rows, setRows] = useState<Row[]>(DEFAULTS);
  const [recording, setRecording] = useState<string | null>(null);

  useEffect(() => {
    if (!recording) return;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      if (e.key === "Escape") {
        setRecording(null);
        return;
      }
      if (e.key === "Backspace" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        setRows((prev) => prev.map((r) => (r.id === recording ? { ...r, keys: null } : r)));
        setRecording(null);
        return;
      }
      const keys = chord(e);
      if (!keys) return;
      setRows((prev) => prev.map((r) => (r.id === recording ? { ...r, keys } : r)));
      setRecording(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [recording]);

  const dirty = rows.some((r, i) => JSON.stringify(r.keys) !== JSON.stringify(DEFAULTS[i]?.keys ?? null));

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
        position: "relative",
        overflow: "hidden",
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
      }}
    >
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(90% 70% at 50% 120%, ${t.accent}22, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinejoin="round" aria-hidden>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M7 9h.01M12 9h.01M17 9h.01M8 13h8" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Shortcuts</span>
        <button
          type="button"
          aria-label="Reset shortcuts"
          onClick={() => {
            setRows(DEFAULTS.map((r) => ({ ...r, keys: r.keys ? [...r.keys] : null })));
            setRecording(null);
          }}
          style={{
            marginLeft: "auto",
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            border: `1px solid ${t.line}`,
            borderRadius: 999,
            padding: "3px 8px",
            background: "transparent",
            color: dirty ? t.ink : t.muted,
            font: "inherit",
            fontSize: 10,
            cursor: "pointer",
          }}
        >
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M3 12a9 9 0 1 0 3-6.7" />
            <path d="M3 4v5h5" />
          </svg>
          Reset
        </button>
      </div>

      <div style={{ position: "relative", marginTop: 8 }}>
        {rows.map((row) => {
          const live = recording === row.id;
          return (
            <div key={row.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0", borderTop: `1px solid ${t.line}` }}>
              <span style={{ flex: 1, fontSize: 12.5 }}>{row.label}</span>
              <button
                type="button"
                aria-label={live ? `Listening for ${row.label}` : row.keys ? `Change shortcut for ${row.label}` : `Set shortcut for ${row.label}`}
                onClick={() => setRecording(live ? null : row.id)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  border: `1px solid ${live ? t.accent : t.line}`,
                  borderRadius: 8,
                  padding: row.keys && !live ? "3px 4px" : "4px 10px",
                  background: live ? t.accentSoft : "transparent",
                  color: live ? t.accent : t.ink2,
                  font: "inherit",
                  fontSize: 11,
                  cursor: "pointer",
                  boxShadow: live ? t.accentGlow : "none",
                }}
              >
                {live ? (
                  "Press keys"
                ) : row.keys ? (
                  row.keys.map((k) => (
                    <span
                      key={k}
                      style={{
                        minWidth: 16,
                        textAlign: "center",
                        padding: "2px 5px",
                        borderRadius: 5,
                        border: `1px solid ${t.lineStrong}`,
                        background: t.raised,
                        color: t.ink,
                        fontFamily: MONO,
                        fontSize: 11,
                      }}
                    >
                      {k}
                    </span>
                  ))
                ) : (
                  "Set shortcut"
                )}
              </button>
            </div>
          );
        })}
      </div>

      <div style={{ position: "relative", marginTop: 8, fontSize: 11, color: t.muted }}>
        {recording ? "Press a key combination · Esc to cancel · Backspace clears" : "Click a shortcut to change it"}
      </div>
    </div>
  );
}
