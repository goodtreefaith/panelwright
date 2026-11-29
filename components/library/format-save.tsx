"use client";

// Format Save — single file, no dependencies besides React 18+.
// Copy this file into your app as components/format-save.tsx and render <FormatSave />.

import { useEffect, useRef, useState } from "react";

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

type State = "dirty" | "saving" | "saved";

export default function FormatSave({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [state, setState] = useState<State>("dirty");
  const [progress, setProgress] = useState(0);
  const timers = useRef<ReturnType<typeof setInterval>[]>([]);

  useEffect(() => () => timers.current.forEach(clearInterval), []);

  const save = () => {
    if (state === "saving") return;
    setState("saving");
    setProgress(0);
    const id = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(id);
          setState("saved");
          const reset = setTimeout(() => setState("dirty"), 2400);
          timers.current.push(reset as unknown as ReturnType<typeof setInterval>);
          return 100;
        }
        return Math.min(100, p + 8 + Math.random() * 14);
      });
    }, 90);
    timers.current.push(id);
  };

  const label = state === "saved" ? "Saved" : state === "saving" ? "Saving…" : "Save changes";

  return (
    <div
      style={{
        width: 322,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11.5 }}>
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: 999,
            background: state === "dirty" ? t.warn : state === "saving" ? t.accent : t.ok,
          }}
        />
        <span style={{ color: t.muted }}>
          {state === "dirty" ? "Unsaved changes" : state === "saving" ? "Writing to disk" : "All changes saved"}
        </span>
        <span style={{ marginLeft: "auto", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 9.5, color: t.muted }}>
          style.css
        </span>
      </div>

      <div
        style={{
          marginTop: 12,
          border: `1px solid ${t.line}`,
          borderRadius: 9,
          overflow: "hidden",
        }}
      >
        {[
          [".card {", t.ink2],
          ["  border-radius: 14px;", t.muted],
          ["  box-shadow: 0 8px 24px;", t.muted],
          ["}", t.ink2],
        ].map(([line, color], i) => (
          <div
            key={i}
            style={{
              display: "flex",
              fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
              fontSize: 10.5,
              lineHeight: 1.9,
              background: i % 2 ? t.panel : "transparent",
            }}
          >
            <span style={{ width: 26, textAlign: "right", color: t.line, paddingRight: 8, userSelect: "none" }}>
              {i + 1}
            </span>
            <span style={{ color: color as string }}>{line}</span>
          </div>
        ))}
      </div>

      <button
        onClick={save}
        disabled={state === "saving"}
        style={{
          marginTop: 13,
          width: "100%",
          height: 38,
          borderRadius: 9,
          border: `1px solid ${state === "saved" ? t.ok : t.ink}`,
          background: state === "saved" ? `${t.ok}18` : t.ink,
          color: state === "saved" ? t.ok : t.bg,
          fontSize: 12.5,
          fontWeight: 550,
          font: "inherit",
          cursor: state === "saving" ? "progress" : "pointer",
          position: "relative",
          overflow: "hidden",
          transition: "background 0.2s ease, color 0.2s ease, border-color 0.2s ease",
        }}
      >
        {state === "saving" && (
          <span
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: `${progress}%`,
              background: t.accent,
              opacity: 0.35,
              transition: "width 0.12s linear",
            }}
          />
        )}
        <span style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 6 }}>
          {state === "saved" && (
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="m20 6-11 11-5-5" />
            </svg>
          )}
          {state === "saving" && (
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" style={{ animation: "fs 0.9s linear infinite" }}>
              <path d="M21 12a9 9 0 1 1-6.2-8.6" />
            </svg>
          )}
          {label}
        </span>
      </button>

      <div style={{ marginTop: 8, fontSize: 9.5, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', textAlign: "center" }}>
        ⌘S to save · autosave in 30s
      </div>

      <style>{`@keyframes fs{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
