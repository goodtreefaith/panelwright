"use client";

// Build Layers — single file, no dependencies besides React 18+.
// Copy this file into your app as components/build-layers.tsx and render <BuildLayers />.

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

type Layer = { id: string; name: string; cmd: string; mb: number; cached: boolean; secs: string };

const LAYERS: Layer[] = [
  { id: "base", name: "base", cmd: "FROM node:22-alpine", mb: 148, cached: true, secs: "0.0s" },
  { id: "deps", name: "deps", cmd: "RUN pnpm install --frozen-lockfile", mb: 312, cached: true, secs: "0.0s" },
  { id: "source", name: "source", cmd: "COPY . .", mb: 24, cached: false, secs: "0.8s" },
  { id: "build", name: "build", cmd: "RUN pnpm build", mb: 96, cached: false, secs: "41.2s" },
];

export default function BuildLayers({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<string | null>(null);

  const colors = [t.ink2, t.accent, t.warn, t.ok];
  const total = LAYERS.reduce((a, l) => a + l.mb, 0);
  const cachedCount = LAYERS.filter((l) => l.cached).length;
  const cachedMb = LAYERS.filter((l) => l.cached).reduce((a, l) => a + l.mb, 0);

  return (
    <div
      style={{
        width: 380,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        fontSize: 12,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontWeight: 600, fontSize: 13 }}>Image layers</span>
        <span style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted, border: `1px solid ${t.line}`, borderRadius: 4, padding: "1px 5px" }}>
          acme/api:3f9a1c2
        </span>
        <span
          style={{
            marginLeft: "auto",
            display: "flex",
            alignItems: "center",
            gap: 5,
            fontFamily: MONO,
            fontSize: 10,
            color: t.ok,
            background: `${t.ok}18`,
            borderRadius: 999,
            padding: "2px 8px",
          }}
        >
          <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="m20 6-11 11-5-5" />
          </svg>
          cache hit {cachedCount}/{LAYERS.length}
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 14 }}>
        <span style={{ fontSize: 30, fontWeight: 600, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums" }}>{total}</span>
        <span style={{ fontFamily: MONO, fontSize: 11, color: t.muted }}>MB total</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10.5, color: t.ok, fontVariantNumeric: "tabular-nums" }}>
          {cachedMb} MB reused
        </span>
      </div>

      <div style={{ display: "flex", height: 16, borderRadius: 6, overflow: "hidden", gap: 2, marginTop: 12 }}>
        {LAYERS.map((l, i) => (
          <div
            key={l.id}
            onMouseEnter={() => setHover(l.id)}
            onMouseLeave={() => setHover(null)}
            title={`${l.name} ${l.mb} MB`}
            style={{
              width: `${(l.mb / (total || 1)) * 100}%`,
              background: colors[i],
              opacity: hover && hover !== l.id ? 0.35 : l.cached ? 0.55 : 0.95,
              transition: "opacity .12s",
              backgroundImage: l.cached
                ? `repeating-linear-gradient(135deg, transparent 0 4px, ${t.bg}55 4px 6px)`
                : "none",
            }}
          />
        ))}
      </div>

      <div style={{ marginTop: 12 }}>
        {[...LAYERS].reverse().map((l) => {
          const i = LAYERS.indexOf(l);
          return (
            <div
              key={l.id}
              onMouseEnter={() => setHover(l.id)}
              onMouseLeave={() => setHover(null)}
              style={{
                display: "grid",
                gridTemplateColumns: "8px 1fr auto",
                alignItems: "center",
                gap: 10,
                padding: "8px 0",
                borderTop: `1px solid ${t.line}`,
                opacity: hover && hover !== l.id ? 0.5 : 1,
              }}
            >
              <span style={{ width: 8, height: 8, borderRadius: 2, background: colors[i] }} />
              <div style={{ minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontFamily: MONO, fontSize: 11, fontWeight: 600 }}>{l.name}</span>
                  <span
                    style={{
                      fontFamily: MONO,
                      fontSize: 8.5,
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                      color: l.cached ? t.ok : t.warn,
                      border: `1px solid ${l.cached ? t.ok : t.warn}55`,
                      borderRadius: 3,
                      padding: "0 4px",
                    }}
                  >
                    {l.cached ? "cached" : "rebuilt"}
                  </span>
                </div>
                <div style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted, marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{l.cmd}</div>
              </div>
              <div style={{ textAlign: "right", fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
                <div style={{ fontSize: 11 }}>{l.mb} MB</div>
                <div style={{ fontSize: 9.5, color: t.muted, marginTop: 2 }}>{l.secs}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
