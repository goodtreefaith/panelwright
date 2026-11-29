"use client";

// Report Builder — single file, no dependencies besides React 18+.
// Copy this file into your app as components/report-builder.tsx and render <ReportBuilder />.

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

const METRICS = [
  { id: "revenue", label: "Revenue" },
  { id: "sessions", label: "Sessions" },
  { id: "signups", label: "Signups" },
  { id: "conversion", label: "Conversion" },
  { id: "churn", label: "Churn" },
] as const;

type MetricId = (typeof METRICS)[number]["id"];
type RangeKey = "7d" | "30d" | "90d" | "YTD";
type GroupKey = "Day" | "Week" | "Month";
type FormatKey = "CSV" | "XLSX" | "PDF";

const RANGES: RangeKey[] = ["7d", "30d", "90d", "YTD"];
const GROUPS: GroupKey[] = ["Day", "Week", "Month"];
const FORMATS: FormatKey[] = ["CSV", "XLSX", "PDF"];

const WEEK_30: Record<MetricId, number[]> = {
  revenue: [18200, 18900, 19600, 20300, 21100],
  sessions: [8400, 8700, 9000, 9400, 9700],
  signups: [212, 221, 230, 241, 248],
  conversion: [2.5, 2.5, 2.6, 2.6, 2.6],
  churn: [3.4, 3.2, 3.1, 2.9, 2.8],
};

function periodCount(range: RangeKey, group: GroupKey) {
  const days = range === "7d" ? 7 : range === "30d" ? 30 : range === "90d" ? 90 : 333;
  if (group === "Day") return days;
  if (group === "Week") return Math.ceil(days / 7);
  return Math.ceil(days / 30);
}

function valueAt(id: MetricId, i: number, n: number, range: RangeKey, group: GroupKey) {
  if (range === "30d" && group === "Week") return WEEK_30[id][i] ?? WEEK_30[id][WEEK_30[id].length - 1];
  const t = n <= 1 ? 0.4 : i / (n - 1);
  if (id === "revenue") return Math.round(16400 + t * 5200 + (i % 3) * 220);
  if (id === "sessions") return Math.round(2100 + t * 6400 + (i % 4) * 90);
  if (id === "signups") return Math.round(28 + t * 40 + (i % 2) * 3);
  if (id === "conversion") return Math.round((2.1 + t * 0.9) * 10) / 10;
  return Math.round((4.1 - t * 0.8) * 10) / 10;
}

function formatCell(id: MetricId, n: number) {
  if (id === "revenue") {
    const k = n / 1000;
    return `$${k.toFixed(1)}k`;
  }
  if (id === "sessions") {
    if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
    return n.toLocaleString();
  }
  if (id === "signups") return Math.round(n).toLocaleString();
  return `${n.toFixed(1)}%`;
}

