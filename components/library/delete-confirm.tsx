"use client";

// Delete Confirm — single file, no dependencies besides React 18+.
// Copy this file into your app as components/delete-confirm.tsx and render <DeleteConfirm />.

import { useState, type ReactNode } from "react";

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
const NAME = "atlas-web";

function Ico({ c, size = 14, children }: { c: string; size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flex: "none" }}>
      {children}
    </svg>
  );
}

export default function DeleteConfirm({
  theme = "dark",
  accent = { h: 17, s: 0.77, v: 0.9 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [value, setValue] = useState("");
  const [gone, setGone] = useState(false);
  const armed = value.trim() === NAME;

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
        boxShadow: t.dark
          ? "inset 0 1px 0 rgba(255,255,255,0.05), 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "inset 0 1px 0 rgba(255,255,255,0.9), 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div style={{ position: "relative" }}>
        {gone ? (
          <div style={{ padding: "18px 4px 8px", textAlign: "center" }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, margin: "0 auto", background: t.accentSoft, display: "grid", placeItems: "center" }}>
              <Ico c={t.accent}><path d="M4 7h16" /><path d="M9 7V5h6v2" /><path d="M7 7l1 13h8l1-13" /></Ico>
            </div>
            <div style={{ marginTop: 10, fontSize: 15, fontWeight: 700 }}>Deleted {NAME}</div>
            <div style={{ marginTop: 4, fontSize: 12.5, color: t.ink2, lineHeight: 1.45 }}>14 deployments, 3 domains, and every environment variable are gone.</div>
            <button
              onClick={() => { setGone(false); setValue(""); }}
              style={{ marginTop: 14, border: `1px solid ${t.line}`, background: t.raised, color: t.ink, borderRadius: 10, padding: "8px 12px", font: "inherit", fontSize: 12.5, cursor: "pointer" }}
            >
              Restore demo
            </button>
          </div>
        ) : (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Ico c={t.accent} size={15}><path d="M4 7h16" /><path d="M9 7V5h6v2" /><path d="M7 7l1 13h8l1-13" /></Ico>
              <span style={{ fontSize: 14.5, fontWeight: 700, letterSpacing: "-0.02em" }}>Delete project?</span>
            </div>
            <p style={{ margin: "8px 0 0", fontSize: 13, lineHeight: 1.45, color: t.ink2 }}>
              This removes 14 deployments, 3 domains and all environment variables.
            </p>
            <div style={{ marginTop: 14, fontSize: 12.5, color: t.ink2 }}>
              Type <b style={{ fontFamily: MONO, color: t.ink, fontWeight: 700 }}>{NAME}</b> to confirm
            </div>
            <div style={{ position: "relative", marginTop: 8 }}>
              {value === "" && (
                <span style={{ position: "absolute", left: 12, top: 11, fontFamily: MONO, fontSize: 13, color: t.muted, pointerEvents: "none" }}>{NAME}</span>
              )}
              <input
                value={value}
                onChange={(e) => setValue(e.target.value)}
                aria-label={`Type ${NAME} to confirm`}
                autoComplete="off"
                spellCheck={false}
                style={{ width: "100%", boxSizing: "border-box", border: `1px solid ${armed ? t.accent : t.line}`, background: t.sunken, color: t.ink, borderRadius: 12, padding: "11px 12px", font: "inherit", fontFamily: MONO, fontSize: 13, outline: "none" }}
              />
            </div>
            <button
              disabled={!armed}
              onClick={() => setGone(true)}
              style={{
                marginTop: 10,
                width: "100%",
                height: 42,
                borderRadius: 12,
                border: `1px solid ${armed ? t.accent : t.line}`,
                background: armed ? t.accent : t.raised,
                color: armed ? "#fff" : t.muted,
                font: "inherit",
                fontSize: 13.5,
                fontWeight: 650,
                cursor: armed ? "pointer" : "default",
                boxShadow: armed ? t.accentGlow : "none",
              }}
            >
              Delete project
            </button>
            <div style={{ marginTop: 10, textAlign: "center", fontSize: 11.5, color: t.muted }}>
              Project and everything in it will be removed.
            </div>
          </>
        )}
      </div>
    </div>
  );
}
