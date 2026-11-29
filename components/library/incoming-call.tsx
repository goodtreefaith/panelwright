"use client";

// Incoming Call — single file, no dependencies besides React 18+.
// Copy this file into your app as components/incoming-call.tsx and render <IncomingCall />.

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

function Ico({ c, size = 14, children }: { c: string; size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flex: "none" }}>
      {children}
    </svg>
  );
}

type Phase = "ring" | "talk" | "declined" | "note";

export default function IncomingCall({
  theme = "dark",
  accent = { h: 345, s: 0.64, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [phase, setPhase] = useState<Phase>("ring");
  const [draft, setDraft] = useState("");
  const [sent, setSent] = useState("");
  const wash = `hsl(${accent.h} ${accent.s * 100}% 55% / 0.28)`;

  const reset = () => { setPhase("ring"); setDraft(""); setSent(""); };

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
      <style>{`@keyframes ic-pulse { 0% { transform: scale(0.86); opacity: .55; } 100% { transform: scale(1.18); opacity: 0; } }`}</style>
      {t.dark && <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(70% 45% at 50% 108%, ${wash}, transparent 70%)` }} />}
      <div style={{ position: "relative", textAlign: "center" }}>
        <div style={{ position: "relative", width: 92, height: 92, margin: "8px auto 0" }}>
          {phase === "ring" && (
            <span aria-hidden style={{ position: "absolute", inset: 6, borderRadius: 99, border: `1px solid ${t.accent}`, animation: "ic-pulse 1.6s ease-out infinite" }} />
          )}
          <svg width="92" height="92" viewBox="0 0 92 92" aria-hidden style={{ position: "absolute", inset: 0 }}>
            {Array.from({ length: 28 }, (_, i) => {
              const a = (i / 28) * Math.PI * 2;
              return <circle key={i} cx={46 + Math.cos(a) * 40} cy={46 + Math.sin(a) * 40} r="1.15" fill={t.accent} opacity={0.45 + (i % 3) * 0.15} />;
            })}
          </svg>
          <div style={{ position: "absolute", inset: 18, borderRadius: 99, background: `linear-gradient(180deg, ${t.accent}, hsl(${accent.h} ${accent.s * 100}% 42%))`, color: "#fff", display: "grid", placeItems: "center", fontSize: 26, fontWeight: 680, boxShadow: t.accentGlow }}>
            M
          </div>
        </div>
        <div style={{ marginTop: 8, fontSize: 16, fontWeight: 720, letterSpacing: "-0.02em" }}>Maya Chen</div>
        <div style={{ marginTop: 2, fontSize: 12.5, color: t.ink2 }}>
          {phase === "ring" && "Incoming video call"}
          {phase === "talk" && "Connected"}
          {phase === "declined" && "Call declined"}
          {phase === "note" && (sent ? "Message sent" : "Reply with a message")}
        </div>

        {phase === "note" ? (
          <div style={{ marginTop: 14, textAlign: "left" }}>
            {sent ? (
              <div style={{ fontSize: 13, color: t.ink2, textAlign: "center" }}>&ldquo;{sent}&rdquo;</div>
            ) : (
              <>
                <div style={{ position: "relative" }}>
                  {draft === "" && <span style={{ position: "absolute", left: 12, top: 11, color: t.muted, fontSize: 13, pointerEvents: "none" }}>I&apos;ll call you back</span>}
                  <input value={draft} onChange={(e) => setDraft(e.target.value.slice(0, 120))} aria-label="Reply" style={{ width: "100%", boxSizing: "border-box", border: `1px solid ${t.line}`, background: t.sunken, color: t.ink, borderRadius: 12, padding: "10px 12px", font: "inherit", fontSize: 13, outline: "none" }} />
                </div>
                <button disabled={draft.trim() === ""} onClick={() => setSent(draft.trim())} style={{ marginTop: 8, width: "100%", height: 38, border: 0, borderRadius: 12, background: t.accent, color: "#fff", font: "inherit", fontWeight: 650, cursor: "pointer", opacity: draft.trim() ? 1 : 0.45 }}>
                  Send
                </button>
              </>
            )}
            <button onClick={reset} style={{ marginTop: 8, width: "100%", border: 0, background: "transparent", color: t.muted, font: "inherit", fontSize: 12, cursor: "pointer" }}>Back to call</button>
          </div>
        ) : phase === "ring" ? (
          <>
            <div style={{ marginTop: 16, display: "flex", alignItems: "center", height: 52, borderRadius: 999, border: `1px solid ${t.line}`, background: `linear-gradient(90deg, ${t.bad}24, transparent 42%, transparent 58%, ${t.ok}24)`, padding: "0 8px" }}>
              <button onClick={() => setPhase("declined")} style={{ flex: 1, border: 0, background: "transparent", color: t.bad, font: "inherit", fontSize: 13, fontWeight: 650, cursor: "pointer" }}>
                ‹ Decline
              </button>
              <button aria-label="Answer" onClick={() => setPhase("talk")} style={{ width: 48, height: 48, borderRadius: 99, border: 0, background: "#f5f5f4", color: "#141414", cursor: "pointer", display: "grid", placeItems: "center", boxShadow: "0 8px 16px rgba(0,0,0,0.35)" }}>
                <Ico c="#141414" size={18}><path d="M8 3.5h3l1.4 3.6-2 1.4a12 12 0 0 0 5.1 5.1l1.4-2L20.5 13v3a2 2 0 0 1-2.2 2A15 15 0 0 1 5 5.7 2 2 0 0 1 7 3.5z" /></Ico>
              </button>
              <button onClick={() => setPhase("talk")} style={{ flex: 1, border: 0, background: "transparent", color: t.ok, font: "inherit", fontSize: 13, fontWeight: 650, cursor: "pointer" }}>
                Answer ›
              </button>
            </div>
            <button onClick={() => setPhase("note")} style={{ marginTop: 12, border: 0, background: "transparent", color: t.ink2, font: "inherit", fontSize: 12.5, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 6, height: 6, borderRadius: 99, background: t.accent }} />
              Reply with a message
            </button>
          </>
        ) : (
          <button onClick={reset} style={{ marginTop: 16, height: 40, padding: "0 16px", borderRadius: 999, border: `1px solid ${t.line}`, background: t.raised, color: t.ink, font: "inherit", fontSize: 13, fontWeight: 650, cursor: "pointer" }}>
            {phase === "talk" ? "Hang up" : "Call back"}
          </button>
        )}
      </div>
    </div>
  );
}
