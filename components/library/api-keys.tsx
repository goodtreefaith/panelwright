"use client";

// API Keys — single file, no dependencies besides React 18+.
// Copy this file into your app as components/api-keys.tsx and render <ApiKeys />.

import { useState } from "react";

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

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

type Scope = "read" | "write";
type KeyRow = { id: string; name: string; token: string; scopes: Scope[]; used: string; revoked: boolean };

const SEED: KeyRow[] = [
  { id: "prod", name: "Production server", token: "ow_live_6f2a…", scopes: ["read", "write"], used: "used 2m ago", revoked: false },
  { id: "analytics", name: "Analytics export", token: "ow_live_19cd…", scopes: ["read"], used: "used 3d ago", revoked: false },
  { id: "ci", name: "Old CI runner", token: "ow_live_04be…", scopes: ["read", "write"], used: "used 2mo ago", revoked: true },
];

export default function ApiKeys({
  theme = "dark",
  accent = { h: 221, s: 0.69, v: 0.99 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [rows, setRows] = useState<KeyRow[]>(SEED);
  const active = rows.filter((r) => !r.revoked).length;
  const revoked = rows.length - active;

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 15,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <circle cx="8" cy="15" r="4" />
          <path d="M11 12l9-9M16 6l3 3M14 8l2 2" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>API keys</span>
        <button
          type="button"
          onClick={() =>
            setRows((list) => [
              {
                id: `k${list.length}`,
                name: "Checkout webhook",
                token: "ow_live_91ae…",
                scopes: ["read"],
                used: "used just now",
                revoked: false,
              },
              ...list,
            ])
          }
          style={{
            marginLeft: "auto",
            border: 0,
            borderRadius: 999,
            background: t.accent,
            color: t.dark ? "#0e1524" : "#fff",
            font: "inherit",
            fontSize: 11.5,
            fontWeight: 620,
            padding: "5px 10px",
            cursor: "pointer",
            boxShadow: t.accentGlow,
          }}
        >
          + New key
        </button>
      </div>

      <div style={{ position: "relative", marginTop: 14, display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{active}</span>
        <span style={{ fontSize: 11.5, color: t.ink2 }}>
          active key{active === 1 ? "" : "s"} · {revoked} revoked
        </span>
      </div>

      <div style={{ position: "relative", marginTop: 8 }}>
        {rows.map((row) => (
          <div key={row.id} style={{ padding: "10px 0", borderTop: `1px solid ${t.line}`, opacity: row.revoked ? 0.55 : 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 12.5, fontWeight: 600 }}>{row.name}</span>
              {row.revoked ? (
                <span style={{ marginLeft: "auto", fontSize: 11, color: t.muted }}>Revoked</span>
              ) : (
                <button
                  type="button"
                  onClick={() => setRows((list) => list.map((r) => (r.id === row.id ? { ...r, revoked: true } : r)))}
                  style={{
                    marginLeft: "auto",
                    border: 0,
                    background: "transparent",
                    color: t.bad,
                    font: "inherit",
                    fontSize: 11.5,
                    fontWeight: 600,
                    cursor: "pointer",
                    padding: 0,
                  }}
                >
                  Revoke
                </button>
              )}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 5 }}>
              <span style={{ fontFamily: MONO, fontSize: 11, color: t.muted }}>{row.token}</span>
              {row.scopes.map((s) => (
                <span
                  key={s}
                  style={{
                    fontFamily: MONO,
                    fontSize: 9.5,
                    color: t.accent,
                    background: t.accentSoft,
                    borderRadius: 5,
                    padding: "1px 5px",
                  }}
                >
                  {s}
                </span>
              ))}
              <span style={{ marginLeft: "auto", fontSize: 10.5, color: t.muted }}>{row.used}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
