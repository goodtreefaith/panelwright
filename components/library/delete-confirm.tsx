"use client";

// Delete Confirm — single file, no dependencies besides React 18+.
// Copy this file into your app as components/delete-confirm.tsx and render <DeleteConfirm />.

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
const NAME = "acme-web";

export default function DeleteConfirm({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [typed, setTyped] = useState("");
  const [state, setState] = useState<"idle" | "deleting" | "gone">("idle");
  const match = typed.trim() === NAME;

  const run = () => {
    if (!match) return;
    setState("deleting");
    setTimeout(() => setState("gone"), 900);
  };

  if (state === "gone") {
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
        {NAME} deleted ·{" "}
        <button
          onClick={() => {
            setState("idle");
            setTyped("");
          }}
          aria-label="Restore demo"
          style={{ border: 0, background: "transparent", color: t.accent, cursor: "pointer", font: "inherit" }}
        >
          restore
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
        boxShadow: "0 18px 40px -26px rgba(0,0,0,.45)",
      }}
    >
      <div style={{ display: "flex", gap: 11, alignItems: "flex-start" }}>
        <span
          style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            background: `${t.bad}18`,
            display: "grid",
            placeItems: "center",
            flexShrink: 0,
          }}
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={t.bad} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 7h16M9 7V4.5h6V7M6.5 7l.8 12.5h9.4L17.5 7M10 11v5M14 11v5" />
          </svg>
        </span>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-0.01em" }}>Delete project?</div>
          <div style={{ fontSize: 11.5, color: t.ink2, marginTop: 3, lineHeight: 1.5 }}>
            This permanently removes <b style={{ color: t.ink, fontWeight: 590 }}>{NAME}</b>, its 14 deployments and 3 connected domains. This can’t be undone.
          </div>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          gap: 14,
          marginTop: 13,
          background: t.panel,
          border: `1px solid ${t.line}`,
          borderRadius: 9,
          padding: "8px 11px",
        }}
      >
        {[
          ["Deploys", "14"],
          ["Domains", "3"],
          ["Storage", "1.8 GB"],
        ].map(([l, v]) => (
          <div key={l}>
            <div style={{ fontSize: 12, fontWeight: 600, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{v}</div>
            <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>{l}</div>
          </div>
        ))}
      </div>

      <label style={{ display: "block", marginTop: 13, fontSize: 10.5, color: t.ink2 }}>
        Type <span style={{ fontFamily: MONO, color: t.ink }}>{NAME}</span> to confirm
        <input
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          aria-label="Type project name to confirm"
          placeholder={NAME}
          style={{
            display: "block",
            width: "100%",
            boxSizing: "border-box",
            marginTop: 5,
            height: 32,
            borderRadius: 8,
            border: `1px solid ${match ? t.bad : t.line}`,
            background: t.bg,
            color: t.ink,
            padding: "0 10px",
            fontSize: 11.5,
            fontFamily: MONO,
            outline: "none",
          }}
        />
      </label>

      <div style={{ display: "flex", gap: 8, marginTop: 14, justifyContent: "flex-end" }}>
        <button
          onClick={() => setTyped("")}
          aria-label="Cancel"
          style={{
            height: 32,
            padding: "0 14px",
            borderRadius: 8,
            border: `1px solid ${t.line}`,
            background: "transparent",
            color: t.ink2,
            fontSize: 11.5,
            fontFamily: "inherit",
            cursor: "pointer",
          }}
        >
          Cancel
        </button>
        <button
          onClick={run}
          disabled={!match || state === "deleting"}
          aria-label="Delete project"
          style={{
            height: 32,
            padding: "0 14px",
            borderRadius: 8,
            border: 0,
            background: t.bad,
            color: "#fff",
            fontSize: 11.5,
            fontWeight: 550,
            fontFamily: "inherit",
            cursor: match ? "pointer" : "not-allowed",
            opacity: match ? 1 : 0.4,
            transition: "opacity 0.15s",
          }}
        >
          {state === "deleting" ? "Deleting…" : "Delete project"}
        </button>
      </div>
    </div>
  );
}
