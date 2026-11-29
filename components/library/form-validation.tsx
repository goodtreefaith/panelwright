"use client";

// Form Validation — single file, no dependencies besides React 18+.
// Copy this file into your app as components/form-validation.tsx and render <FormValidation />.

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = "ui-monospace, monospace";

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
                <span style={{ position: "absolute", right: 10, top: 0, height: 34, display: "grid", placeItems: "center", fontSize: 12, fontWeight: 700, color: err ? t.bad : t.ok }}>
                  {err ? "!" : ok ? "✓" : ""}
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
          color: saved ? "#fff" : t.bg,
          fontSize: 11.5,
          fontWeight: 550,
          fontFamily: "inherit",
          cursor: "pointer",
          transition: "background 0.2s",
        }}
      >
        {saved ? "✓ Account created" : "Create account"}
      </button>
      {submitted && bad > 0 && (
        <div style={{ fontSize: 10.5, color: t.bad, marginTop: 7, textAlign: "center" }}>Fix the highlighted field to continue</div>
      )}
    </div>
  );
}
