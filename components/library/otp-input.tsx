"use client";

// OTP Input — single file, no dependencies besides React 18+.
// Copy this file into your app as components/otp-input.tsx and render <OtpInput />.

import { useEffect, useRef, useState } from "react";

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
const CODE = "428193";
const LEN = 6;
const COOLDOWN = 30;

export default function OtpInput({
  theme = "dark",
  accent = { h: 224, s: 0.63, v: 0.97 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [digits, setDigits] = useState<string[]>(() => Array(LEN).fill(""));
  const [focus, setFocus] = useState<number | null>(null);
  const [secs, setSecs] = useState(29);
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    const id = window.setInterval(() => setSecs((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => window.clearInterval(id);
  }, []);

  const code = digits.join("");
  const status = code.length < LEN ? "idle" : code === CODE ? "ok" : "bad";
  const ring = 2 * Math.PI * 6;
  const remain = secs / COOLDOWN;

  const write = (from: number, raw: string) => {
    const chars = raw.replace(/\D/g, "").slice(0, LEN - from).split("");
    if (!chars.length) return;
    setDigits((prev) => {
      const next = [...prev];
      chars.forEach((c, k) => {
        if (from + k < LEN) next[from + k] = c;
      });
      return next;
    });
    const filled = from + chars.length;
    const focusAt = Math.min(LEN - 1, filled >= LEN ? LEN - 1 : filled);
    window.setTimeout(() => refs.current[focusAt]?.focus(), 0);
  };

  const clear = () => {
    setDigits(Array(LEN).fill(""));
    refs.current[0]?.focus();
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
        position: "relative",
        overflow: "hidden",
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
      }}
    >
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path d="M12 3 5 6v5c0 4.2 2.7 7.4 7 9 4.3-1.6 7-4.8 7-9V6l-7-3z" stroke={t.accent} strokeWidth="1.7" strokeLinejoin="round" />
          <path d="m8.5 12 2.2 2.2 4.8-5" stroke={t.accent} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Verify it&apos;s you</span>
      </div>

      <p style={{ position: "relative", margin: "10px 0 0", fontSize: 12.5, lineHeight: 1.45, color: t.ink2 }}>
        Enter the 6-digit code we sent to ···· 4821.
      </p>

      <div style={{ position: "relative", display: "flex", gap: 8, marginTop: 16 }}>
        {digits.map((d, i) => {
          const edge = status === "ok" ? t.ok : status === "bad" ? t.bad : focus === i ? t.accent : t.line;
          return (
            <input
              key={i}
              ref={(el) => {
                refs.current[i] = el;
              }}
              inputMode="numeric"
              autoComplete={i === 0 ? "one-time-code" : "off"}
              aria-label={`Digit ${i + 1}`}
              value={d}
              onFocus={() => setFocus(i)}
              onBlur={() => setFocus((f) => (f === i ? null : f))}
              onChange={(e) => {
                const raw = e.target.value.replace(/\D/g, "");
                if (!raw) {
                  setDigits((prev) => prev.map((x, k) => (k === i ? "" : x)));
                  return;
                }
                const typed = digits[i] && raw.startsWith(digits[i]) && raw.length > digits[i].length ? raw.slice(digits[i].length) : raw;
                if (typed.length <= 1) {
                  setDigits((prev) => prev.map((x, k) => (k === i ? typed : x)));
                  if (typed && i < LEN - 1) refs.current[i + 1]?.focus();
                  return;
                }
                write(i, typed);
              }}
              onKeyDown={(e) => {
                if (e.key === "Backspace") {
                  if (digits[i]) {
                    setDigits((prev) => prev.map((x, k) => (k === i ? "" : x)));
                  } else if (i > 0) {
                    setDigits((prev) => prev.map((x, k) => (k === i - 1 ? "" : x)));
                    refs.current[i - 1]?.focus();
                  }
                  e.preventDefault();
                } else if (e.key === "ArrowLeft" && i > 0) {
                  refs.current[i - 1]?.focus();
                } else if (e.key === "ArrowRight" && i < LEN - 1) {
                  refs.current[i + 1]?.focus();
                }
              }}
              onPaste={(e) => {
                e.preventDefault();
                write(i, e.clipboardData.getData("text"));
              }}
              style={{
                width: 44,
                height: 52,
                flex: 1,
                boxSizing: "border-box",
                borderRadius: 12,
                border: `1px solid ${edge}`,
                background: t.raised,
                color: t.ink,
                textAlign: "center",
                fontFamily: MONO,
                fontSize: 18,
                fontWeight: 600,
                fontVariantNumeric: "tabular-nums",
                outline: "none",
                boxShadow: focus === i ? t.accentGlow : "none",
                caretColor: t.accent,
              }}
            />
          );
        })}
      </div>

      <div style={{ position: "relative", marginTop: 10, minHeight: 16, fontSize: 11.5 }}>
        {status === "idle" && (
          <span style={{ color: t.muted }}>
            Demo code: <span style={{ fontFamily: MONO, color: t.accent, fontVariantNumeric: "tabular-nums" }}>{CODE}</span>
          </span>
        )}
        {status === "ok" && <span style={{ color: t.ok }}>Code verified</span>}
        {status === "bad" && <span style={{ color: t.bad }}>That code doesn&apos;t match</span>}
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", marginTop: 8 }}>
        <button
          disabled={secs > 0}
          onClick={() => setSecs(COOLDOWN)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            border: 0,
            background: "transparent",
            color: secs > 0 ? t.ink2 : t.accent,
            font: "inherit",
            fontSize: 12.5,
            cursor: secs > 0 ? "default" : "pointer",
            padding: 0,
          }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
            <circle cx="8" cy="8" r="6" fill="none" stroke={t.lineStrong} strokeWidth="1.6" />
            <circle
              cx="8"
              cy="8"
              r="6"
              fill="none"
              stroke={t.accent}
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeDasharray={`${ring * remain} ${ring}`}
              transform="rotate(-90 8 8)"
            />
          </svg>
          {secs > 0 ? `Resend in 0:${String(secs).padStart(2, "0")}` : "Resend code"}
        </button>
        <button
          onClick={clear}
          style={{ marginLeft: "auto", border: 0, background: "transparent", color: t.ink2, font: "inherit", fontSize: 12.5, cursor: "pointer", padding: 0 }}
        >
          Clear
        </button>
      </div>
    </div>
  );
}
