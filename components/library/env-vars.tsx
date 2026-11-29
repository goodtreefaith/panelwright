"use client";

// Env Vars — single file, no dependencies besides React 18+.
// Copy this file into your app as components/env-vars.tsx and render <EnvVars />.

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

const MONO = "ui-monospace, monospace";
const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';

type Env = "production" | "preview" | "local";
type Row = { key: string; values: Record<Env, string> };

const ENVS: Env[] = ["production", "preview", "local"];

const ROWS: Row[] = [
  { key: "DATABASE_URL", values: { production: "postgres://app:7Hq2@db.prod:5432/main", preview: "postgres://app:Qm81@db.stg:5432/main", local: "postgres://localhost:5432/dev" } },
  { key: "STRIPE_SECRET_KEY", values: { production: "sk_live_51NxK82fL", preview: "sk_test_51NxK82fL", local: "sk_test_local_9c1" } },
  { key: "OPENAI_API_KEY", values: { production: "sk-proj-8fA2kQ93xw", preview: "sk-proj-1bC7mZ44rt", local: "sk-proj-dev-0001" } },
  { key: "REDIS_URL", values: { production: "rediss://cache.prod:6380", preview: "rediss://cache.stg:6380", local: "redis://localhost:6379" } },
  { key: "NEXT_PUBLIC_APP_URL", values: { production: "https://app.acme.io", preview: "https://pr-482.acme.dev", local: "http://localhost:3000" } },
];

export default function EnvVars({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [env, setEnv] = useState<Env>("production");
  const [open, setOpen] = useState(false);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({ NEXT_PUBLIC_APP_URL: true });

  const toggle = (k: string) => setRevealed((r) => ({ ...r, [k]: !r[k] }));

  return (
    <div
      style={{
        width: 380,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        color: t.ink,
        fontFamily: SANS,
        fontSize: 12,
        boxSizing: "border-box",
        position: "relative",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "12px 16px",
          background: t.panel,
          borderBottom: `1px solid ${t.line}`,
          borderRadius: "14px 14px 0 0",
        }}
      >
        <span style={{ fontWeight: 600, fontSize: 13 }}>Environment variables</span>
        <div style={{ marginLeft: "auto", position: "relative" }}>
          <button
            aria-label="Select environment"
            onClick={() => setOpen((o) => !o)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              border: `1px solid ${t.line}`,
              background: t.bg,
              color: t.ink,
              borderRadius: 6,
              padding: "3px 8px",
              fontFamily: MONO,
              fontSize: 10.5,
              cursor: "pointer",
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: 999, background: env === "production" ? t.ok : env === "preview" ? t.warn : t.muted }} />
            {env}
            <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
          {open && (
            <div
              style={{
                position: "absolute",
                right: 0,
                top: "calc(100% + 4px)",
                zIndex: 5,
                background: t.bg,
                border: `1px solid ${t.line}`,
                borderRadius: 8,
                padding: 3,
                minWidth: 112,
                boxShadow: "0 8px 24px rgba(0,0,0,0.14)",
              }}
            >
              {ENVS.map((e) => (
                <button
                  key={e}
                  aria-label={`Use ${e}`}
                  onClick={() => {
                    setEnv(e);
                    setOpen(false);
                  }}
                  style={{
                    display: "block",
                    width: "100%",
                    textAlign: "left",
                    border: "none",
                    borderRadius: 5,
                    background: e === env ? t.panel : "transparent",
                    color: e === env ? t.ink : t.ink2,
                    fontFamily: MONO,
                    fontSize: 10.5,
                    padding: "5px 8px",
                    cursor: "pointer",
                  }}
                >
                  {e}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div>
        {ROWS.map((r, i) => {
          const shown = revealed[r.key];
          const v = r.values[env];
          return (
            <div
              key={r.key}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "10px 16px",
                borderTop: i === 0 ? "none" : `1px solid ${t.line}`,
              }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: MONO, fontSize: 11, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {r.key}
                </div>
                <div
                  style={{
                    marginTop: 3,
                    fontFamily: MONO,
                    fontSize: 10.5,
                    color: shown ? t.ink2 : t.muted,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    letterSpacing: shown ? 0 : "0.1em",
                  }}
                >
                  {shown ? v : "••••••••••••••••"}
                </div>
              </div>
              <button
                aria-label={`${shown ? "Hide" : "Reveal"} ${r.key}`}
                onClick={() => toggle(r.key)}
                style={{
                  border: `1px solid ${t.line}`,
                  background: "transparent",
                  color: shown ? t.accent : t.muted,
                  borderRadius: 6,
                  width: 28,
                  height: 24,
                  display: "grid",
                  placeItems: "center",
                  cursor: "pointer",
                }}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  {shown ? (
                    <>
                      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
                      <circle cx="12" cy="12" r="3" />
                    </>
                  ) : (
                    <>
                      <path d="M3 3l18 18" />
                      <path d="M10.6 6.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.2 6.9C3.4 8.7 2 12 2 12s3.6 7 10 7a9.6 9.6 0 0 0 4-.9" />
                    </>
                  )}
                </svg>
              </button>
            </div>
          );
        })}
      </div>

      <div
        style={{
          padding: "9px 16px",
          borderTop: `1px solid ${t.line}`,
          fontFamily: MONO,
          fontSize: 10,
          color: t.muted,
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <span>{ROWS.length} variables</span>
        <span>encrypted at rest</span>
      </div>
    </div>
  );
}
