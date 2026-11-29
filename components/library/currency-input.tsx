"use client";

// Currency Input — single file, no dependencies besides React 18+.
// Copy this file into your app as components/currency-input.tsx and render <CurrencyInput />.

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
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

const CURRENCY = {
  USD: { symbol: "$", decimals: 2 },
  EUR: { symbol: "€", decimals: 2 },
  GBP: { symbol: "£", decimals: 2 },
  JPY: { symbol: "¥", decimals: 0 },
} as const;
type Code = keyof typeof CURRENCY;
const CODES: Code[] = ["USD", "EUR", "GBP", "JPY"];
const CHIPS = [10, 50, 100, 250];
const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "00", "0", "back"] as const;

function formatAmount(major: number, decimals: number, symbol: string) {
  const body = major.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${symbol}${body}`;
}

export default function CurrencyInput({
  theme = "dark",
  accent = { h: 149, s: 0.69, v: 0.82 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const dot = `hsl(${accent.h} ${accent.s * 100}% ${t.dark ? 38 : 32}%)`;
  const [code, setCode] = useState<Code>("USD");
  const [minor, setMinor] = useState(0);
  const [balances, setBalances] = useState<Record<Code, number>>({
    USD: 1250,
    EUR: 1184.2,
    GBP: 964.5,
    JPY: 186400,
  });
  const [sent, setSent] = useState(false);

  const cur = CURRENCY[code];
  const div = 10 ** cur.decimals || 1;
  const major = minor / div;
  const balance = balances[code];
  const over = major > balance + 1e-9;
  const canSend = major > 0 && !over && !sent;

  useEffect(() => {
    if (!sent) return;
    const id = window.setTimeout(() => setSent(false), 1400);
    return () => window.clearTimeout(id);
  }, [sent]);

  const push = (digits: string) => {
    setSent(false);
    setMinor((m) => {
      const raw = `${m === 0 ? "" : String(m)}${digits}`.replace(/^0+(?=\d)/, "");
      if (raw.length > 8) return m;
      return Number(raw || "0");
    });
  };

  const back = () => {
    setSent(false);
    setMinor((m) => Math.floor(m / 10));
  };

  const setMajor = (n: number) => {
    setSent(false);
    setMinor(Math.round(n * div));
  };

  const switchCode = (next: Code) => {
    if (next === code) return;
    const from = CURRENCY[code];
    const asMajor = minor / (10 ** from.decimals || 1);
    const to = CURRENCY[next];
    setCode(next);
    setMinor(Math.round(asMajor * 10 ** to.decimals));
    setSent(false);
  };

  const send = () => {
    if (!canSend) return;
    setBalances((b) => {
      const factor = 10 ** cur.decimals || 1;
      const left = Math.round((b[code] - major) * factor) / factor;
      return { ...b, [code]: left };
    });
    setMinor(0);
    setSent(true);
  };

  const onKey = (key: string) => {
    if (key === "back" || key === "Backspace") back();
    else if (key === "Enter") send();
    else if (/^\d+$/.test(key)) push(key);
  };

  const label = sent ? "Sent to Maya" : over ? "Not enough in balance" : major <= 0 ? "Enter an amount" : `Send ${formatAmount(major, cur.decimals, cur.symbol)}`;

  return (
    <div
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Tab") return;
        if (e.key === "Enter" || e.key === "Backspace" || /^\d$/.test(e.key)) {
          e.preventDefault();
          onKey(e.key);
        }
      }}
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
        outline: "none",
      }}
    >
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <span style={{ width: 18, height: 18, borderRadius: 9, background: dot, color: "#fff", display: "grid", placeItems: "center", fontSize: 11, fontWeight: 700 }}>
          $
        </span>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Send to Maya</span>
      </div>

      <div
        style={{
          margin: "14px auto 0",
          display: "flex",
          width: "fit-content",
          gap: 1,
          padding: 2,
          borderRadius: 7,
          background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)",
          border: `1px solid ${t.line}`,
          position: "relative",
        }}
      >
        {CODES.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={code === c}
            onClick={() => switchCode(c)}
            style={{
              border: 0,
              borderRadius: 5,
              padding: "3px 8px",
              font: "inherit",
              fontSize: 9.5,
              fontWeight: 650,
              letterSpacing: "0.04em",
              cursor: "pointer",
              background: code === c ? t.raised : "transparent",
              color: code === c ? t.ink : t.muted,
              boxShadow: code === c ? `0 1px 0 ${t.lineStrong}` : "none",
            }}
          >
            {c}
          </button>
        ))}
      </div>

      <div style={{ marginTop: 16, textAlign: "center", position: "relative" }}>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 32,
            fontWeight: 600,
            letterSpacing: "-0.03em",
            fontVariantNumeric: "tabular-nums",
            color: minor === 0 ? t.muted : t.ink,
            lineHeight: 1.1,
          }}
        >
          {formatAmount(major, cur.decimals, cur.symbol)}
        </div>
        <div style={{ marginTop: 6, fontSize: 11.5, color: over ? t.bad : t.muted, fontVariantNumeric: "tabular-nums" }}>
          Balance {formatAmount(balance, cur.decimals, cur.symbol)}
        </div>
      </div>

      <div style={{ marginTop: 14, display: "flex", justifyContent: "center", gap: 8, position: "relative" }}>
        {CHIPS.map((n) => {
          const on = Math.abs(major - n) < 0.001;
          return (
            <button
              key={n}
              type="button"
              aria-pressed={on}
              onClick={() => setMajor(n)}
              style={{
                borderRadius: 8,
                border: `1px solid ${on ? t.accent : t.line}`,
                background: on ? t.accentSoft : t.raised,
                color: on ? t.accent : t.ink2,
                font: "inherit",
                fontFamily: MONO,
                fontSize: 11,
                fontWeight: 600,
                padding: "5px 9px",
                cursor: "pointer",
                boxShadow: on ? t.accentGlow : "none",
              }}
            >
              {cur.symbol}
              {n}
            </button>
          );
        })}
      </div>

      <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, position: "relative" }}>
        {KEYS.map((key) => (
          <button
            key={key}
            type="button"
            aria-label={key === "back" ? "Delete" : key}
            onClick={() => onKey(key)}
            style={{
              height: 48,
              borderRadius: 10,
              border: `1px solid ${t.line}`,
              background: t.raised,
              color: t.ink,
              font: "inherit",
              fontSize: 18,
              fontWeight: 560,
              cursor: "pointer",
              display: "grid",
              placeItems: "center",
            }}
          >
            {key === "back" ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M8 5h11a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8l-5-7 5-7z" />
                <path d="m11 10 5 5M16 10l-5 5" />
              </svg>
            ) : (
              key
            )}
          </button>
        ))}
      </div>

      <button
        type="button"
        disabled={!canSend && !sent}
        onClick={send}
        style={{
          marginTop: 12,
          width: "100%",
          height: 42,
          borderRadius: 8,
          border: 0,
          font: "inherit",
          fontSize: 13,
          fontWeight: 650,
          cursor: canSend ? "pointer" : "default",
          background: canSend || sent ? t.accent : t.sunken,
          color: canSend || sent ? (t.dark ? "#141414" : "#ffffff") : over ? t.bad : t.muted,
          boxShadow: canSend ? t.accentGlow : "none",
          position: "relative",
        }}
      >
        {label}
      </button>
    </div>
  );
}
