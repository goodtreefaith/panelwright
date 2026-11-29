"use client";

// Error Retry — single file, no dependencies besides React 18+.
// Copy this file into your app as components/error-retry.tsx and render <ErrorRetry />.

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

function Ico({ c, size = 14, children }: { c: string; size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flex: "none" }}>
      {children}
    </svg>
  );
}

export default function ErrorRetry({
  theme = "dark",
  accent = { h: 19, s: 0.87, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [busy, setBusy] = useState(false);
  const [details, setDetails] = useState(false);
  const [ok, setOk] = useState(false);
  const wash = `hsl(${accent.h} ${accent.s * 100}% 55% / 0.22)`;

  const retry = () => {
    if (busy) return;
    setBusy(true);
    window.setTimeout(() => {
      setBusy(false);
      setOk(true);
    }, 900);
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
      <style>{`@keyframes er-spin { to { transform: rotate(360deg); } }`}</style>
      {t.dark && <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(80% 40% at 50% 115%, ${wash}, transparent 70%)` }} />}
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 18, height: 18, borderRadius: 9, background: ok ? t.ok : t.accent, color: "#1a100c", display: "grid", placeItems: "center", fontSize: 11, fontWeight: 800 }}>
            {ok ? <Ico c="#102018" size={11}><path d="M5 12.5 10 17l9-10" /></Ico> : "!"}
          </span>
          <span style={{ fontSize: 13.5, fontWeight: 700 }}>Invoices</span>
          <span style={{ marginLeft: "auto", fontSize: 11, fontWeight: 650, color: ok ? t.ok : t.accent, border: `1px solid ${ok ? t.ok : t.accent}`, borderRadius: 999, padding: "2px 8px" }}>
            {ok ? "Loaded" : "Unavailable"}
          </span>
        </div>

        {ok ? (
          <div style={{ marginTop: 14 }}>
            {[
              ["INV-1042", "Northwind", "$1,280"],
              ["INV-1048", "Acme", "$640"],
              ["INV-1051", "Lumen", "$2,410"],
            ].map((row) => (
              <div key={row[0]} style={{ display: "flex", gap: 8, padding: "8px 0", borderTop: `1px solid ${t.line}`, fontSize: 12.5 }}>
                <span style={{ fontFamily: MONO, color: t.muted }}>{row[0]}</span>
                <span>{row[1]}</span>
                <span style={{ marginLeft: "auto", fontVariantNumeric: "tabular-nums" }}>{row[2]}</span>
              </div>
            ))}
            <button onClick={() => { setOk(false); setDetails(false); }} style={{ marginTop: 8, border: 0, background: "transparent", color: t.muted, font: "inherit", fontSize: 11.5, cursor: "pointer", padding: 0 }}>
              Show the error again
            </button>
          </div>
        ) : (
          <>
            <div style={{ marginTop: 14, fontSize: 18, fontWeight: 720, letterSpacing: "-0.03em" }}>Couldn&apos;t load invoices</div>
            <p style={{ margin: "6px 0 0", fontSize: 13, lineHeight: 1.45, color: t.ink2 }}>
              The billing service didn&apos;t respond. Your data is safe.
            </p>
            <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
              <button
                onClick={retry}
                style={{ flex: 1, height: 42, border: 0, borderRadius: 999, background: t.accent, color: "#fff", font: "inherit", fontSize: 14, fontWeight: 680, cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: t.accentGlow }}
              >
                {busy ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden style={{ animation: "er-spin .7s linear infinite" }}>
                    <circle cx="12" cy="12" r="8" stroke="#fff" strokeWidth="2.5" fill="none" opacity="0.3" />
                    <path d="M12 4a8 8 0 0 1 8 8" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                  </svg>
                ) : (
                  <Ico c="#fff" size={14}><path d="M21 12a9 9 0 1 1-2.6-6.3" /><path d="M21 4v5h-5" /></Ico>
                )}
                Try again
              </button>
              <button
                onClick={() => setDetails((v) => !v)}
                aria-expanded={details}
                style={{ height: 42, padding: "0 14px", borderRadius: 12, border: `1px solid ${t.line}`, background: t.raised, color: t.ink, font: "inherit", fontSize: 13, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4 }}
              >
                Details
                <Ico c={t.muted} size={12}><path d={details ? "m6 14 6-6 6 6" : "m6 10 6 6 6-6"} /></Ico>
              </button>
            </div>
            {details && (
              <div style={{ marginTop: 10, padding: "8px 10px", borderRadius: 10, background: t.sunken, border: `1px solid ${t.line}`, fontFamily: MONO, fontSize: 10.5, color: t.ink2, lineHeight: 1.6 }}>
                <div>GET /v1/invoices · 504</div>
                <div>upstream billing-api · eu-west</div>
                <div>timeout 8s · trace 7f3a</div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
