"use client";

// Dependency Updates — single file, no dependencies besides React 18+.
// Copy this file into your app as components/dependency-updates.tsx and render <DependencyUpdates />.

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

type Level = "patch" | "minor" | "major";
type Dep = {
  id: string;
  name: string;
  level: Level;
  from: string;
  to: string;
  security?: string;
  breaking?: string;
};

const DEPS: Dep[] = [
  { id: "axios", name: "axios", level: "minor", from: "1.6.2", to: "1.7.9", security: "SSRF via absolute URLs (high)" },
  { id: "react", name: "react", level: "minor", from: "18.2.0", to: "18.3.1" },
  { id: "zod", name: "zod", level: "minor", from: "3.22.4", to: "3.23.8" },
  { id: "vite", name: "vite", level: "major", from: "5.0.10", to: "6.0.3", breaking: "Vite 6 drops the legacy CJS config." },
  { id: "date", name: "date-fns", level: "patch", from: "3.6.0", to: "3.6.1" },
  { id: "eslint", name: "eslint", level: "major", from: "8.56.0", to: "9.17.0", breaking: "Flat config is required in eslint 9." },
];

const FILTERS = ["All", "Patch", "Minor", "Major"] as const;

export default function DependencyUpdates({
  theme = "dark",
  accent = { h: 40, s: 0.85, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [checked, setChecked] = useState<Record<string, boolean>>({ axios: true, date: true });
  const [open, setOpen] = useState<string | null>(null);
  const [pr, setPr] = useState(false);
  const rows = DEPS.filter((d) => filter === "All" || d.level === filter.toLowerCase());
  const picked = DEPS.filter((d) => checked[d.id]);
  const security = DEPS.filter((d) => d.security).length;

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 70% at 50% 120%, ${t.accent}20, transparent 55%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <path d="M21 8 12 3 3 8l9 5 9-5Z" />
          <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Dependencies</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 1, padding: 2, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 6px",
                font: "inherit",
                fontSize: 9.5,
                cursor: "pointer",
                background: filter === f ? t.raised : "transparent",
                color: filter === f ? t.ink : t.muted,
                boxShadow: filter === f ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em" }}>{rows.length}</span>
        <span style={{ fontSize: 12, color: t.ink2 }}>
          outdated · <b style={{ color: t.bad, fontWeight: 650 }}>{security} security</b>
        </span>
      </div>

      <div style={{ position: "relative", marginTop: 8, display: "grid", gridTemplateColumns: "22px 1fr auto", gap: 6, fontFamily: MONO, fontSize: 9, letterSpacing: "0.08em", color: t.muted }}>
        <span />
        <span>PACKAGE</span>
        <span>CURRENT → LATEST</span>
      </div>

      <div style={{ position: "relative" }}>
        {rows.map((d) => (
          <div key={d.id} style={{ borderTop: `1px solid ${t.line}`, padding: "8px 0" }}>
            <div style={{ display: "grid", gridTemplateColumns: "22px 1fr auto", gap: 6, alignItems: "center" }}>
              <input
                type="checkbox"
                checked={!!checked[d.id]}
                onChange={() => setChecked((s) => ({ ...s, [d.id]: !s[d.id] }))}
                aria-label={`Select ${d.name}`}
                style={{ accentColor: t.accent }}
              />
              <span style={{ minWidth: 0 }}>
                <span style={{ fontSize: 12.5, fontWeight: 640 }}>{d.name}</span>
                <span style={{ marginLeft: 6, fontFamily: MONO, fontSize: 10, color: t.accent }}>
                  <i style={{ display: "inline-block", width: 5, height: 5, borderRadius: 99, background: t.accent, marginRight: 4 }} />
                  {d.level}
                </span>
                {d.security && (
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={t.bad} strokeWidth="2" aria-label="Security advisory" style={{ marginLeft: 4, verticalAlign: "-1px" }}>
                    <path d="M12 3 5 6v6c0 4.2 2.8 7.2 7 9 4.2-1.8 7-4.8 7-9V6l-7-3Z" />
                  </svg>
                )}
                {d.breaking && (
                  <button type="button" onClick={() => setOpen(open === d.id ? null : d.id)} style={{ marginLeft: 6, border: `1px solid ${t.line}`, background: "transparent", color: t.warn, borderRadius: 5, font: "inherit", fontSize: 10, padding: "1px 5px", cursor: "pointer" }}>
                    Breaking ▾
                  </button>
                )}
              </span>
              <span style={{ fontFamily: MONO, fontSize: 11, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
                {d.from} → <b style={{ color: t.accent, fontWeight: 700 }}>{d.to}</b>
              </span>
            </div>
            {d.security && (
              <div style={{ marginTop: 6, marginLeft: 28, border: `1px solid ${t.bad}`, color: t.bad, borderRadius: 8, padding: "4px 8px", fontSize: 11 }}>
                Advisory: {d.security}
              </div>
            )}
            {d.breaking && open === d.id && (
              <div style={{ marginTop: 6, marginLeft: 28, fontSize: 11, color: t.warn }}>{d.breaking}</div>
            )}
          </div>
        ))}
      </div>

      <div style={{ position: "relative", marginTop: 10, display: "flex", gap: 8 }}>
        <button
          type="button"
          onClick={() => setChecked({})}
          disabled={picked.length === 0}
          style={{
            flex: 1,
            height: 34,
            border: 0,
            borderRadius: 10,
            background: t.accent,
            color: t.dark ? "#241806" : "#fff",
            font: "inherit",
            fontSize: 12.5,
            fontWeight: 660,
            cursor: picked.length ? "pointer" : "default",
            opacity: picked.length ? 1 : 0.5,
            boxShadow: picked.length ? t.accentGlow : "none",
          }}
        >
          Update {picked.length} package{picked.length === 1 ? "" : "s"}
        </button>
        <button
          type="button"
          onClick={() => setPr(true)}
          style={{
            height: 34,
            borderRadius: 10,
            border: `1px solid ${t.lineStrong}`,
            background: "transparent",
            color: t.ink,
            font: "inherit",
            fontSize: 12,
            padding: "0 12px",
            cursor: "pointer",
          }}
        >
          {pr ? "PR opened" : "Open PR"}
        </button>
      </div>
    </div>
  );
}
