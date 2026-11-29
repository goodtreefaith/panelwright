"use client";

// Permission Prompt — single file, no dependencies besides React 18+.
// Copy this file into your app as components/permission-prompt.tsx and render <PermissionPrompt />.

import { useState } from "react";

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

type Choice = "ask" | "allow" | "later";

export default function PermissionPrompt({
  theme = "dark",
  accent = { h: 258, s: 0.61, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [choice, setChoice] = useState<Choice>("ask");
  const wash = `hsl(${accent.h} ${accent.s * 100}% ${t.dark ? 66 : 46}% / 0.1)`;
  const onInk = t.dark ? "#141414" : "#ffffff";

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
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {t.dark && <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(100% 50% at 50% 100%, ${wash}, transparent 62%)` }} />}
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
            <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Notifications</span>
        </div>

        <div style={{ position: "relative", height: 86, marginTop: 14 }}>
          <div style={{ position: "absolute", left: 18, right: 18, top: 16, height: 54, borderRadius: 14, background: t.sunken, border: `1px solid ${t.line}` }} />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              display: "flex",
              gap: 10,
              alignItems: "center",
              padding: "10px 12px",
              borderRadius: 14,
              background: t.raised,
              border: `1px solid ${t.lineStrong}`,
              boxShadow: "0 10px 24px -18px rgba(0,0,0,0.8)",
            }}
          >
            <span style={{ width: 28, height: 28, borderRadius: 8, background: t.accent, color: onInk, display: "grid", placeItems: "center", fontSize: 13, fontWeight: 700, flex: "none" }}>O</span>
            <span style={{ minWidth: 0 }}>
              <span style={{ display: "block", fontSize: 12, fontWeight: 650 }}>
                Oversight <span style={{ fontWeight: 450, color: t.muted }}>· now</span>
              </span>
              <span style={{ display: "block", marginTop: 2, fontSize: 11.5, color: t.ink2 }}>Maya replied: &quot;Ship it&quot;</span>
            </span>
          </div>
        </div>

        <div style={{ marginTop: 8 }}>
          <div style={{ fontSize: 16, fontWeight: 650, letterSpacing: "-0.02em" }}>
            {choice === "allow" ? "Notifications on" : choice === "later" ? "We'll stay quiet" : "Stay in the loop?"}
          </div>
          <p style={{ margin: "6px 0 0", fontSize: 12, lineHeight: 1.45, color: t.ink2 }}>
            {choice === "allow"
              ? "Mentions and deploy alerts will land here. Nothing else will."
              : choice === "later"
                ? "You can turn these on later in Settings. No notifications until then."
                : "Get notified when teammates mention you or a deploy needs attention. No marketing, ever."}
          </p>
        </div>

        <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
          {choice === "ask" && (
            <button type="button" onClick={() => setChoice("later")} style={ghost(t.line, t.ink, t.raised)}>
              Not now
            </button>
          )}
          <button
            type="button"
            onClick={() => setChoice(choice === "ask" ? "allow" : "ask")}
            style={{
              flex: 1,
              border: 0,
              borderRadius: 10,
              padding: "10px 12px",
              background: t.accent,
              color: onInk,
              font: "inherit",
              fontSize: 13,
              fontWeight: 650,
              cursor: "pointer",
              boxShadow: `0 8px 20px -12px hsl(${accent.h} ${accent.s * 100}% 50% / 0.8)`,
            }}
          >
            {choice === "allow" ? "Allowed" : choice === "later" ? "Allow" : "Allow"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ghost(line: string, ink: string, bg: string) {
  return {
    flex: 1,
    borderRadius: 10,
    border: `1px solid ${line}`,
    background: bg,
    color: ink,
    font: "inherit",
    fontSize: 13,
    fontWeight: 560,
    padding: "10px 12px",
    cursor: "pointer",
  } as const;
}
