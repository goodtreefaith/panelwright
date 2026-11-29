"use client";

// Environment Variables — single file, no dependencies besides React 18+.
// Copy this file into your app as components/env-vars.tsx and render <EnvVars />.

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";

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

type Env = "Production" | "Preview" | "Development";
type Row = { id: string; key: string; value: string; secret: boolean };

const SEED: Record<Env, Row[]> = {
  Production: [
    { id: "db", key: "DATABASE_URL", value: "postgres://prod.db.internal:5432/app", secret: true },
    { id: "llm", key: "LLM_API_KEY", value: "sk-live-9f3a2c", secret: true },
    { id: "log", key: "LOG_LEVEL", value: "info", secret: false },
    { id: "region", key: "NEXT_PUBLIC_REGION", value: "eu-west-1", secret: false },
  ],
  Preview: [
    { id: "db", key: "DATABASE_URL", value: "postgres://preview.db.internal:5432/app", secret: true },
    { id: "llm", key: "LLM_API_KEY", value: "sk-preview-11ab", secret: true },
    { id: "log", key: "LOG_LEVEL", value: "debug", secret: false },
    { id: "region", key: "NEXT_PUBLIC_REGION", value: "us-east-1", secret: false },
  ],
  Development: [
    { id: "db", key: "DATABASE_URL", value: "postgres://localhost:5432/app", secret: true },
    { id: "llm", key: "LLM_API_KEY", value: "sk-dev-local", secret: true },
    { id: "log", key: "LOG_LEVEL", value: "debug", secret: false },
    { id: "region", key: "NEXT_PUBLIC_REGION", value: "local", secret: false },
  ],
};

const ENVS: Env[] = ["Production", "Preview", "Development"];

export default function EnvVars({
  theme = "dark",
  accent = { h: 221, s: 0.63, v: 0.98 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [env, setEnv] = useState<Env>("Production");
  const [rows, setRows] = useState(SEED);
  const [shown, setShown] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState<string | null>(null);
  const [keyName, setKeyName] = useState("");
  const [val, setVal] = useState("");
  const list = rows[env];

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(null), 900);
    return () => window.clearTimeout(id);
  }, [copied]);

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
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <rect x="4" y="4" width="7" height="7" rx="1" />
          <rect x="13" y="4" width="7" height="7" rx="1" />
          <rect x="4" y="13" width="7" height="7" rx="1" />
          <rect x="13" y="13" width="7" height="7" rx="1" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Environment</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>{list.length} VARIABLES</span>
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", gap: 1, padding: 2, borderRadius: 9, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
        {ENVS.map((e) => (
          <button
            key={e}
            type="button"
            onClick={() => setEnv(e)}
            style={{
              flex: 1,
              border: 0,
              borderRadius: 7,
              padding: "5px 0",
              font: "inherit",
              fontSize: 11,
              cursor: "pointer",
              background: env === e ? t.raised : "transparent",
              color: env === e ? t.ink : t.muted,
              boxShadow: env === e ? `0 1px 0 ${t.lineStrong}` : "none",
            }}
          >
            {e}
          </button>
        ))}
      </div>

      <div style={{ position: "relative", marginTop: 6 }}>
        {list.map((row) => {
          const reveal = !!shown[`${env}:${row.id}`];
          return (
            <div key={row.id} style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 8, alignItems: "center", padding: "8px 0", borderBottom: `1px solid ${t.line}` }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 5, fontFamily: MONO, fontSize: 11, fontWeight: 650 }}>
                  {row.key}
                  {row.secret && (
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-label="Secret">
                      <rect x="5" y="11" width="14" height="9" rx="1.5" />
                      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                    </svg>
                  )}
                </div>
                <div style={{ marginTop: 2, fontFamily: MONO, fontSize: 11, color: t.ink2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {row.secret && !reveal ? "••••••••••••" : row.value}
                </div>
              </div>
              <div style={{ display: "flex", gap: 2 }}>
                {row.secret && (
                  <IconBtn label={reveal ? "Hide" : "Show"} t={t} onClick={() => setShown((s) => ({ ...s, [`${env}:${row.id}`]: !reveal }))}>
                    <path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12Z" />
                    <circle cx="12" cy="12" r="2.5" />
                  </IconBtn>
                )}
                <IconBtn
                  label={copied === row.id ? "Copied" : "Copy"}
                  t={t}
                  onClick={() => {
                    void navigator.clipboard?.writeText(row.value);
                    setCopied(row.id);
                  }}
                >
                  <rect x="8" y="8" width="10" height="12" rx="1" />
                  <path d="M6 16H5V4h10v2" />
                </IconBtn>
                <IconBtn
                  label="Delete"
                  t={t}
                  onClick={() => setRows((all) => ({ ...all, [env]: all[env].filter((r) => r.id !== row.id) }))}
                >
                  <path d="M5 7h14M9 7V5h6v2M8 7l1 12h6l1-12" />
                </IconBtn>
              </div>
            </div>
          );
        })}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          const key = keyName.trim().toUpperCase().replace(/\s+/g, "_");
          if (!key || !val.trim()) return;
          setRows((all) => ({
            ...all,
            [env]: [...all[env], { id: `${key}-${all[env].length}`, key, value: val.trim(), secret: key.includes("KEY") || key.includes("SECRET") || key.includes("URL") }],
          }));
          setKeyName("");
          setVal("");
        }}
        style={{ position: "relative", marginTop: 10, display: "flex", gap: 6 }}
      >
        <input value={keyName} onChange={(e) => setKeyName(e.target.value)} placeholder="NEW_KEY" aria-label="Variable name" style={box(t)} />
        <input value={val} onChange={(e) => setVal(e.target.value)} placeholder="value" aria-label="Variable value" style={box(t)} />
        <button type="submit" aria-label="Add variable" style={{ width: 34, border: 0, borderRadius: 8, background: t.accent, color: t.dark ? "#0e1524" : "#fff", fontSize: 16, cursor: "pointer", boxShadow: t.accentGlow }}>
          +
        </button>
      </form>
    </div>
  );
}

function box(t: ReturnType<typeof kit>): CSSProperties {
  return {
    flex: 1,
    minWidth: 0,
    height: 32,
    borderRadius: 8,
    border: `1px solid ${t.line}`,
    background: t.sunken,
    color: t.ink,
    font: "inherit",
    fontFamily: MONO,
    fontSize: 11,
    padding: "0 8px",
    outline: "none",
  };
}

function IconBtn({
  children,
  onClick,
  label,
  t,
}: {
  children: ReactNode;
  onClick: () => void;
  label: string;
  t: ReturnType<typeof kit>;
}) {
  return (
    <button type="button" aria-label={label} onClick={onClick} style={{ width: 24, height: 24, border: 0, borderRadius: 6, background: "transparent", color: t.muted, cursor: "pointer", display: "grid", placeItems: "center" }}>
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
        {children}
      </svg>
    </button>
  );
}
