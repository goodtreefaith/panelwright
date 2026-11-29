"use client";

// Currency Input — single file, no dependencies besides React 18+.
// Copy this file into your app as components/currency-input.tsx and render <CurrencyInput />.

import { useState } from "react";

const THEME = {
  light: {
    bg: "#ffffff", panel: "#f7f6f3", ink: "#141312", ink2: "#4a4741",
    muted: "#8a857c", line: "#e4e0d8", accent: "#4b5bd6", ok: "#1f8a5b",
    warn: "#b8791a", bad: "#c0453a",
  },
  dark: {
    bg: "#171716", panel: "#201f1e", ink: "#f4f2ed", ink2: "#c4c0b8",
    muted: "#8a857c", line: "#2e2c29", accent: "#8b95ff", ok: "#4ecf9a",
    warn: "#e0ac54", bad: "#f07d70",
  },
};

type Cur = { code: string; symbol: string; toPhp: number; decimals: number };

const CURRENCIES: Cur[] = [
  { code: "USD", symbol: "$", toPhp: 58.42, decimals: 2 },
  { code: "EUR", symbol: "€", toPhp: 63.15, decimals: 2 },
  { code: "GBP", symbol: "£", toPhp: 74.61, decimals: 2 },
  { code: "KRW", symbol: "₩", toPhp: 0.0421, decimals: 0 },
  { code: "SGD", symbol: "S$", toPhp: 43.88, decimals: 2 },
];
const FEE_RATE = 0.008;

const group = (digits: string): string => digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

export default function CurrencyInput({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [code, setCode] = useState("USD");
  const [raw, setRaw] = useState("12500.50");
  const [focused, setFocused] = useState(false);

  const cur = CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0];
  const [intPart, decPart] = raw.split(".");
  const shown = `${group(intPart || "")}${decPart !== undefined ? "." + decPart : ""}`;
  const amount = parseFloat(raw) || 0;
  const fee = amount * FEE_RATE * cur.toPhp;
  const gross = amount * cur.toPhp;
  const net = gross - fee;
  const php = (n: number) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const onChange = (v: string) => {
    let s = v.replace(/[^0-9.]/g, "");
    const firstDot = s.indexOf(".");
    if (firstDot >= 0) s = s.slice(0, firstDot + 1) + s.slice(firstDot + 1).replace(/\./g, "");
    const [i, d] = s.split(".");
    const cleanInt = (i || "").replace(/^0+(?=\d)/, "").slice(0, 12);
    const out = d !== undefined ? `${cleanInt || "0"}.${d.slice(0, cur.decimals)}` : cleanInt;
    setRaw(cur.decimals === 0 ? out.split(".")[0] : out);
  };

  return (
    <div
      style={{
        width: 344,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>Send money</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: "ui-monospace, monospace" }}>
          rate · 1 {cur.code} = ₱{cur.toPhp < 1 ? cur.toPhp.toFixed(4) : cur.toPhp.toFixed(2)}
        </span>
      </div>

      <div style={{ marginTop: 12, fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: "ui-monospace, monospace", color: t.muted }}>
        You send
      </div>
      <div
        style={{
          marginTop: 5,
          display: "flex",
          alignItems: "center",
          height: 52,
          borderRadius: 10,
          background: t.panel,
          border: `1px solid ${focused ? t.accent : t.line}`,
          boxShadow: focused ? `0 0 0 3px ${t.accent}22` : "none",
          overflow: "hidden",
          transition: "border-color 0.15s ease, box-shadow 0.15s ease",
        }}
      >
        <span style={{ paddingLeft: 14, fontSize: 18, color: t.muted }}>{cur.symbol}</span>
        <input
          inputMode="decimal"
          aria-label="Amount to send"
          value={shown}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            if (raw.endsWith(".")) setRaw(raw.slice(0, -1));
          }}
          placeholder="0.00"
          style={{
            flex: 1,
            minWidth: 0,
            height: "100%",
            padding: "0 8px",
            border: "none",
            outline: "none",
            background: "transparent",
            color: t.ink,
            caretColor: t.accent,
            fontSize: 22,
            fontWeight: 600,
            letterSpacing: "-0.02em",
            fontFamily: "ui-monospace, monospace",
            fontVariantNumeric: "tabular-nums",
          }}
        />
        <div style={{ position: "relative", height: "100%", borderLeft: `1px solid ${t.line}` }}>
          <select
            aria-label="Currency"
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              if (e.target.value === "KRW") setRaw((r) => r.split(".")[0]);
            }}
            style={{
              appearance: "none",
              height: "100%",
              padding: "0 28px 0 14px",
              border: "none",
              outline: "none",
              background: "transparent",
              color: t.ink,
              fontSize: 13,
              fontWeight: 600,
              fontFamily: "ui-monospace, monospace",
              cursor: "pointer",
            }}
          >
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code}
              </option>
            ))}
          </select>
          <svg width="10" height="10" viewBox="0 0 10 10" style={{ position: "absolute", right: 10, top: 21, pointerEvents: "none", color: t.muted }}>
            <path d="M2 3.8 L5 6.8 L8 3.8" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      <div style={{ marginTop: 12, padding: "10px 12px", borderRadius: 10, border: `1px dashed ${t.line}`, display: "grid", gap: 5 }}>
        <div style={{ display: "flex", fontSize: 11.5, color: t.muted }}>
          <span>Converted</span>
          <span style={{ marginLeft: "auto", fontFamily: "ui-monospace, monospace", fontVariantNumeric: "tabular-nums", color: t.ink2 }}>₱{php(gross)}</span>
        </div>
        <div style={{ display: "flex", fontSize: 11.5, color: t.muted }}>
          <span>Fee (0.8%)</span>
          <span style={{ marginLeft: "auto", fontFamily: "ui-monospace, monospace", fontVariantNumeric: "tabular-nums", color: t.bad }}>−₱{php(fee)}</span>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", paddingTop: 6, borderTop: `1px solid ${t.line}` }}>
          <span style={{ fontSize: 12, fontWeight: 600 }}>They receive</span>
          <span style={{ marginLeft: "auto", fontFamily: "ui-monospace, monospace", fontSize: 18, fontWeight: 600, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums" }}>
            ₱{php(net)}
          </span>
        </div>
      </div>
    </div>
  );
}
