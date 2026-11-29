"use client";

// Migrations — single file, no dependencies besides React 18+.
// Copy this file into your app as components/migrations.tsx and render <Migrations />.

import { useEffect, useState } from "react";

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

type Mig = { id: string; name: string; at: string; sum: string };

const MIGS: Mig[] = [
  { id: "0041", name: "create_webhooks_table", at: "2026-02-03 09:12", sum: "a91f3c2e" },
  { id: "0042", name: "add_org_id_to_events", at: "2026-02-19 16:40", sum: "5be07d41" },
  { id: "0043", name: "index_events_created_at", at: "2026-03-07 11:05", sum: "c3d82a90" },
  { id: "0044", name: "add_retry_count_column", at: "2026-03-14 14:22", sum: "7f10e6b8" },
  { id: "0045", name: "backfill_delivery_status", at: "—", sum: "e2a49d07" },
  { id: "0046", name: "drop_legacy_callbacks", at: "—", sum: "18c5fb63" },
];

export default function Migrations({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [applied, setApplied] = useState(4);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setApplied((a) => {
        if (a >= MIGS.length) {
          setRunning(false);
          return a;
        }
        return a + 1;
      });
    }, 900);
    return () => clearInterval(id);
  }, [running]);

  const pending = MIGS.length - applied;
  const current = running && applied < MIGS.length ? applied : -1;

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
        <span style={{ fontWeight: 600, fontSize: 13 }}>Migrations</span>
        <span style={{ fontFamily: MONO, fontSize: 10.5, color: pending ? t.warn : t.ok, fontVariantNumeric: "tabular-nums" }}>
          {pending ? `${pending} pending` : "up to date"}
        </span>
        <button
          aria-label="Run pending migrations"
          disabled={pending === 0 || running}
          onClick={() => setRunning(true)}
          style={{
            marginLeft: "auto",
            border: "none",
            background: pending && !running ? t.accent : t.panel,
            color: pending && !running ? (theme === "dark" ? "#111517" : "#ffffff") : t.muted,
            borderRadius: 6,
            padding: "4px 10px",
            fontSize: 11,
            fontWeight: 600,
            cursor: pending && !running ? "pointer" : "not-allowed",
            fontFamily: SANS,
          }}
        >
          {running ? "Running…" : "Run pending"}
        </button>
      </div>

      {MIGS.map((m, i) => {
        const done = i < applied;
        const active = i === current;
        const c = done ? t.ok : active ? t.accent : t.warn;
        return (
          <div
            key={m.id}
            style={{
              display: "grid",
              gridTemplateColumns: "16px 1fr auto",
              alignItems: "center",
              gap: 10,
              padding: "10px 16px",
              borderTop: i === 0 ? "none" : `1px solid ${t.line}`,
              background: active ? `${t.accent}0d` : "transparent",
            }}
          >
            <span
              style={{
                width: 14,
                height: 14,
                borderRadius: 999,
                border: `1.5px solid ${c}`,
                background: done ? c : "transparent",
                display: "grid",
                placeItems: "center",
                animation: active ? "mg 1s ease-in-out infinite" : "none",
              }}
            >
              {done && (
                <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke={t.bg} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m20 6-11 11-5-5" />
                </svg>
              )}
            </span>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontFamily: MONO, fontSize: 11, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: done ? t.ink : t.ink2 }}>
                <span style={{ color: t.muted, fontWeight: 400 }}>{m.id}_</span>
                {m.name}
              </div>
              <div style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted, marginTop: 2, fontVariantNumeric: "tabular-nums" }}>
                {done ? `applied ${m.at}` : active ? "applying…" : "not applied"}
              </div>
            </div>
            <span style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted, border: `1px solid ${t.line}`, borderRadius: 4, padding: "1px 5px" }}>{m.sum}</span>
          </div>
        );
      })}

      <style>{`@keyframes mg{0%,100%{opacity:1}50%{opacity:.35}}`}</style>
    </div>
  );
}
