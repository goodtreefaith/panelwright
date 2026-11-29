"use client";

// Dependency Updates — single file, no dependencies besides React 18+.
// Copy this file into your app as components/dependency-updates.tsx and render <DependencyUpdates />.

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

const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';
const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';

type Kind = "major" | "minor" | "patch";
type Dep = { name: string; from: string; to: string; kind: Kind; dev: boolean };

const DEPS: Dep[] = [
  { name: "next", from: "14.2.5", to: "15.5.4", kind: "major", dev: false },
  { name: "react", from: "18.3.1", to: "18.3.2", kind: "patch", dev: false },
  { name: "zod", from: "3.22.4", to: "3.25.1", kind: "minor", dev: false },
  { name: "typescript", from: "5.4.5", to: "5.8.3", kind: "minor", dev: true },
  { name: "eslint", from: "8.57.0", to: "9.14.0", kind: "major", dev: true },
  { name: "vitest", from: "2.1.1", to: "2.1.9", kind: "patch", dev: true },
];

export default function DependencyUpdates({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [done, setDone] = useState<Record<string, boolean>>({});

  const kColor = (k: Kind) => (k === "major" ? t.bad : k === "minor" ? t.warn : t.ok);
  const left = DEPS.filter((d) => !done[d.name]);
  const safe = left.filter((d) => d.kind !== "major");

  const updateAll = () =>
    setDone((s) => {
      const next = { ...s };
      DEPS.forEach((d) => {
        if (d.kind !== "major") next[d.name] = true;
      });
      return next;
    });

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
        overflow: "hidden",
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 12px 10px 16px", background: t.panel, borderBottom: `1px solid ${t.line}` }}>
        <span style={{ fontWeight: 600, fontSize: 13 }}>Dependencies</span>
        <span style={{ fontFamily: MONO, fontSize: 10.5, color: left.length ? t.warn : t.ok, fontVariantNumeric: "tabular-nums" }}>
          {left.length ? `${left.length} outdated` : "all current"}
        </span>
        <button
          aria-label="Update all non-major dependencies"
          disabled={safe.length === 0}
          onClick={updateAll}
          style={{
            marginLeft: "auto",
            border: "none",
            background: safe.length ? t.accent : t.panel,
            color: safe.length ? (theme === "dark" ? "#111517" : "#ffffff") : t.muted,
            borderRadius: 6,
            padding: "4px 10px",
            fontSize: 11,
            fontWeight: 600,
            cursor: safe.length ? "pointer" : "default",
            fontFamily: SANS,
          }}
        >
          Update safe ({safe.length})
        </button>
      </div>

      {DEPS.map((d, i) => {
        const ok = done[d.name];
        const c = kColor(d.kind);
        return (
          <div
            key={d.name}
            style={{
              display: "grid",
              gridTemplateColumns: "1fr auto 62px",
              alignItems: "center",
              gap: 10,
              padding: "10px 16px",
              borderTop: i === 0 ? "none" : `1px solid ${t.line}`,
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontFamily: MONO, fontSize: 11.5, fontWeight: 600 }}>{d.name}</span>
                {d.dev && <span style={{ fontFamily: MONO, fontSize: 8.5, color: t.muted, border: `1px solid ${t.line}`, borderRadius: 3, padding: "0 4px" }}>dev</span>}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 3, fontFamily: MONO, fontSize: 10, fontVariantNumeric: "tabular-nums" }}>
                <span style={{ color: t.muted, textDecoration: ok ? "line-through" : "none" }}>{d.from}</span>
                <span style={{ color: t.muted }}>→</span>
                <span style={{ color: ok ? t.ok : t.ink }}>{d.to}</span>
              </div>
            </div>
            <span
              style={{
                fontFamily: MONO,
                fontSize: 9,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: c,
                background: `${c}18`,
                borderRadius: 4,
                padding: "2px 6px",
              }}
            >
              {d.kind}
            </span>
            <button
              aria-label={`Update ${d.name} to ${d.to}`}
              disabled={ok}
              onClick={() => setDone((s) => ({ ...s, [d.name]: true }))}
              style={{
                border: `1px solid ${ok ? "transparent" : t.line}`,
                background: "transparent",
                color: ok ? t.ok : t.ink2,
                borderRadius: 6,
                padding: "4px 0",
                fontSize: 10.5,
                fontWeight: 600,
                cursor: ok ? "default" : "pointer",
                fontFamily: SANS,
              }}
            >
              {ok ? (
                <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m20 6-11 11-5-5" />
                  </svg>
                  Done
                </span>
              ) : (
                "Update"
              )}
            </button>
          </div>
        );
      })}
    </div>
  );
}
