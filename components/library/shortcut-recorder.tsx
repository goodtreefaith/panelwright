"use client";

// Shortcut Recorder — single file, no dependencies besides React 18+.
// Copy this file into your app as components/shortcut-recorder.tsx and render <ShortcutRecorder />.

import { useState } from "react";
import type { KeyboardEvent } from "react";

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

const TAKEN: Record<string, string> = {
  "⌘ P": "Quick open",
  "⌘ ⇧ P": "Command palette",
  "⌘ S": "Save",
  "⌘ ⇧ F": "Search in project",
};

const KEY_LABEL: Record<string, string> = {
  " ": "Space",
  ArrowUp: "↑",
  ArrowDown: "↓",
  ArrowLeft: "←",
  ArrowRight: "→",
  Enter: "↵",
  Backspace: "⌫",
  Tab: "⇥",
};

const IS_MOD = (k: string) => k === "Meta" || k === "Control" || k === "Alt" || k === "Shift";

export default function ShortcutRecorder({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [keys, setKeys] = useState<string[]>(["⌘", "K"]);
  const [recording, setRecording] = useState(false);
  const [held, setHeld] = useState<string[]>([]);

  const mods = (e: KeyboardEvent<HTMLDivElement>): string[] => {
    const m: string[] = [];
    if (e.ctrlKey) m.push("⌃");
    if (e.altKey) m.push("⌥");
    if (e.shiftKey) m.push("⇧");
    if (e.metaKey) m.push("⌘");
    return m;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!recording) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setRecording(true);
        setHeld([]);
      }
      return;
    }
    e.preventDefault();
    if (e.key === "Escape") {
      setRecording(false);
      setHeld([]);
      return;
    }
    const m = mods(e);
    if (IS_MOD(e.key)) {
      setHeld(m);
      return;
    }
    const k = KEY_LABEL[e.key] ?? (e.key.length === 1 ? e.key.toUpperCase() : e.key);
    setKeys([...m, k]);
    setRecording(false);
    setHeld([]);
  };

  const combo = keys.join(" ");
  const conflict = TAKEN[combo];
  const shown = recording ? held : keys;

  const chip = (k: string, i: number, ghost = false) => (
    <kbd
      key={`${k}-${i}`}
      style={{
        minWidth: 28,
        height: 28,
        padding: "0 8px",
        borderRadius: 7,
        background: ghost ? "transparent" : t.bg,
        borderStyle: "solid",
        borderColor: t.line,
        borderWidth: ghost ? 1 : "1px 1px 2px",
        color: ghost ? t.muted : t.ink,
        fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
        fontSize: 13,
        fontWeight: 600,
        display: "inline-grid",
        placeItems: "center",
        boxSizing: "border-box",
      }}
    >
      {k}
    </kbd>
  );

  return (
    <div
      style={{
        width: 344,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <style>{`@keyframes sr-pulse { 0%,100% { opacity: 1; } 50% { opacity: .35; } }`}</style>
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>Keyboard shortcut</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          Toggle sidebar
        </span>
      </div>

      <div
        role="button"
        tabIndex={0}
        aria-label={recording ? "Recording shortcut. Press a key combination, or Escape to cancel" : "Record a new shortcut"}
        onClick={() => {
          setRecording(true);
          setHeld([]);
        }}
        onKeyDown={onKeyDown}
        onBlur={() => {
          setRecording(false);
          setHeld([]);
        }}
        style={{
          marginTop: 12,
          minHeight: 56,
          padding: "0 12px",
          borderRadius: 10,
          background: t.panel,
          border: `1px ${recording ? "solid" : "solid"} ${recording ? t.accent : conflict ? t.warn : t.line}`,
          boxShadow: recording ? `0 0 0 3px ${t.accent}22` : "none",
          display: "flex",
          alignItems: "center",
          gap: 6,
          cursor: "pointer",
          outline: "none",
          transition: "border-color 0.15s ease, box-shadow 0.15s ease",
        }}
      >
        {shown.map((k, i) => (
          <span key={`${k}-${i}`} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            {i > 0 && <span style={{ color: t.muted, fontSize: 11 }}>+</span>}
            {chip(k, i)}
          </span>
        ))}
        {recording && (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, animation: "sr-pulse 1.2s ease-in-out infinite" }}>
            {held.length > 0 && <span style={{ color: t.muted, fontSize: 11 }}>+</span>}
            {chip("?", 99, true)}
            <span style={{ fontSize: 11.5, color: t.accent, marginLeft: 4 }}>Press keys…</span>
          </span>
        )}
        {!recording && shown.length === 0 && <span style={{ fontSize: 12, color: t.muted }}>Click to record</span>}
        <button
          aria-label="Clear shortcut"
          onClick={(e) => {
            e.stopPropagation();
            setKeys([]);
            setRecording(false);
          }}
          style={{
            marginLeft: "auto",
            width: 24,
            height: 24,
            borderRadius: 6,
            border: "none",
            background: "transparent",
            color: t.muted,
            cursor: "pointer",
            display: "grid",
            placeItems: "center",
            padding: 0,
          }}
        >
          <svg width="10" height="10" viewBox="0 0 10 10">
            <path d="M1.5 1.5 L8.5 8.5 M8.5 1.5 L1.5 8.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <div style={{ marginTop: 8, minHeight: 16, fontSize: 11, color: conflict ? t.warn : recording ? t.ink2 : t.muted }}>
        {conflict
          ? `Conflicts with “${conflict}”. It will be reassigned.`
          : recording
            ? "Hold modifiers, then press a key. Esc to cancel."
            : keys.length
              ? "No conflicts."
              : "No shortcut assigned."}
      </div>

      <div style={{ marginTop: 12, paddingTop: 10, borderTop: `1px solid ${t.line}`, display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
        <span style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', color: t.muted }}>In use</span>
        {Object.keys(TAKEN).map((k) => (
          <span key={k} style={{ fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 10, color: t.muted, padding: "2px 6px", borderRadius: 5, border: `1px solid ${t.line}` }}>
            {k}
          </span>
        ))}
      </div>
    </div>
  );
}
