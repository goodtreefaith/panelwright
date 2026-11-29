"use client";

// Unsaved Changes — single file, no dependencies besides React 18+.
// Copy this file into your app as components/unsaved-changes.tsx and render <UnsavedChanges />.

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = "ui-monospace, monospace";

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
          <div style={{ position: "absolute", inset: 0, background: theme === "dark" ? "rgba(0,0,0,.55)" : "rgba(20,19,18,.28)", animation: "ucfade .2s ease" }} />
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
              <span style={{ width: 28, height: 28, borderRadius: 8, background: `${t.warn}1c`, color: t.warn, display: "grid", placeItems: "center", fontWeight: 700, fontSize: 14, flexShrink: 0 }}>!</span>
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
