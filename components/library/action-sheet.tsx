"use client";

// Action Sheet — single file, no dependencies besides React 18+.
// Copy this file into your app as components/action-sheet.tsx and render <ActionSheet />.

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

function Ico({ c, size = 15, children }: { c: string; size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flex: "none" }}>
      {children}
    </svg>
  );
}

const ACTIONS = [
  { id: "share", label: "Share", note: "Link copied" },
  { id: "duplicate", label: "Duplicate", note: "Copy saved to Drafts" },
  { id: "archive", label: "Move to Archive", note: "Moved to Archive" },
  { id: "pin", label: "Pin to top", note: "Pinned to the top" },
  { id: "delete", label: "Delete", note: "Moved to trash" },
] as const;

export default function ActionSheet({
  theme = "dark",
  accent = { h: 15, s: 0.67, v: 0.84 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const cancel = `hsl(${(accent.h + 206) % 360} ${accent.s * 100}% ${t.dark ? 66 : 42}%)`;
  const [open, setOpen] = useState(true);
  const [picked, setPicked] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);

  const glyph = (id: (typeof ACTIONS)[number]["id"]) => {
    if (id === "share") return <><circle cx="6" cy="12" r="2" /><circle cx="16" cy="7" r="2" /><circle cx="16" cy="17" r="2" /><path d="m8 11 6-3M8 13l6 3" /></>;
    if (id === "duplicate") return <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M4 16V5a1 1 0 0 1 1-1h11" /></>;
    if (id === "archive") return <><path d="M3 7h18" /><path d="M5 7v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V7" /><path d="M9 12h6" /></>;
    if (id === "pin") return <path d="M9 4h6l-1 6 3 3v2H7v-2l3-3-1-6zM12 15v6" />;
    return <><path d="M4 7h16" /><path d="M9 7V5h6v2" /><path d="M7 7l1 13h8l1-13" /></>;
  };

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 14,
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
        {open ? (
          <>
            <div style={{ background: t.raised, borderRadius: 16, border: `1px solid ${t.line}`, overflow: "hidden" }}>
              <div style={{ display: "flex", justifyContent: "center", paddingTop: 8 }}>
                <div style={{ width: 36, height: 4, borderRadius: 99, background: t.lineStrong }} />
              </div>
              <div style={{ textAlign: "center", padding: "10px 12px 8px" }}>
                <div style={{ fontSize: 13, fontWeight: 680, letterSpacing: "-0.01em" }}>Q4 Strategy.key</div>
                <div style={{ marginTop: 3, fontSize: 11, color: t.muted }}>Edited 2h ago · 18 MB</div>
              </div>
              {ACTIONS.map((a) => {
                const danger = a.id === "delete";
                const on = picked === a.id;
                return (
                  <button
                    key={a.id}
                    onClick={() => setPicked(a.id)}
                    onMouseEnter={() => setHover(a.id)}
                    onMouseLeave={() => setHover(null)}
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "11px 14px",
                      border: 0,
                      borderTop: `1px solid ${t.line}`,
                      background: hover === a.id || on ? (t.dark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)") : "transparent",
                      color: danger ? t.accent : t.ink,
                      font: "inherit",
                      fontSize: 13.5,
                      fontWeight: 550,
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    <Ico c={danger ? t.accent : t.ink2}>{glyph(a.id)}</Ico>
                    <span>{a.label}</span>
                    {on && <span style={{ marginLeft: "auto", fontSize: 11, color: danger ? t.accent : t.muted }}>{a.note}</span>}
                  </button>
                );
              })}
            </div>
            <button
              onClick={() => { setOpen(false); setPicked(null); }}
              style={{
                marginTop: 8,
                width: "100%",
                height: 42,
                borderRadius: 12,
                border: `1px solid ${t.line}`,
                background: t.raised,
                color: cancel,
                font: "inherit",
                fontSize: 14,
                fontWeight: 650,
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
          </>
        ) : (
          <div style={{ textAlign: "center", padding: "18px 8px" }}>
            <div style={{ fontSize: 13, fontWeight: 650 }}>Sheet closed</div>
            <div style={{ marginTop: 4, fontSize: 12, color: t.muted }}>Q4 Strategy.key stays where it is.</div>
            <button
              onClick={() => setOpen(true)}
              style={{ marginTop: 12, border: 0, background: t.raised, color: cancel, borderRadius: 10, padding: "8px 14px", font: "inherit", fontSize: 12.5, fontWeight: 650, cursor: "pointer" }}
            >
              Open actions
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
