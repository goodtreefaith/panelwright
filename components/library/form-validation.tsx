"use client";

// Form Validation — single file, no dependencies besides React 18+.
// Copy this file into your app as components/form-validation.tsx and render <FormValidation />.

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

export default function FormValidation({
  theme = "dark",
  accent = { h: 222, s: 0.69, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [user, setUser] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [show, setShow] = useState(false);
  const [tried, setTried] = useState(false);
  const [focus, setFocus] = useState<"user" | "email" | "pass" | null>(null);
  const [made, setMade] = useState(false);
  const wash = `hsl(${accent.h} ${accent.s * 100}% 60% / 0.2)`;

  const taken = user.trim().toLowerCase() === "maya";
  const userOk = user.trim().length >= 3 && !taken;
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const passOk = pass.length >= 8;
  const ready = [userOk, emailOk, passOk].filter(Boolean).length;

  const userErr = taken ? "maya is already taken" : tried && user.trim().length < 3 ? "Use at least 3 characters" : "";
  const emailErr = tried && !emailOk ? "Enter a valid email" : "";
  const passErr = tried && !passOk ? "Use at least 8 characters" : "";

  const border = (err: string, on: boolean, ok: boolean) => (err ? t.bad : on ? t.accent : ok ? t.ok : t.line);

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
        {made ? (
          <div style={{ textAlign: "center", padding: "28px 8px" }}>
            <div style={{ width: 42, height: 42, borderRadius: 21, margin: "0 auto", background: t.accentSoft, display: "grid", placeItems: "center" }}>
              <Ico c={t.accent} size={18}><path d="M20 6 9 17l-5-5" /></Ico>
            </div>
            <div style={{ marginTop: 12, fontSize: 16, fontWeight: 720 }}>Account created</div>
            <div style={{ marginTop: 4, fontSize: 12.5, color: t.ink2 }}>@{user.trim()} · {email.trim()}</div>
            <button onClick={() => { setMade(false); setUser(""); setEmail(""); setPass(""); setTried(false); }} style={{ marginTop: 14, border: 0, background: "transparent", color: t.accent, font: "inherit", fontSize: 12.5, fontWeight: 650, cursor: "pointer" }}>
              Create another
            </button>
          </div>
        ) : (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Ico c={t.accent} size={15}><circle cx="12" cy="8" r="3.2" /><path d="M5 19c1.2-3 3.6-4.5 7-4.5S17.8 16 19 19" /></Ico>
              <span style={{ fontSize: 13.5, fontWeight: 700 }}>Create your account</span>
              <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: ready === 3 ? t.ok : t.muted }}>{ready} OF 3 READY</span>
            </div>

            <label style={{ display: "block", marginTop: 14, fontSize: 12, color: t.ink2 }}>Username</label>
            <div style={{ position: "relative", marginTop: 5 }}>
              {user === "" && <span style={{ position: "absolute", left: 12, top: 11, color: t.muted, fontSize: 13, pointerEvents: "none" }}>@ yourname</span>}
              <input
                value={user}
                aria-label="Username"
                autoComplete="off"
                onChange={(e) => setUser(e.target.value.slice(0, 24))}
                onFocus={() => setFocus("user")}
                onBlur={() => setFocus(null)}
                style={{ width: "100%", boxSizing: "border-box", border: `1px solid ${border(userErr, focus === "user", userOk)}`, background: t.sunken, color: t.ink, borderRadius: 12, padding: "11px 12px", font: "inherit", fontSize: 13, outline: "none" }}
              />
            </div>
            {userErr && <div style={{ marginTop: 4, fontSize: 11, color: t.bad }}>{userErr}</div>}

            <label style={{ display: "block", marginTop: 12, fontSize: 12, color: t.ink2 }}>Email</label>
            <div style={{ position: "relative", marginTop: 5 }}>
              {email === "" && <span style={{ position: "absolute", left: 12, top: 11, color: t.muted, fontSize: 13, pointerEvents: "none" }}>you@company.com</span>}
              <input
                value={email}
                aria-label="Email"
                autoComplete="off"
                onChange={(e) => setEmail(e.target.value.slice(0, 80))}
                onFocus={() => setFocus("email")}
                onBlur={() => setFocus(null)}
                style={{ width: "100%", boxSizing: "border-box", border: `1px solid ${border(emailErr, focus === "email", emailOk)}`, background: t.sunken, color: t.ink, borderRadius: 12, padding: "11px 12px", font: "inherit", fontSize: 13, outline: "none" }}
              />
            </div>
            {emailErr && <div style={{ marginTop: 4, fontSize: 11, color: t.bad }}>{emailErr}</div>}

            <label style={{ display: "block", marginTop: 12, fontSize: 12, color: t.ink2 }}>Password</label>
            <div style={{ position: "relative", marginTop: 5 }}>
              {pass === "" && <span style={{ position: "absolute", left: 12, top: 11, color: t.muted, fontSize: 13, pointerEvents: "none" }}>At least 8 characters</span>}
              <input
                value={pass}
                aria-label="Password"
                type={show ? "text" : "password"}
                autoComplete="new-password"
                onChange={(e) => setPass(e.target.value.slice(0, 64))}
                onFocus={() => setFocus("pass")}
                onBlur={() => setFocus(null)}
                style={{ width: "100%", boxSizing: "border-box", border: `1px solid ${border(passErr, focus === "pass", passOk)}`, background: t.sunken, color: t.ink, borderRadius: 12, padding: "11px 36px 11px 12px", font: "inherit", fontSize: 13, outline: "none" }}
              />
              <button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow((v) => !v)} style={{ position: "absolute", right: 8, top: 8, border: 0, background: "transparent", color: t.muted, cursor: "pointer", padding: 4, display: "grid" }}>
                <Ico c="currentColor" size={15}>
                  {show ? <><path d="M3 3l18 18" /><path d="M10.6 10.7A3 3 0 0 0 14 14.2" /><path d="M9.9 5.2A10 10 0 0 1 12 5c6 0 10 7 10 7a18 18 0 0 1-4.2 4.6" /><path d="M6.2 6.3C3.5 8 2 12 2 12a18 18 0 0 0 7.1 5.6" /></> : <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>}
                </Ico>
              </button>
            </div>
            {passErr && <div style={{ marginTop: 4, fontSize: 11, color: t.bad }}>{passErr}</div>}

            <button
              onClick={() => { setTried(true); if (ready === 3) setMade(true); }}
              style={{ marginTop: 16, width: "100%", height: 42, border: 0, borderRadius: 999, background: t.accent, color: "#fff", font: "inherit", fontSize: 14, fontWeight: 680, cursor: "pointer", boxShadow: t.accentGlow, opacity: ready === 3 ? 1 : 0.92 }}
            >
              Create account
            </button>
            <div style={{ marginTop: 8, textAlign: "center", fontSize: 11, color: t.muted }}>
              Try <span style={{ fontFamily: MONO, color: t.ink2 }}>&quot;maya&quot;</span> to see a taken username.
            </div>
          </>
        )}
      </div>
    </div>
  );
}