export default function ReportBuilder({
  theme = "dark",
  accent = { h: 222, s: 0.68, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [picked, setPicked] = useState<MetricId[]>(["revenue", "sessions", "signups"]);
  const [range, setRange] = useState<RangeKey>("30d");
  const [group, setGroup] = useState<GroupKey>("Week");
  const [format, setFormat] = useState<FormatKey>("CSV");
  const [weekly, setWeekly] = useState(true);
  const [exported, setExported] = useState(false);

  const rows = periodCount(range, group);
  const cols = picked.length + 1;
  const preview = Math.min(rows, 5);
  const prefix = group === "Day" ? "D" : group === "Week" ? "W" : "M";

  function toggle(id: MetricId) {
    setExported(false);
    setPicked((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  }

  function earlier(id: MetricId) {
    setPicked((cur) => {
      const i = cur.indexOf(id);
      if (i <= 0) return cur;
      const next = cur.slice();
      const item = next[i];
      if (!item) return cur;
      next.splice(i, 1);
      next.splice(i - 1, 0, item);
      return next;
    });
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
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" />
          <path d="M14 3v5h5M8 13h8M8 17h5" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>New report</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
          {group === "Day" ? "DAILY" : group === "Week" ? "WEEKLY" : "MONTHLY"} ROWS
        </span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 6, marginTop: 12 }}>
        <span style={{ fontSize: 26, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{rows}</span>
        <span style={{ fontSize: 12, color: t.ink2 }}>
          rows × {cols} column{cols === 1 ? "" : "s"}
        </span>
      </div>

      <div style={{ position: "relative", marginTop: 12, fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
        METRICS
      </div>
      <div style={{ position: "relative", display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6 }}>
        {METRICS.map((m) => {
          const order = picked.indexOf(m.id);
          const on = order >= 0;
          return (
            <span
              key={m.id}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                padding: "3px 8px 3px 4px",
                borderRadius: 8,
                border: `1px solid ${on ? t.accent : t.line}`,
                background: on ? t.accentSoft : "transparent",
                color: on ? t.ink : t.ink2,
                fontSize: 11,
              }}
            >
              {on && (
                <button
                  type="button"
                  aria-label={`Move ${m.label} earlier`}
                  onClick={() => earlier(m.id)}
                  style={{
                    border: 0,
                    background: "transparent",
                    color: t.accent,
                    cursor: order === 0 ? "default" : "pointer",
                    font: "inherit",
                    fontSize: 11,
                    padding: 0,
                    opacity: order === 0 ? 0.35 : 1,
                  }}
                >
                  ‹ {order + 1}
                </button>
              )}
              <button
                type="button"
                onClick={() => toggle(m.id)}
                style={{
                  border: 0,
                  background: "transparent",
                  color: "inherit",
                  font: "inherit",
                  fontSize: 11,
                  cursor: "pointer",
                  padding: 0,
                }}
              >
                {m.label}
              </button>
            </span>
          );
        })}
      </div>

      <div style={{ position: "relative", marginTop: 12, fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
        RANGE
      </div>
      <div style={{ position: "relative", display: "flex", gap: 12, marginTop: 4 }}>
        {RANGES.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => {
              setRange(r);
              setExported(false);
            }}
            style={{
              border: 0,
              background: "transparent",
              font: "inherit",
              fontSize: 12,
              cursor: "pointer",
              padding: "2px 0",
              color: range === r ? t.accent : t.muted,
              boxShadow: range === r ? `inset 0 -1px 0 ${t.accent}` : "none",
              fontWeight: range === r ? 650 : 500,
            }}
          >
            {r}
          </button>
        ))}
      </div>

      <div style={{ position: "relative", marginTop: 10, fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
        GROUP
      </div>
      <div style={{ position: "relative", display: "flex", gap: 12, marginTop: 4 }}>
        {GROUPS.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => {
              setGroup(g);
              setExported(false);
            }}
            style={{
              border: 0,
              background: "transparent",
              font: "inherit",
              fontSize: 12,
              cursor: "pointer",
              padding: "2px 0",
              color: group === g ? t.ink : t.muted,
              fontWeight: group === g ? 650 : 500,
            }}
          >
            {g}
          </button>
        ))}
      </div>

      <div
        style={{
          position: "relative",
          marginTop: 12,
          border: `1px solid ${t.line}`,
          borderRadius: 10,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `64px repeat(${Math.max(picked.length, 1)}, 1fr)`,
            gap: 4,
            padding: "6px 8px",
            background: t.sunken,
            fontFamily: MONO,
            fontSize: 9,
            letterSpacing: "0.06em",
            color: t.muted,
            textTransform: "lowercase",
          }}
        >
          <span>{group.toLowerCase()}</span>
          {picked.length === 0 ? <span>pick a metric</span> : picked.map((id) => <span key={id}>{id}</span>)}
        </div>
        {Array.from({ length: preview }, (_, i) => (
          <div
            key={i}
            style={{
              display: "grid",
              gridTemplateColumns: `64px repeat(${Math.max(picked.length, 1)}, 1fr)`,
              gap: 4,
              padding: "5px 8px",
              borderTop: `1px solid ${t.line}`,
              fontFamily: MONO,
              fontSize: 10.5,
              fontVariantNumeric: "tabular-nums",
              color: t.ink2,
            }}
          >
            <span style={{ color: t.ink }}>{prefix}{i + 1}</span>
            {picked.length === 0 ? (
              <span style={{ color: t.muted }}>—</span>
            ) : (
              picked.map((id) => (
                <span key={id}>{formatCell(id, valueAt(id, i, rows, range, group))}</span>
              ))
            )}
          </div>
        ))}
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8, marginTop: 12 }}>
        {FORMATS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => {
              setFormat(f);
              setExported(false);
            }}
            style={{
              border: 0,
              borderRadius: 6,
              padding: "4px 8px",
              font: "inherit",
              fontSize: 10.5,
              fontWeight: 650,
              cursor: "pointer",
              background: format === f ? t.accent : "transparent",
              color: format === f ? "#101010" : t.muted,
            }}
          >
            {f}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={weekly}
          onClick={() => setWeekly((v) => !v)}
          style={{
            marginLeft: "auto",
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            border: 0,
            background: "transparent",
            color: t.ink2,
            font: "inherit",
            fontSize: 11,
            cursor: "pointer",
            padding: 0,
          }}
        >
          <span
            style={{
              width: 28,
              height: 16,
              borderRadius: 99,
              background: weekly ? t.accent : t.raised,
              border: `1px solid ${t.line}`,
              position: "relative",
              display: "inline-block",
            }}
          >
            <span
              style={{
                position: "absolute",
                top: 1,
                left: weekly ? 12 : 1,
                width: 12,
                height: 12,
                borderRadius: 99,
                background: "#f5f5f4",
              }}
            />
          </span>
          Weekly email
        </button>
      </div>

      <button
        type="button"
        disabled={picked.length === 0}
        onClick={() => setExported(true)}
        style={{
          position: "relative",
          marginTop: 12,
          width: "100%",
          border: 0,
          borderRadius: 8,
          padding: "10px 12px",
          background: picked.length === 0 ? t.raised : t.accent,
          color: picked.length === 0 ? t.muted : "#101010",
          font: "inherit",
          fontSize: 13,
          fontWeight: 650,
          cursor: picked.length === 0 ? "default" : "pointer",
          boxShadow: picked.length === 0 ? "none" : t.accentGlow,
        }}
      >
        {exported ? `Exported ${format}` : `Export ${format}`}
      </button>
    </div>
  );
}
