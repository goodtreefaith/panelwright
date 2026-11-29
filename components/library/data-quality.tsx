"use client";

// Data Quality — single file, no dependencies besides React 18+.
// Copy this file into your app as components/data-quality.tsx and render <DataQuality />.

import { useEffect, useRef, useState } from "react";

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

type Status = "ok" | "warn" | "bad";
type Check = { status: Status; label: string; detail: string };

const TABLES: { id: string; name: string; status: Status; updated: string; checks: Check[] }[] = [
  {
    id: "orders",
    name: "orders",
    status: "ok",
    updated: "12m ago",
    checks: [
      { status: "ok", label: "Freshness", detail: "12m ago, SLA 60m" },
      { status: "ok", label: "Row volume", detail: "+3% vs yesterday" },
      { status: "ok", label: "Null rate", detail: "0.2% in order_id" },
      { status: "ok", label: "Schema", detail: "unchanged" },
    ],
  },
  {
    id: "events_raw",
    name: "events_raw",
    status: "bad",
    updated: "3h 10m ago",
    checks: [
      { status: "bad", label: "Freshness", detail: "3h 10m ago, SLA 60m" },
      { status: "bad", label: "Row volume", detail: "−54% vs yesterday" },
      { status: "ok", label: "Null rate", detail: "1.1% in user_id" },
      { status: "ok", label: "Schema", detail: "unchanged" },
    ],
  },
  {
    id: "customers",
    name: "customers",
    status: "warn",
    updated: "34m ago",
    checks: [
      { status: "ok", label: "Freshness", detail: "34m ago, SLA 60m" },
      { status: "warn", label: "Row volume", detail: "−6% vs yesterday" },
      { status: "ok", label: "Null rate", detail: "0.4% in email" },
      { status: "ok", label: "Schema", detail: "unchanged" },
    ],
  },
  {
    id: "subscriptions",
    name: "subscriptions",
    status: "ok",
    updated: "8m ago",
    checks: [
      { status: "ok", label: "Freshness", detail: "8m ago, SLA 60m" },
      { status: "ok", label: "Row volume", detail: "+1% vs yesterday" },
      { status: "ok", label: "Null rate", detail: "0.0% in sub_id" },
      { status: "ok", label: "Schema", detail: "unchanged" },
    ],
  },
];

