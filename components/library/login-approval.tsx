"use client";

// Login Approval — single file, no dependencies besides React 18+.
// Copy this file into your app as components/login-approval.tsx and render <LoginApproval />.

import { useEffect, useState, type ReactNode } from "react";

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
const CHOICES = [17, 42, 86];
const RIGHT = 42;
const R = 15;
const CIRC = 2 * Math.PI * R;

type Phase = "ask" | "ok" | "deny" | "expired";

function Ico({ c, size = 13, children }: { c: string; size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flex: "none" }}>
      {children}
    </svg>
  );
}

export default function LoginApproval({
  theme = "dark",
  accent = { h: 225, s: 0.63, v: 0.97 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [secs, setSecs] = useState(44);
  const [phase, setPhase] = useState<Phase>("ask");
  const [bad, setBad] = useState<number | null>(null);
  const wash = `hsl(${accent.h} ${accent.s * 100}% 55% / 0.16)`;

  useEffect(() => {
    if (phase !== "ask" || secs <= 0) return;
    const id = window.setTimeout(() => setSecs((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [phase, secs]);

  useEffect(() => {
    if (secs <= 0 && phase === "ask") setPhase("expired");
  }, [secs, phase]);

  const reset = () => { setPhase("ask"); setSecs(44); setBad(null); };

  const pick = (n: number) => {
    if (phase !== "ask") return;
    if (n === RIGHT) setPhase("ok");
    else setBad(n);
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
      {t.dark && <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(80% 36% at 50% 112%, ${wash}, transparent 70%)` }} />}
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Ico c={t.accent}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></Ico>
          <span style={{ fontSize: 13.5, fontWeight: 680 }}>Sign-in request</span>
          <span style={{ marginLeft: "auto", width: 36, height: 36, position: "relative" }}>
            <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden>
              <circle cx="18" cy="18" r={R} fill={t.sunken} stroke={t.lineStrong} />
              <circle cx="18" cy="18" r={R} fill="none" stroke={phase === "expired" ? t.bad : t.accent} strokeWidth="2" strokeLinecap="round" strokeDasharray={`${CIRC} ${CIRC}`} strokeDashoffset={CIRC * (1 - secs / 44)} transform="rotate(-90 18 18)" />
            </svg>
            <span style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontFamily: MONO, fontSize: 11, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{secs}</span>
          </span>
        </div>

        {phase === "ok" || phase === "deny" || phase === "expired" ? (
          <div style={{ padding: "22px 4px 8px", textAlign: "center" }}>
            <div style={{ fontSize: 16, fontWeight: 720 }}>
              {phase === "ok" && "Signed in"}
              {phase === "deny" && "Request blocked"}
              {phase === "expired" && "Request expired"}
            </div>
            <div style={{ marginTop: 4, fontSize: 12.5, color: t.ink2, lineHeight: 1.45 }}>
              {phase === "ok" && "Chrome on macOS in Berlin is approved."}
              {phase === "deny" && "We'll email riley@acme.io that this wasn't them."}
              {phase === "expired" && "The number challenge closed. Ask Riley to try again."}
            </div>
            <button onClick={reset} style={{ marginTop: 12, border: 0, background: "transparent", color: t.accent, font: "inherit", fontSize: 12.5, fontWeight: 650, cursor: "pointer" }}>
              Run the demo again
            </button>
          </div>
        ) : (
          <>
            <div style={{ marginTop: 4, fontSize: 16, fontWeight: 720, letterSpacing: "-0.02em" }}>Are you trying to sign in?</div>
            <div style={{ marginTop: 3, fontSize: 12, color: t.muted }}>riley@acme.io · just now</div>
            <div style={{ marginTop: 12, display: "flex", gap: 10, padding: 8, borderRadius: 14, border: `1px solid ${t.line}`, background: t.sunken }}>
              <svg width="86" height="64" viewBox="0 0 86 64" aria-hidden style={{ flex: "none", borderRadius: 10 }}>
                <rect width="86" height="64" rx="10" fill={t.dark ? "#1c2430" : "#e7eef6"} />
                {Array.from({ length: 5 }, (_, i) => <line key={`h${i}`} x1="0" y1={10 + i * 11} x2="86" y2={10 + i * 11} stroke={t.accent} strokeOpacity="0.25" />)}
                {Array.from({ length: 6 }, (_, i) => <line key={`v${i}`} x1={8 + i * 14} y1="0" x2={8 + i * 14} y2="64" stroke={t.accent} strokeOpacity="0.25" />)}
                <circle cx="46" cy="32" r="8" fill="none" stroke={t.accent} strokeOpacity="0.7" />
                <circle cx="46" cy="32" r="3.2" fill={t.accent} />
              </svg>
              <div style={{ minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 4, fontSize: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}><Ico c={t.muted} size={12}><rect x="3" y="5" width="18" height="12" rx="2" /><path d="M8 21h8" /></Ico>Chrome on macOS</div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}><Ico c={t.muted} size={12}><path d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11z" /><circle cx="12" cy="10" r="2" /></Ico>Berlin, Germany</div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: MONO, fontSize: 11, color: t.ink2 }}><Ico c={t.muted} size={12}><circle cx="12" cy="12" r="8" /><path d="M2 12h20M12 4c2.5 2.8 2.5 13.2 0 16M12 4c-2.5 2.8-2.5 13.2 0 16" /></Ico>85.214.132.7</div>
              </div>
            </div>
            <div style={{ marginTop: 12, textAlign: "center", fontSize: 12.5, color: t.ink2 }}>
              Tap the number shown on your <b style={{ color: t.ink }}>other screen</b>
            </div>
            <div style={{ textAlign: "center", marginTop: 2, fontSize: 11, color: t.muted }}>Demo: it shows 42</div>
            {bad != null && <div style={{ marginTop: 6, textAlign: "center", fontSize: 11.5, color: t.bad }}>{bad} isn&apos;t the number on the other screen.</div>}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginTop: 10 }}>
              {CHOICES.map((n) => (
                <button
                  key={n}
                  onClick={() => pick(n)}
                  style={{
                    height: 56,
                    borderRadius: 14,
                    border: `1px solid ${bad === n ? t.bad : t.line}`,
                    background: t.raised,
                    color: bad === n ? t.bad : t.ink,
                    font: "inherit",
                    fontSize: 22,
                    fontWeight: 680,
                    letterSpacing: "-0.03em",
                    cursor: "pointer",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {n}
                </button>
              ))}
            </div>
            <button onClick={() => setPhase("deny")} style={{ marginTop: 12, width: "100%", border: 0, background: "transparent", color: t.bad, font: "inherit", fontSize: 12.5, fontWeight: 680, cursor: "pointer" }}>
              This wasn&apos;t me
            </button>
          </>
        )}
      </div>
    </div>
  );
}
