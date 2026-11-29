"use client";

// Cookie Consent — single file, no dependencies besides React 18+.
// Copy this file into your app as components/cookie-consent.tsx and render <CookieConsent />.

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

function Switch({ on, disabled, color, track }: { on: boolean; disabled?: boolean; color: string; track: string }) {
  return (
    <span
      style={{
        width: 34,
        height: 20,
        borderRadius: 99,
        padding: 2,
        boxSizing: "border-box",
        background: on ? color : track,
        display: "flex",
        justifyContent: on ? "flex-end" : "flex-start",
        opacity: disabled ? 0.7 : 1,
      }}
    >
      <span style={{ width: 16, height: 16, borderRadius: 99, background: "#fff" }} />
    </span>
  );
}

export default function CookieConsent({
  theme = "dark",
  accent = { h: 221, s: 0.69, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [open, setOpen] = useState(false);
  const [policy, setPolicy] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [saved, setSaved] = useState<null | "all" | "none" | "custom">(null);
  const wash = `hsl(${accent.h} ${accent.s * 100}% 62% / 0.2)`;

  const save = (mode: "all" | "none" | "custom") => {
    if (mode === "all") { setAnalytics(true); setMarketing(true); }
    if (mode === "none") { setAnalytics(false); setMarketing(false); }
    setSaved(mode);
    setOpen(false);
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
      {t.dark && <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(90% 45% at 50% 115%, ${wash}, transparent 70%)` }} />}
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 22, height: 22, borderRadius: 11, background: t.accentSoft, display: "grid", placeItems: "center" }}>
            <Ico c={t.accent} size={13}>
              <circle cx="12" cy="12" r="8" />
              <circle cx="9" cy="10" r="0.8" fill={t.accent} />
              <circle cx="14" cy="9" r="0.8" fill={t.accent} />
              <circle cx="13" cy="14" r="0.8" fill={t.accent} />
            </Ico>
          </span>
          <span style={{ fontSize: 14, fontWeight: 700, letterSpacing: "-0.02em" }}>We value your privacy</span>
        </div>

        {saved ? (
          <div style={{ marginTop: 12 }}>
            <div style={{ fontSize: 13, fontWeight: 650 }}>{saved === "none" ? "Only essential cookies" : saved === "all" ? "All cookies accepted" : "Custom choices saved"}</div>
            <div style={{ marginTop: 4, fontSize: 12, color: t.ink2, lineHeight: 1.45 }}>
              Analytics {analytics ? "on" : "off"} · Marketing {marketing ? "on" : "off"}
            </div>
            <button onClick={() => setSaved(null)} style={{ marginTop: 10, border: 0, background: "transparent", color: t.accent, font: "inherit", fontSize: 12.5, fontWeight: 650, cursor: "pointer", padding: 0 }}>
              Change choice
            </button>
          </div>
        ) : (
          <>
            <p style={{ margin: "10px 0 0", fontSize: 12.5, lineHeight: 1.5, color: t.ink2 }}>
              We use cookies to run the site and, with your OK, to understand how it is used.{" "}
              <button onClick={() => setPolicy((v) => !v)} style={{ border: 0, background: "transparent", color: t.accent, font: "inherit", fontSize: 12.5, fontWeight: 650, cursor: "pointer", padding: 0 }}>
                Privacy policy
              </button>
            </p>
            {policy && (
              <p style={{ margin: "8px 0 0", fontSize: 11.5, lineHeight: 1.45, color: t.muted }}>
                Essential cookies keep you signed in. Analytics and marketing stay off unless you allow them. We never sell personal data.
              </p>
            )}

            <button
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              style={{ marginTop: 12, display: "inline-flex", alignItems: "center", gap: 6, border: `1px solid ${t.line}`, background: t.raised, color: t.ink, borderRadius: 999, padding: "5px 10px", font: "inherit", fontSize: 12, cursor: "pointer" }}
            >
              <Ico c={t.ink2} size={12}><path d="M4 8h16M4 12h10M4 16h13" /><circle cx="16" cy="12" r="2" /><circle cx="18" cy="16" r="2" /></Ico>
              Customise
            </button>

            {open && (
              <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 6 }}>
                {[
                  { k: "Essential", on: true, locked: true, set: () => undefined },
                  { k: "Analytics", on: analytics, locked: false, set: () => setAnalytics((v) => !v) },
                  { k: "Marketing", on: marketing, locked: false, set: () => setMarketing((v) => !v) },
                ].map((row) => (
                  <button
                    key={row.k}
                    onClick={row.set}
                    disabled={row.locked}
                    style={{ display: "flex", alignItems: "center", border: `1px solid ${t.line}`, background: t.sunken, borderRadius: 10, padding: "8px 10px", font: "inherit", color: t.ink, cursor: row.locked ? "default" : "pointer" }}
                  >
                    <span style={{ fontSize: 12.5 }}>{row.k}</span>
                    {row.locked && <span style={{ marginLeft: 8, fontSize: 10, color: t.muted }}>Always on</span>}
                    <span style={{ marginLeft: "auto" }}>
                      <Switch on={row.on} disabled={row.locked} color={t.accent} track={t.raised} />
                    </span>
                  </button>
                ))}
              </div>
            )}

            <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
              <button onClick={() => save("none")} style={{ flex: 1, height: 40, borderRadius: 12, border: `1px solid ${t.line}`, background: t.raised, color: t.ink, font: "inherit", fontSize: 13, fontWeight: 650, cursor: "pointer" }}>
                Reject all
              </button>
              <button onClick={() => save(open ? "custom" : "all")} style={{ flex: 1, height: 40, borderRadius: 12, border: 0, background: t.accent, color: "#fff", font: "inherit", fontSize: 13, fontWeight: 650, cursor: "pointer", boxShadow: t.accentGlow }}>
                {open ? "Save" : "Accept all"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
