"use client";

// Crash Report — single file, no dependencies besides React 18+.
// Copy this file into your app as components/crash-report.tsx and render <CrashReport />.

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
const CODE = "ERR-7F3A-21C9";

function Ico({ c, size = 14, children }: { c: string; size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flex: "none" }}>
      {children}
    </svg>
  );
}

export default function CrashReport({
  theme = "dark",
  accent = { h: 17, s: 0.85, v: 0.99 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [note, setNote] = useState("");
  const [diag, setDiag] = useState(true);
  const [view, setView] = useState(false);
  const [copied, setCopied] = useState(false);
  const [phase, setPhase] = useState<"idle" | "reload" | "sent">("idle");
  const wash = `hsl(${accent.h} ${accent.s * 100}% 55% / 0.2)`;

  const copyCode = () => {
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
    void navigator.clipboard?.writeText(CODE).catch(() => undefined);
  };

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
      {t.dark && <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(80% 32% at 50% 108%, ${wash}, transparent 70%)` }} />}
      <div style={{ position: "relative" }}>
        {phase === "sent" ? (
          <div style={{ textAlign: "center", padding: "28px 8px 12px" }}>
            <div style={{ width: 42, height: 42, borderRadius: 21, margin: "0 auto", background: t.accentSoft, display: "grid", placeItems: "center", boxShadow: t.accentGlow }}>
              <Ico c={t.accent} size={18}><path d="M20 6 9 17l-5-5" /></Ico>
            </div>
            <div style={{ marginTop: 12, fontSize: 16, fontWeight: 700 }}>Report sent</div>
            <div style={{ marginTop: 4, fontSize: 12.5, color: t.ink2, lineHeight: 1.45 }}>We have {CODE}{diag ? " plus diagnostics" : ""}. You can keep working.</div>
            <button onClick={() => setPhase("idle")} style={{ marginTop: 14, border: `1px solid ${t.line}`, background: t.raised, color: t.ink, borderRadius: 10, padding: "8px 14px", font: "inherit", fontSize: 12.5, cursor: "pointer" }}>
              Back
            </button>
          </div>
        ) : (
          <>
            <div style={{ display: "flex", justifyContent: "center", paddingTop: 6 }}>
              <svg width="168" height="40" viewBox="0 0 168 40" fill="none" aria-hidden>
                <path d="M6 20h34" stroke={t.ink2} strokeWidth="1.6" strokeLinecap="round" />
                <rect x="40" y="11" width="18" height="18" rx="3" stroke={t.ink2} strokeWidth="1.6" />
                <path d="M58 16h8M58 24h8" stroke={t.ink2} strokeWidth="1.6" strokeLinecap="round" />
                <path d="M162 20h-34" stroke={t.ink2} strokeWidth="1.6" strokeLinecap="round" />
                <rect x="110" y="11" width="18" height="18" rx="3" stroke={t.ink2} strokeWidth="1.6" />
                <path d="M110 16h-8M110 24h-8" stroke={t.ink2} strokeWidth="1.6" strokeLinecap="round" />
                <path d="M78 12l5 7-5 2 5 8" stroke={t.accent} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div aria-hidden style={{ height: 8, margin: "4px 36px 0", backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 6px)`, opacity: 0.7 }} />

            <div style={{ marginTop: 12, textAlign: "center", fontSize: 16, fontWeight: 720, letterSpacing: "-0.02em" }}>This page hit a snag</div>
            <p style={{ margin: "6px 12px 0", textAlign: "center", fontSize: 12.5, lineHeight: 1.45, color: t.ink2 }}>
              Your data is safe. Reload to try again, or send a report so we can fix it.
            </p>

            <div style={{ display: "flex", justifyContent: "center", marginTop: 12 }}>
              <button onClick={copyCode} style={{ display: "inline-flex", alignItems: "center", gap: 6, border: `1px solid ${t.line}`, background: t.raised, color: t.ink2, borderRadius: 999, padding: "4px 10px", font: "inherit", fontFamily: MONO, fontSize: 11, cursor: "pointer" }}>
                {CODE}
                <Ico c={copied ? t.accent : t.muted} size={11}><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M4 16V5a1 1 0 0 1 1-1h11" /></Ico>
              </button>
            </div>

            <div style={{ marginTop: 14, fontSize: 12.5, fontWeight: 600 }}>What were you doing? <span style={{ color: t.muted, fontWeight: 450 }}>(optional)</span></div>
            <div style={{ position: "relative", marginTop: 6 }}>
              {note === "" && (
                <span style={{ position: "absolute", left: 12, top: 10, fontSize: 12.5, color: t.muted, pointerEvents: "none" }}>
                  I clicked Export on the billing page...
                </span>
              )}
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value.slice(0, 280))}
                aria-label="What were you doing?"
                rows={2}
                style={{ width: "100%", boxSizing: "border-box", resize: "none", border: `1px solid ${t.line}`, background: t.sunken, color: t.ink, borderRadius: 12, padding: "10px 12px", font: "inherit", fontSize: 12.5, outline: "none", lineHeight: 1.4 }}
              />
            </div>

            <div style={{ display: "flex", alignItems: "center", marginTop: 8 }}>
              <button
                role="switch"
                aria-checked={diag}
                onClick={() => setDiag((v) => !v)}
                style={{ display: "inline-flex", alignItems: "center", gap: 8, border: 0, background: "transparent", color: t.ink, font: "inherit", fontSize: 12.5, cursor: "pointer", padding: 0 }}
              >
                <span style={{ width: 34, height: 20, borderRadius: 99, background: diag ? t.accent : t.sunken, boxShadow: `inset 0 0 0 1px ${diag ? t.accent : t.lineStrong}`, padding: 2, display: "flex", justifyContent: diag ? "flex-end" : "flex-start", boxSizing: "border-box" }}>
                  <span style={{ width: 16, height: 16, borderRadius: 99, background: "#fff" }} />
                </span>
                Include diagnostics
              </button>
              <button onClick={() => setView((v) => !v)} style={{ marginLeft: "auto", border: 0, background: "transparent", color: t.ink2, font: "inherit", fontSize: 12.5, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4 }}>
                View
                <Ico c="currentColor" size={12}><path d={view ? "m6 14 6-6 6 6" : "m6 10 6 6 6-6"} /></Ico>
              </button>
            </div>
            {view && (
              <div style={{ marginTop: 8, padding: "8px 10px", borderRadius: 10, background: t.sunken, border: `1px solid ${t.line}`, fontFamily: MONO, fontSize: 10.5, color: t.ink2, lineHeight: 1.6 }}>
                <div>build 2.8.1 · route /billing/export</div>
                <div>chrome 131 · macOS · 14:02:11</div>
                <div style={{ color: diag ? t.accent : t.muted }}>{diag ? "diagnostics attached" : "diagnostics off"}</div>
              </div>
            )}

            <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
              <button
                onClick={() => { setPhase("reload"); window.setTimeout(() => setPhase("idle"), 700); }}
                style={{ flex: "0 0 108px", height: 42, borderRadius: 12, border: `1px solid ${t.line}`, background: t.raised, color: t.ink, font: "inherit", fontSize: 13, fontWeight: 650, cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6 }}
              >
                <Ico c={t.ink2} size={14}><path d="M21 12a9 9 0 1 1-2.6-6.3" /><path d="M21 4v5h-5" /></Ico>
                {phase === "reload" ? "..." : "Reload"}
              </button>
              <button
                onClick={() => setPhase("sent")}
                style={{ flex: 1, height: 42, borderRadius: 12, border: 0, background: t.accent, color: "#fff", font: "inherit", fontSize: 13.5, fontWeight: 680, cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: t.accentGlow }}
              >
                <Ico c="#fff" size={14}><path d="M22 2 11 13" /><path d="M22 2 15 22l-4-9-9-4 20-7z" /></Ico>
                Send report
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
