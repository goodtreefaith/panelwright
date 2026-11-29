"use client";

// OTP Input — single file, no dependencies besides React 18+.
// Copy this file into your app as components/otp-input.tsx and render <OtpInput />.

import { useEffect, useRef, useState } from "react";

const THEME = {
  light: {
    bg: "#ffffff", panel: "#f2f5f6", ink: "#0d1417", ink2: "#39474d",
    muted: "#5f6d73", line: "#dbe2e5", accent: "#0a6c86", ok: "#1b7f4c",
    warn: "#9a6200", bad: "#b8322a",
  },
  dark: {
    bg: "#111517", panel: "#182023", ink: "#ecf1f3", ink2: "#b6c3c8",
    muted: "#869399", line: "#263136", accent: "#56c3dc", ok: "#4fcf95",
    warn: "#e3ae4c", bad: "#f07a6c",
  },
};

const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';
const LEN = 6;
const CORRECT = "482913";

type Status = "idle" | "ok" | "bad";

export default function OtpInput({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [digits, setDigits] = useState<string[]>(["4", "8", "2", "", "", ""]);
  const [focus, setFocus] = useState<number | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [secs, setSecs] = useState(42);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    const id = setInterval(() => setSecs((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, []);

  const code = digits.join("");
  const complete = code.length === LEN;

  const setAt = (i: number, v: string) => {
    setStatus("idle");
    setDigits((p) => p.map((d, k) => (k === i ? v : d)));
  };

  const onChange = (i: number, raw: string) => {
    const v = raw.replace(/\D/g, "").slice(-1);
    setAt(i, v);
    if (v && i < LEN - 1) refs.current[i + 1]?.focus();
  };

  const onKeyDown = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[i] && i > 0) {
      setAt(i - 1, "");
      refs.current[i - 1]?.focus();
    }
    if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
    if (e.key === "ArrowRight" && i < LEN - 1) refs.current[i + 1]?.focus();
    if (e.key === "Enter" && complete) verify();
  };

  const onPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, LEN);
    if (!text) return;
    e.preventDefault();
    setStatus("idle");
    setDigits(Array.from({ length: LEN }, (_, k) => text[k] ?? ""));
    refs.current[Math.min(text.length, LEN - 1)]?.focus();
  };

  const verify = () => setStatus(code === CORRECT ? "ok" : "bad");
  const border = (i: number) =>
    status === "ok" ? t.ok : status === "bad" ? t.bad : focus === i ? t.accent : digits[i] ? t.ink2 : t.line;

  return (
    <div
      style={{
        width: 330,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>
        Two-step verification
      </div>
      <div style={{ fontSize: 15, fontWeight: 600, marginTop: 4 }}>Enter your 6-digit code</div>
      <div style={{ fontSize: 11.5, color: t.muted, marginTop: 3, lineHeight: 1.45 }}>
        We sent a code to <span style={{ color: t.ink2 }}>+63 917 ••• 4208</span>. It expires in 10 minutes.
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 16, alignItems: "center" }}>
        {digits.map((d, i) => (
          <div key={i} style={{ display: "contents" }}>
            <input
              ref={(el) => {
                refs.current[i] = el;
              }}
              value={d}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={1}
              aria-label={`Digit ${i + 1} of ${LEN}`}
              onChange={(e) => onChange(i, e.target.value)}
              onKeyDown={(e) => onKeyDown(i, e)}
              onPaste={onPaste}
              onFocus={(e) => {
                setFocus(i);
                e.target.select();
              }}
              onBlur={() => setFocus(null)}
              style={{
                width: 0,
                flex: 1,
                height: 46,
                textAlign: "center",
                fontSize: 20,
                fontWeight: 600,
                fontFamily: MONO,
                fontVariantNumeric: "tabular-nums",
                color: status === "bad" ? t.bad : status === "ok" ? t.ok : t.ink,
                background: focus === i ? t.bg : t.panel,
                border: `1.5px solid ${border(i)}`,
                borderRadius: 10,
                outline: "none",
                boxShadow: focus === i ? `0 0 0 3px ${t.panel}` : "none",
                padding: 0,
                boxSizing: "border-box",
                transition: "border-color 0.12s ease, box-shadow 0.12s ease",
              }}
            />
            {i === 2 && <span style={{ width: 6, height: 2, borderRadius: 1, background: t.line, flexShrink: 0 }} />}
          </div>
        ))}
      </div>

      <div style={{ height: 16, marginTop: 8, fontSize: 11, color: status === "ok" ? t.ok : status === "bad" ? t.bad : t.muted }}>
        {status === "ok" ? "Verified — signing you in…" : status === "bad" ? "That code doesn’t match. Try again." : focus !== null ? "Paste works too." : ""}
      </div>

      <button
        aria-label="Verify code"
        disabled={!complete}
        onClick={verify}
        style={{
          width: "100%",
          marginTop: 6,
          padding: "10px 0",
          borderRadius: 9,
          border: "none",
          fontSize: 12.5,
          fontWeight: 600,
          cursor: complete ? "pointer" : "not-allowed",
          background: complete ? t.ink : t.panel,
          color: complete ? t.bg : t.muted,
          fontFamily: "inherit",
        }}
      >
        Verify
      </button>

      <div style={{ display: "flex", alignItems: "center", marginTop: 12, fontSize: 11, color: t.muted }}>
        <span>Didn’t get it?</span>
        <button
          aria-label="Resend code"
          disabled={secs > 0}
          onClick={() => {
            setSecs(45);
            setDigits(Array(LEN).fill(""));
            setStatus("idle");
            refs.current[0]?.focus();
          }}
          style={{ marginLeft: 6, background: "none", border: "none", padding: 0, color: secs > 0 ? t.muted : t.accent, cursor: secs > 0 ? "default" : "pointer", fontSize: 11, fontFamily: "inherit" }}
        >
          Resend{secs > 0 ? "" : " now"}
        </button>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
          0:{String(secs).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}
