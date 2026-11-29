"use client";

// Reply Toast — single file, no dependencies besides React 18+.
// Copy this file into your app as components/reply-toast.tsx and render <ReplyToast />.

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

export default function ReplyToast({
  theme = "dark",
  accent = { h: 342, s: 0.73, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [live, setLive] = useState(true);
  const [open, setOpen] = useState(true);
  const [left, setLeft] = useState(72);
  const onInk = t.dark ? "#141414" : "#ffffff";

  useEffect(() => {
    if (!live || !open || left <= 0) return;
    const id = window.setInterval(() => setLeft((n) => (n <= 0 ? 0 : n - 1)), 80);
    return () => window.clearInterval(id);
  }, [live, open, left]);

  useEffect(() => {
    if (left <= 0 && open) setOpen(false);
  }, [left, open]);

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
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
      }}
    >
      <div style={{ display: "grid", gap: 8 }}>
        <div style={{ position: "relative", overflow: "hidden", display: "flex", alignItems: "center", gap: 8, borderRadius: 999, border: `1px solid ${t.line}`, background: t.dark ? "#1c1c1c" : t.sunken, padding: "8px 10px 10px" }}>
          <div aria-hidden style={{ position: "absolute", left: 12, right: 12, bottom: 0, height: 8, background: `radial-gradient(50% 100% at 50% 100%, hsl(${accent.h} ${accent.s * 100}% 60% / 0.55), transparent 70%)`, pointerEvents: "none" }} />
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M5 6h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H9l-4 3v-3H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 640 }}>Messages</span>
          <span style={{ borderRadius: 99, background: t.accent, color: onInk, fontSize: 10, fontWeight: 700, padding: "2px 6px" }}>{open ? "1 new" : "0 new"}</span>
          <span style={{ marginLeft: "auto", fontSize: 11, color: t.ink2 }}>Live</span>
          <button type="button" aria-pressed={live} aria-label="Live" onClick={() => setLive((v) => !v)} style={{ width: 32, height: 18, borderRadius: 99, border: 0, padding: 2, background: live ? t.accent : t.raised, cursor: "pointer" }}>
            <span style={{ display: "block", width: 14, height: 14, borderRadius: 99, background: "#fff", transform: live ? "translateX(14px)" : "none" }} />
          </button>
        </div>

        {open && live && (
          <div style={{ position: "relative", overflow: "hidden", borderRadius: 16, border: `1px solid ${t.line}`, background: t.dark ? "#1c1c1c" : t.sunken, padding: "10px 10px 12px" }}>
            <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
              <span style={{ width: 28, height: 28, borderRadius: 99, background: t.accent, color: onInk, display: "grid", placeItems: "center", fontSize: 12, fontWeight: 750, flex: "none" }}>M</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12.5, fontWeight: 670 }}>
                  Maya Chen <span style={{ fontWeight: 450, color: t.muted, fontSize: 11 }}>Slack · now</span>
                </div>
                <div style={{ marginTop: 2, fontSize: 11.5, color: t.ink2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  Can you review the onboarding flow befor…
                </div>
              </div>
              <button type="button" aria-label="Dismiss" onClick={() => setOpen(false)} style={{ border: 0, background: "transparent", color: t.muted, cursor: "pointer", padding: 2 }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
              </button>
            </div>
            <div style={{ marginTop: 8, height: 3, borderRadius: 99, background: t.sunken }}>
              <div style={{ width: `${left}%`, height: "100%", borderRadius: 99, background: t.accent, boxShadow: `0 0 10px hsl(${accent.h} ${accent.s * 100}% 62% / 0.6)` }} />
            </div>
          </div>
        )}
        {!open && (
          <button type="button" onClick={() => { setOpen(true); setLeft(72); }} style={{ border: `1px dashed ${t.lineStrong}`, background: "transparent", color: t.muted, borderRadius: 12, padding: "12px", font: "inherit", fontSize: 11.5, cursor: "pointer" }}>
            Message dismissed. Show it again.
          </button>
        )}
        {open && !live && <div style={{ fontSize: 11.5, color: t.muted, padding: "4px 6px" }}>Live is off. Messages are held.</div>}
      </div>
    </div>
  );
}
