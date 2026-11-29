"use client";

// Verify Email — single file, no dependencies besides React 18+.
// Copy this file into your app as components/verify-email.tsx and render <VerifyEmail />.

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

export default function VerifyEmail({
  theme = "dark",
  accent = { h: 192, s: 0.77, v: 0.93 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [email, setEmail] = useState("maya@studio.co");
  const [draft, setDraft] = useState(email);
  const [editing, setEditing] = useState(false);
  const [left, setLeft] = useState(29);
  const [verified, setVerified] = useState(false);
  const [opened, setOpened] = useState<string | null>(null);
  const onInk = t.dark ? "#141414" : "#ffffff";
  const ring = 2 * Math.PI * 5;

  useEffect(() => {
    if (verified || left <= 0) return;
    const id = window.setInterval(() => setLeft((n) => (n > 0 ? n - 1 : 0)), 1000);
    return () => window.clearInterval(id);
  }, [verified, left]);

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
        textAlign: "center",
      }}
    >
      <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 56, pointerEvents: "none", background: `linear-gradient(180deg, transparent, hsl(${accent.h} ${accent.s * 100}% 50% / 0.12))` }} />
      <div style={{ position: "relative" }}>
        <div style={{ display: "grid", placeItems: "center", marginTop: 6 }}>
          <svg width="92" height="78" viewBox="0 0 92 78" aria-hidden>
            <circle cx="46" cy="40" r="28" fill="none" stroke={t.lineStrong} strokeDasharray="2 3" />
            <rect x="24" y="30" width="44" height="30" rx="4" fill={t.accent} />
            <path d="M24 34l22 14 22-14" fill="none" stroke={t.dark ? "#10343c" : "#fff"} strokeWidth="2" />
            <rect x="32" y="16" width="28" height="20" rx="3" fill={t.dark ? "#f4f4f2" : "#fff"} stroke={t.line} />
            <path d="M37 23h18M37 28h12" stroke={t.muted} strokeWidth="1.4" />
          </svg>
        </div>

        <div style={{ marginTop: 4, fontSize: 16, fontWeight: 700, letterSpacing: "-0.02em" }}>{verified ? "You're verified" : "Check your inbox"}</div>
        <p style={{ margin: "6px 0 0", fontSize: 12, lineHeight: 1.45, color: t.ink2 }}>
          {verified ? (
            <>{email} can sign in.</>
          ) : (
            <>We sent a verification link to <b style={{ color: t.ink, fontWeight: 650 }}>{email}</b>.</>
          )}
        </p>

        {!verified && !editing && (
          <button type="button" onClick={() => { setDraft(email); setEditing(true); }} style={{ marginTop: 8, border: 0, background: "transparent", color: t.accent, font: "inherit", fontSize: 12, fontWeight: 640, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 5 }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M4 20h4l10-10-4-4L4 16v4z" /><path d="m13 7 4 4" /></svg>
            Wrong address?
          </button>
        )}
        {editing && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (draft.includes("@")) {
                setEmail(draft);
                setEditing(false);
                setLeft(29);
              }
            }}
            style={{ display: "flex", gap: 6, marginTop: 10 }}
          >
            <input value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="Email address" style={{ flex: 1, minWidth: 0, background: t.sunken, border: `1px solid ${t.line}`, borderRadius: 8, color: t.ink, font: "inherit", fontSize: 12, padding: "8px 10px", outline: "none" }} />
            <button type="submit" style={{ border: 0, borderRadius: 8, background: t.accent, color: onInk, font: "inherit", fontSize: 12, fontWeight: 700, padding: "8px 10px", cursor: "pointer" }}>Save</button>
          </form>
        )}

        {!verified && (
          <>
            <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
              {["Gmail", "Outlook"].map((name) => (
                <button key={name} type="button" onClick={() => setOpened(name)} style={{ flex: 1, borderRadius: 10, border: `1px solid ${t.line}`, background: t.raised, color: t.ink, font: "inherit", fontSize: 12.5, fontWeight: 620, padding: "9px 8px", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                  Open {name}
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M7 17 17 7M9 7h8v8" /></svg>
                </button>
              ))}
            </div>
            {opened && <div style={{ marginTop: 6, fontSize: 11, color: t.muted }}>Opening {opened}…</div>}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 12, fontSize: 11, color: t.ink2 }}>
              <span>Didn&apos;t get it? Check spam first.</span>
              <button
                type="button"
                onClick={() => { if (left <= 0) setLeft(29); }}
                style={{ display: "flex", alignItems: "center", gap: 6, borderRadius: 99, border: `1px solid ${t.line}`, background: "transparent", color: t.ink, font: "inherit", fontSize: 11, padding: "4px 8px", cursor: left <= 0 ? "pointer" : "default" }}
              >
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
                  <circle cx="7" cy="7" r="5" fill="none" stroke={t.lineStrong} strokeWidth="1.4" />
                  <circle cx="7" cy="7" r="5" fill="none" stroke={t.accent} strokeWidth="1.4" strokeDasharray={`${(left / 29) * ring} ${ring}`} strokeLinecap="round" transform="rotate(-90 7 7)" />
                </svg>
                {left > 0 ? `Resend in ${left}s` : "Resend email"}
              </button>
            </div>
            <button type="button" onClick={() => setVerified(true)} style={{ marginTop: 12, border: 0, background: "transparent", color: t.accent, font: "inherit", fontSize: 12, textDecoration: "underline", cursor: "pointer" }}>
              Simulate opening the link
            </button>
          </>
        )}
        {verified && (
          <button type="button" onClick={() => { setVerified(false); setLeft(29); }} style={{ marginTop: 14, border: 0, borderRadius: 10, background: t.accent, color: onInk, font: "inherit", fontSize: 13, fontWeight: 700, padding: "10px 14px", cursor: "pointer" }}>
            Continue
          </button>
        )}
      </div>
    </div>
  );
}
