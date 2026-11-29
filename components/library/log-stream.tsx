"use client";

// Log Stream — single file, no dependencies besides React 18+.
// Copy this file into your app as components/log-stream.tsx and render <LogStream />.

import { useEffect, useMemo, useState } from "react";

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

type Level = "debug" | "info" | "warn" | "error";
type Line = { id: number; ts: string; level: Level; svc: string; msg: string };

const POOL: { level: Level; svc: string; msg: string }[] = [
  { level: "info", svc: "api", msg: "GET /v1/chat 200 in 222ms" },
  { level: "info", svc: "worker", msg: "job sync-usage completed (4 rows)" },
  { level: "info", svc: "auth", msg: "deploy v2.8.8 healthy on 3/3 pods" },
  { level: "warn", svc: "billing", msg: "slow query on usage_daily (1917ms)" },
  { level: "warn", svc: "llm", msg: "retrying webhook delivery attempt=7" },
  { level: "debug", svc: "cache", msg: "evict key=sess:7f3a ttl=0" },
  { level: "info", svc: "api", msg: "POST /v1/embed 201 in 48ms" },
  { level: "error", svc: "worker", msg: "upstream 502 from vector-db (retrying)" },
  { level: "debug", svc: "llm", msg: "stream open model=sonnet ctx=8192" },
  { level: "info", svc: "billing", msg: "invoice 4419 finalized" },
];

const LEVEL_COLOR = (t: ReturnType<typeof kit>): Record<Level, string> => ({
  debug: t.muted,
  info: t.accent,
  warn: t.warn,
  error: t.bad,
});

function stamp(n: number) {
  const ms = 218 + n * 137;
  const s = 20 + Math.floor(ms / 1000);
  return `13:20:${String(s % 60).padStart(2, "0")}.${String(ms % 1000).padStart(3, "0")}`;
}

function makeLine(n: number): Line {
  const p = POOL[(n * 7 + (n % 3)) % POOL.length];
  return { id: n, ts: stamp(n), ...p };
}

export default function LogStream({
  theme = "dark",
  accent = { h: 193, s: 0.61, v: 0.84 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const colors = LEVEL_COLOR(t);
  const [lines, setLines] = useState<Line[]>(() => Array.from({ length: 20 }, (_, i) => makeLine(i)));
  const [paused, setPaused] = useState(false);
  const [query, setQuery] = useState("");
  const [off, setOff] = useState<Record<Level, boolean>>({ debug: false, info: false, warn: false, error: false });

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      setLines((ls) => [...ls.slice(-39), makeLine(ls[ls.length - 1].id + 1)]);
    }, 1100);
    return () => clearInterval(id);
  }, [paused]);

  const counts = useMemo(() => {
    const c: Record<Level, number> = { debug: 0, info: 0, warn: 0, error: 0 };
    lines.forEach((l) => (c[l.level] += 1));
    return c;
  }, [lines]);

  const q = query.trim().toLowerCase();
  const visible = lines.filter((l) => !off[l.level] && (!q || `${l.svc} ${l.msg}`.toLowerCase().includes(q)));
  const rows = visible.slice(-11);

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

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M3 6h12M3 12h8M3 18h6" />
          <circle cx="17" cy="15" r="3.5" />
          <path d="m20 18 2 2" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Log stream</span>
        <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 5, fontFamily: MONO, fontSize: 9.5, color: t.ink2 }}>
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: 3,
              background: paused ? t.muted : t.accent,
              boxShadow: paused ? "none" : t.accentGlow,
            }}
          />
          {paused ? "Paused" : "Live · 3/s"}
        </span>
      </div>

      <div style={{ position: "relative", display: "flex", gap: 6, marginTop: 12 }}>
        <label
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "0 9px",
            height: 28,
            borderRadius: 8,
            background: t.raised,
            border: `1px solid ${t.line}`,
          }}
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={t.muted} strokeWidth="2" strokeLinecap="round" aria-hidden>
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter lines"
            style={{ flex: 1, minWidth: 0, background: "transparent", border: 0, outline: 0, color: t.ink, font: "inherit", fontFamily: MONO, fontSize: 10 }}
          />
        </label>
        <button
          onClick={() => setPaused((p) => !p)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            height: 28,
            padding: "0 10px",
            borderRadius: 8,
            border: `1px solid ${t.line}`,
            background: t.raised,
            color: t.ink,
            fontFamily: SANS,
            fontSize: 10,
            fontWeight: 600,
            cursor: "pointer",
            boxShadow: `0 1px 0 ${t.lineStrong}`,
          }}
        >
          <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            {paused ? <path d="M6 4v16l14-8Z" /> : <path d="M6 4h4v16H6zM14 4h4v16h-4z" />}
          </svg>
          {paused ? "Resume" : "Pause"}
        </button>
      </div>

      <div style={{ position: "relative", display: "flex", gap: 5, marginTop: 8 }}>
        {(["debug", "info", "warn", "error"] as const).map((l) => (
          <button
            key={l}
            onClick={() => setOff((o) => ({ ...o, [l]: !o[l] }))}
            aria-pressed={!off[l]}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              padding: "3px 8px",
              borderRadius: 7,
              border: `1px solid ${t.line}`,
              background: off[l] ? "transparent" : t.raised,
              color: off[l] ? t.muted : t.ink2,
              fontFamily: MONO,
              fontSize: 9,
              cursor: "pointer",
              opacity: off[l] ? 0.55 : 1,
            }}
          >
            <span style={{ width: 2, height: 9, borderRadius: 1, background: colors[l] }} />
            <span style={{ textTransform: "capitalize", fontWeight: 600 }}>{l}</span>
            <span style={{ color: t.muted, fontVariantNumeric: "tabular-nums" }}>{counts[l]}</span>
          </button>
        ))}
      </div>

      <div
        style={{
          position: "relative",
          marginTop: 10,
          height: 188,
          overflow: "hidden",
          background: t.sunken,
          border: `1px solid ${t.line}`,
          borderRadius: 12,
          padding: "8px 10px",
          boxShadow: t.dark ? "inset 0 1px 0 rgba(255,255,255,0.03)" : "none",
          WebkitMaskImage: "linear-gradient(180deg, #000 82%, transparent)",
          maskImage: "linear-gradient(180deg, #000 82%, transparent)",
          fontFamily: MONO,
          fontSize: 9.5,
        }}
      >
        {rows.length === 0 && <div style={{ color: t.muted, paddingTop: 6 }}>No lines match.</div>}
        {rows.map((l, i) => (
          <div
            key={l.id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 7,
              height: 16.5,
              whiteSpace: "nowrap",
              opacity: i === 0 && rows.length > 10 ? 0.5 : 1,
            }}
          >
            <span style={{ color: t.muted, fontVariantNumeric: "tabular-nums" }}>{l.ts}</span>
            <span style={{ width: 2, height: 10, borderRadius: 1, background: colors[l.level] }} />
            <span style={{ color: t.accent }}>{l.svc}</span>
            <span style={{ color: l.level === "error" ? t.bad : t.ink, overflow: "hidden", textOverflow: "ellipsis" }}>{l.msg}</span>
          </div>
        ))}
      </div>

      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", marginTop: 10, fontFamily: MONO, fontSize: 9, color: t.muted }}>
        <span>
          {visible.length} of {lines.length} lines
        </span>
        <span style={{ color: counts.error ? t.bad : t.muted }}>{counts.error} errors</span>
      </div>
    </div>
  );
}
