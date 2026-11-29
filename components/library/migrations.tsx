"use client";

// Migrations — single file, no dependencies besides React 18+.
// Copy this file into your app as components/migrations.tsx and render <Migrations />.

import { useEffect, useState } from "react";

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

type Env = "local" | "staging" | "production";
type Row = { id: string; name: string; risky: boolean; sql: string; status: "applied" | "pending" | "running" };

const BASE: Omit<Row, "status">[] = [
  { id: "0041", name: "create_teams", risky: false, sql: "CREATE TABLE teams (\n  id uuid PRIMARY KEY,\n  name text NOT NULL\n);" },
  { id: "0042", name: "add_team_id_to_users", risky: false, sql: "ALTER TABLE users\n  ADD COLUMN team_id uuid REFERENCES teams(id);" },
  { id: "0043", name: "backfill_team_ids", risky: false, sql: "UPDATE users AS u\nSET team_id = t.id\nFROM teams AS t\nWHERE u.org_id = t.org_id\n  AND u.team_id IS NULL;" },
  { id: "0044", name: "drop_legacy_groups", risky: true, sql: "DROP TABLE legacy_groups;" },
];

const APPLIED: Record<Env, number> = { local: 4, staging: 2, production: 1 };

function seed(env: Env): Row[] {
  const n = APPLIED[env];
  return BASE.map((row, i) => ({ ...row, status: i < n ? "applied" : "pending" }));
}