export default function DataQuality({
  theme = "dark",
  accent = { h: 41, s: 0.82, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [open, setOpen] = useState<string>("events_raw");
  const [fixed, setFixed] = useState(false);
  const [running, setRunning] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);

  const tables = TABLES.map((table) =>
    table.id === "events_raw" && fixed
      ? { ...table, status: "ok" as const, updated: "just now" }
      : table,
  );
  const passing = tables.filter((table) => table.status === "ok").length;
  const warnings = tables.filter((table) => table.status === "warn").length;
  const failing = tables.filter((table) => table.status === "bad").length;
  const tone = (status: Status) => (status === "ok" ? t.ok : status === "warn" ? t.warn : t.bad);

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
      <style>{`@keyframes pwSpin { to { transform: rotate(360deg) } }`}</style>
      {t.dark && (
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(120% 70% at 50% -20%, ${t.accent}14, transparent 55%), radial-gradient(80% 42% at 50% 120%, ${t.accent}18, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
            <ellipse cx="12" cy="6" rx="7" ry="3" />
            <path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6" />
            <path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Data health</span>
          <button
            type="button"
            onClick={() => {
              if (running) return;
              setRunning(true);
              timer.current = window.setTimeout(() => setRunning(false), 800);
            }}
            style={{
              marginLeft: "auto",
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              border: `1px solid ${t.line}`,
              background: t.raised,
              color: t.ink2,
              borderRadius: 8,
              padding: "4px 8px",
              font: "inherit",
              fontSize: 10.5,
              cursor: "pointer",
            }}
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: running ? "pwSpin .7s linear infinite" : "none" }} aria-hidden>
              <path d="M20 12a8 8 0 1 1-2.2-5.5" strokeLinecap="round" />
              <path d="M20 4v5h-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {running ? "Checking" : "Run checks"}
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 12 }}>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
            {Math.round((passing / (tables.length || 1)) * 100)}%
          </span>
          <span style={{ fontSize: 12.5, color: t.ink2 }}>tables passing</span>
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 6, fontSize: 11 }}>
          <span style={{ color: t.ok }}>● {passing} passing</span>
          <span style={{ color: t.warn }}>● {warnings} warning</span>
          <span style={{ color: t.bad }}>● {failing} failing</span>
        </div>

        <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 6 }}>
          {tables.map((table) => {
            const expanded = open === table.id;
            const color = tone(table.status);
            return (
              <div
                key={table.id}
                style={{
                  borderRadius: 12,
                  border: `1px solid ${expanded && table.status === "bad" ? `${t.bad}88` : t.line}`,
                  background: expanded ? t.raised : "transparent",
                  padding: "8px 10px",
                }}
              >
                <button
                  type="button"
                  onClick={() => setOpen(expanded ? "" : table.id)}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    border: 0,
                    background: "transparent",
                    color: t.ink,
                    font: "inherit",
                    padding: 0,
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <span style={{ width: 16, height: 16, borderRadius: 999, display: "grid", placeItems: "center", background: `${color}22`, color, fontSize: 10, fontWeight: 700, flexShrink: 0 }}>
                    {table.status === "ok" ? "✓" : table.status === "warn" ? "!" : "×"}
                  </span>
                  <span style={{ minWidth: 0 }}>
                    <span style={{ display: "block", fontFamily: MONO, fontSize: 12, fontWeight: 650 }}>{table.name}</span>
                    <span style={{ display: "block", fontSize: 10, color: table.status === "bad" ? t.bad : t.muted, marginTop: 1 }}>
                      updated {table.updated}
                    </span>
                  </span>
                  <span style={{ marginLeft: "auto", display: "flex", gap: 2, alignItems: "flex-end", height: 16 }}>
                    {Array.from({ length: 8 }, (_, i) => {
                      const hot = table.status === "bad" ? i > 4 : table.status === "warn" ? i > 5 : true;
                      return (
                        <span
                          key={i}
                          style={{
                            width: 3,
                            height: 6 + (i % 4) * 2,
                            borderRadius: 1,
                            background: hot ? (table.status === "bad" && i > 5 ? t.bad : t.accent) : t.lineStrong,
                            opacity: hot ? 0.45 + i * 0.07 : 0.5,
                          }}
                        />
                      );
                    })}
                  </span>
                </button>
                {expanded && (
                  <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 5 }}>
                    {(fixed && table.id === "events_raw"
                      ? table.checks.map((c) => ({ ...c, status: "ok" as const, detail: c.label === "Freshness" ? "backfill queued" : c.label === "Row volume" ? "catching up" : c.detail }))
                      : table.checks
                    ).map((check) => (
                      <div key={check.label} style={{ display: "grid", gridTemplateColumns: "10px 78px 1fr", gap: 6, alignItems: "baseline", fontSize: 11 }}>
                        <span style={{ color: tone(check.status) }}>●</span>
                        <span style={{ color: t.ink2 }}>{check.label}</span>
                        <span style={{ color: check.status === "ok" ? t.ink2 : tone(check.status), fontFamily: MONO, fontSize: 10.5 }}>{check.detail}</span>
                      </div>
                    ))}
                    {table.id === "events_raw" && !fixed && (
                      <button
                        type="button"
                        onClick={() => {
                          setFixed(true);
                          setOpen("");
                        }}
                        style={{
                          marginTop: 6,
                          border: 0,
                          borderRadius: 8,
                          background: t.accent,
                          color: t.dark ? "#141414" : "#ffffff",
                          font: "inherit",
                          fontSize: 12,
                          fontWeight: 650,
                          padding: "8px 10px",
                          cursor: "pointer",
                          boxShadow: t.accentGlow,
                        }}
                      >
                        Backfill the last 24 hours
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
