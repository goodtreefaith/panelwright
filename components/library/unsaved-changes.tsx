"use client";

// Unsaved Changes — single file, no dependencies besides React 18+.
// Copy this file into your app as components/unsaved-changes.tsx and render <UnsavedChanges />.

import { useState } from "react";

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

type Outcome = "open" | "saved" | "discarded" | "cancelled";

const CHANGES: { file: string; add: number; del: number }[] = [
  { file: "pricing-page.tsx", add: 24, del: 6 },
  { file: "hero-copy.md", add: 9, del: 3 },
  { file: "theme.css", add: 2, del: 0 },
];

const MSG: Record<Exclude<Outcome, "open">, { text: string; color: "ok" | "muted" | "ink2" }> = {
  saved: { text: "3 files saved", color: "ok" },
  discarded: { text: "Changes discarded", color: "muted" },
  cancelled: { text: "Still editing — nothing closed", color: "ink2" },
};

export default function UnsavedChanges({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [outcome, setOutcome] = useState<Outcome>("open");

  return (
    <div
      style={{
        position: "relative",
        width: 340,
        height: 250,
        background: t.panel,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        overflow: "hidden",
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ padding: "12px 14px", opacity: 0.55 }}>
        <div style={{ height: 8, width: "40%", borderRadius: 4, background: t.line }} />
        <div style={{ height: 6, width: "80%", borderRadius: 3, background: t.line, marginTop: 10 }} />
        <div style={{ height: 6, width: "66%", borderRadius: 3, background: t.line, marginTop: 7 }} />
        <div style={{ height: 6, width: "74%", borderRadius: 3, background: t.line, marginTop: 7 }} />
      </div>

      {outcome === "open" ? (
        <>
          <div style={{ position: "absolute", inset: 0, background: theme === "dark" ? "rgba(0,0,0,.55)" : "rgba(13,20,23,.28)", animation: "ucfade .2s ease" }} />
          <div
            role="alertdialog"
            aria-label="Unsaved changes"
            style={{
              position: "absolute",
              left: 16,
              right: 16,
              top: "50%",
              transform: "translateY(-50%)",
              background: t.bg,
              border: `1px solid ${t.line}`,
              borderRadius: 12,
              padding: 14,
              boxShadow: "0 24px 48px -20px rgba(0,0,0,.5)",
              animation: "ucpop .24s cubic-bezier(.2,.9,.25,1)",
            }}
          >
            <div style={{ display: "flex", gap: 10 }}>
              <span style={{ width: 28, height: 28, borderRadius: 8, background: `${t.warn}1c`, color: t.warn, display: "grid", placeItems: "center", flexShrink: 0 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M12 6v8M12 18h.01" />
                </svg>
              </span>
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 600 }}>You have unsaved changes</div>
                <div style={{ fontSize: 10.5, color: t.muted, marginTop: 2, lineHeight: 1.45 }}>
                  If you leave now, your edits to 3 files will be lost.
                </div>
              </div>
            </div>

            <div style={{ marginTop: 10, display: "grid", gap: 3 }}>
              {CHANGES.map((c) => (
                <div key={c.file} style={{ display: "flex", fontSize: 10, fontFamily: MONO, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>
                  <span style={{ flex: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.file}</span>
                  <span style={{ color: t.ok }}>+{c.add}</span>
                  <span style={{ color: t.bad, marginLeft: 6 }}>−{c.del}</span>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", gap: 6, marginTop: 13 }}>
              <button
                onClick={() => setOutcome("discarded")}
                aria-label="Discard changes"
                style={{ height: 30, padding: "0 10px", borderRadius: 7, border: `1px solid ${t.bad}55`, background: "transparent", color: t.bad, fontSize: 11, fontFamily: "inherit", cursor: "pointer" }}
              >
                Discard
              </button>
              <button
                onClick={() => setOutcome("cancelled")}
                aria-label="Cancel and keep editing"
                style={{ height: 30, padding: "0 10px", borderRadius: 7, border: `1px solid ${t.line}`, background: "transparent", color: t.ink2, fontSize: 11, fontFamily: "inherit", cursor: "pointer", marginLeft: "auto" }}
              >
                Cancel
              </button>
              <button
                onClick={() => setOutcome("saved")}
                aria-label="Save changes"
                style={{ height: 30, padding: "0 12px", borderRadius: 7, border: 0, background: t.ink, color: t.bg, fontSize: 11, fontWeight: 550, fontFamily: "inherit", cursor: "pointer" }}
              >
                Save all
              </button>
            </div>
          </div>
        </>
      ) : (
        <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", background: `${t.panel}ee` }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: outcome === "saved" ? t.ok : t.ink }}>{MSG[outcome].text}</div>
            <button
              onClick={() => setOutcome("open")}
              style={{ marginTop: 8, border: `1px solid ${t.line}`, background: "transparent", color: t.ink2, borderRadius: 6, padding: "3px 9px", fontSize: 10, fontFamily: MONO, cursor: "pointer" }}
            >
              try again
            </button>
          </div>
        </div>
      )}

      <style>{`@keyframes ucfade{from{opacity:0}to{opacity:1}}@keyframes ucpop{from{opacity:0;transform:translateY(-46%) scale(.97)}to{opacity:1;transform:translateY(-50%)}}`}</style>
    </div>
  );
}