export default function Migrations({
  theme = "dark",
  accent = { h: 40, s: 0.84, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [env, setEnv] = useState<Env>("staging");
  const [rows, setRows] = useState<Row[]>(() => seed("staging"));
  const [open, setOpen] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [lock, setLock] = useState(false);
  const [queue, setQueue] = useState<string[]>([]);

  useEffect(() => {
    if (!lock || queue.length === 0) return;
    const [head, ...rest] = queue;
    const id = window.setTimeout(() => {
      setRows((prev) => prev.map((r) => (r.id === head ? { ...r, status: "applied" } : r)));
      setQueue(rest);
      if (rest.length === 0) setLock(false);
    }, 420);
    return () => window.clearTimeout(id);
  }, [lock, queue]);

  const applied = rows.filter((r) => r.status === "applied").length;
  const pending = rows.filter((r) => r.status !== "applied");
  const latest = [...rows].reverse().find((r) => r.status === "applied");

  function switchEnv(next: Env) {
    if (lock) return;
    setEnv(next);
    setRows(seed(next));
    setOpen(null);
    setConfirm(false);
  }

  function run() {
    if (lock) return;
    const risky = pending.some((r) => r.risky);
    if (risky && !confirm) {
      setConfirm(true);
      return;
    }
    setConfirm(false);
    const ids = pending.map((r) => r.id);
    if (ids.length === 0) return;
    setRows((prev) => prev.map((r) => (ids.includes(r.id) ? { ...r, status: "running" } : r)));
    setQueue(ids);
    setLock(true);
  }

  function rollback() {
    if (lock || !latest) return;
    setRows((prev) => prev.map((r) => (r.id === latest.id ? { ...r, status: "pending" } : r)));
    setConfirm(false);
  }

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 16,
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
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinejoin="round" aria-hidden>
            <path d="M12 3 4 7.5 12 12l8-4.5L12 3Z" />
            <path d="m4 12 8 4.5L20 12" />
            <path d="m4 16.5 8 4.5 8-4.5" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Migrations</span>
          <div style={{ marginLeft: "auto", display: "flex", gap: 1, padding: 2, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
            {(["local", "staging", "production"] as const).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={env === k}
                onClick={() => switchEnv(k)}
                style={{
                  border: 0,
                  borderRadius: 5,
                  padding: "3px 6px",
                  font: "inherit",
                  fontSize: 9.5,
                  cursor: "pointer",
                  background: env === k ? t.raised : "transparent",
                  color: env === k ? t.ink : t.muted,
                  boxShadow: env === k ? `0 1px 0 ${t.lineStrong}` : "none",
                }}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 14 }}>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{pending.length}</span>
          <span style={{ fontSize: 12, color: t.ink2 }}>pending on {env}</span>
        </div>
        <div style={{ fontFamily: MONO, fontSize: 10.5, color: t.muted, marginTop: 2 }}>
          {applied} of {rows.length} applied{lock ? " · schema lock" : ""}
        </div>

        <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 6 }}>
          {rows.map((row) => {
            const expanded = open === row.id;
            const riskyLook = row.risky && row.status !== "applied";
            return (
              <div key={row.id}>
                <button
                  type="button"
                  onClick={() => setOpen(expanded ? null : row.id)}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    textAlign: "left",
                    border: `1px solid ${riskyLook ? t.bad : t.line}`,
                    background: t.sunken,
                    color: t.ink,
                    borderRadius: 8,
                    padding: "7px 8px",
                    font: "inherit",
                    cursor: "pointer",
                  }}
                >
                  <span
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: 99,
                      boxSizing: "border-box",
                      display: "grid",
                      placeItems: "center",
                      background: row.status === "applied" ? t.ok : "transparent",
                      border: row.status === "applied" ? "none" : `1.5px solid ${t.muted}`,
                      color: "#102117",
                      fontSize: 9,
                      flex: "none",
                    }}
                  >
                    {row.status === "applied" ? "✓" : row.status === "running" ? "•" : ""}
                  </span>
                  <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted }}>{row.id}</span>
                  <span style={{ fontFamily: MONO, fontSize: 11, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{row.name}</span>
                  {row.risky && row.status !== "applied" && (
                    <span style={{ fontSize: 9, color: t.bad, border: `1px solid ${t.bad}`, borderRadius: 6, padding: "1px 4px" }}>Risky</span>
                  )}
                  <span style={{ fontFamily: MONO, fontSize: 10, color: row.status === "applied" ? t.ok : row.status === "running" ? t.accent : t.muted }}>{row.status}</span>
                  <span style={{ color: t.muted, fontSize: 10 }}>{expanded ? "▾" : "▸"}</span>
                </button>
                {expanded && (
                  <pre
                    style={{
                      margin: "4px 0 0",
                      padding: 8,
                      borderRadius: 8,
                      background: t.raised,
                      border: `1px solid ${t.line}`,
                      color: t.ink2,
                      fontFamily: MONO,
                      fontSize: 10,
                      lineHeight: 1.45,
                      whiteSpace: "pre-wrap",
                    }}
                  >
                    {row.sql}
                  </pre>
                )}
              </div>
            );
          })}
        </div>

        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <button
            type="button"
            onClick={rollback}
            disabled={!latest || lock}
            style={{
              flex: 1,
              border: `1px solid ${t.line}`,
              background: "transparent",
              color: !latest || lock ? t.muted : t.ink,
              borderRadius: 8,
              padding: "8px 8px",
              font: "inherit",
              fontSize: 11.5,
              cursor: !latest || lock ? "default" : "pointer",
            }}
          >
            ↺ Roll back {latest?.id ?? "—"}
          </button>
          <button
            type="button"
            onClick={run}
            disabled={pending.length === 0 || lock}
            style={{
              flex: 1.2,
              border: 0,
              borderRadius: 8,
              background: confirm ? t.warn : t.accent,
              color: "#141414",
              font: "inherit",
              fontSize: 11.5,
              fontWeight: 650,
              padding: "8px 8px",
              cursor: pending.length === 0 || lock ? "default" : "pointer",
              boxShadow: t.accentGlow,
              opacity: pending.length === 0 ? 0.45 : 1,
            }}
          >
            {lock ? "Schema lock…" : confirm ? "Confirm risky drop" : `▶ Run ${pending.length} pending`}
          </button>
        </div>
      </div>
    </div>
  );
}
