"use client";

// Form Validation — single file, no dependencies besides React 18+.
// Copy this file into your app as components/form-validation.tsx and render <FormValidation />.

import { useState } from "react";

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

const Ico = ({ d, s = 12, w = 2 }: { d: string; s?: number; w?: number }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0, display: "block" }}>
    <path d={d} />
  </svg>
);
const CHECK = "M5 12.5l4.5 4.5L19 7.5";

const validate = {
  name: (v: string) => (v.trim().length >= 2 ? "" : "Enter your full name"),
  email: (v: string) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "That email looks incomplete — try name@company.com"),
  password: (v: string) => (v.length >= 10 ? "" : `Use at least 10 characters (${v.length}/10)`),
};

type Key = keyof typeof validate;

export default function FormValidation({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [vals, setVals] = useState<Record<Key, string>>({ name: "Mara Reyes", email: "mara@acme", password: "launch2026!" });
  const [submitted, setSubmitted] = useState(false);
  const [saved, setSaved] = useState(false);
  const [touched, setTouched] = useState<Record<Key, boolean>>({ name: true, email: true, password: true });

  const errs: Record<Key, string> = { name: validate.name(vals.name), email: validate.email(vals.email), password: validate.password(vals.password) };
  const bad = (Object.keys(errs) as Key[]).filter((k) => errs[k]).length;

  const fields: { key: Key; label: string; type: string; hint: string }[] = [
    { key: "name", label: "Full name", type: "text", hint: "As it appears on invoices" },
    { key: "email", label: "Work email", type: "email", hint: "We’ll send a confirmation here" },
    { key: "password", label: "Password", type: "password", hint: "10+ characters" },
  ];

  return (
    <div
      style={{
        width: 340,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>Create account</div>
        <span
          style={{
            marginLeft: "auto",
            fontSize: 10,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            fontFamily: MONO,
            color: bad ? t.bad : t.ok,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {bad ? `${bad} to fix` : "all good"}
        </span>
      </div>

      <div style={{ display: "grid", gap: 12, marginTop: 14 }}>
        {fields.map((f) => {
          const err = touched[f.key] ? errs[f.key] : "";
          const ok = touched[f.key] && !errs[f.key];
          const c = err ? t.bad : ok ? t.ok : t.line;
          return (
            <label key={f.key} style={{ display: "block" }}>
              <span style={{ display: "flex", fontSize: 11, fontWeight: 560, color: t.ink2, marginBottom: 5 }}>
                {f.label}
                <span style={{ marginLeft: "auto", fontWeight: 400, color: t.muted, fontSize: 10 }}>{f.hint}</span>
              </span>
              <span style={{ position: "relative", display: "block" }}>
                <input
                  type={f.type}
                  value={vals[f.key]}
                  aria-label={f.label}
                  aria-invalid={!!err}
                  onChange={(e) => {
                    setVals((p) => ({ ...p, [f.key]: e.target.value }));
                    setTouched((p) => ({ ...p, [f.key]: true }));
                    setSaved(false);
                  }}
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    height: 34,
                    borderRadius: 8,
                    border: `1px solid ${c}`,
                    boxShadow: err ? `0 0 0 3px ${t.bad}18` : "none",
                    background: t.bg,
                    color: t.ink,
                    padding: "0 30px 0 10px",
                    fontSize: 12,
                    fontFamily: "inherit",
                    outline: "none",
                    transition: "all 0.15s",
                  }}
                />
                <span style={{ position: "absolute", right: 10, top: 0, height: 34, display: "grid", placeItems: "center", color: err ? t.bad : t.ok }}>
                  {err ? <Ico d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v5M12 16h.01" s={14} /> : ok ? <Ico d={CHECK} s={14} /> : null}
                </span>
              </span>
              {err && <span style={{ display: "block", fontSize: 10.5, color: t.bad, marginTop: 4, lineHeight: 1.4 }}>{err}</span>}
            </label>
          );
        })}
      </div>

      <button
        onClick={() => {
          setSubmitted(true);
          setTouched({ name: true, email: true, password: true });
          if (!bad) setSaved(true);
        }}
        aria-label="Create account"
        style={{
          marginTop: 15,
          width: "100%",
          height: 34,
          borderRadius: 8,
          border: 0,
          background: saved ? t.ok : t.ink,
          color: t.bg,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 7,
          fontSize: 11.5,
          fontWeight: 550,
          fontFamily: "inherit",
          cursor: "pointer",
          transition: "background 0.2s",
        }}
      >
        {saved && <Ico d={CHECK} s={13} />}
        {saved ? "Account created" : "Create account"}
      </button>
      {submitted && bad > 0 && (
        <div style={{ fontSize: 10.5, color: t.bad, marginTop: 7, textAlign: "center" }}>Fix the highlighted field to continue</div>
      )}
    </div>
  );
}
