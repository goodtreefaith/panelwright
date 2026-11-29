"use client";

// Cron Builder — single file, no dependencies besides React 18+.
// Copy this file into your app as components/cron-builder.tsx and render <CronBuilder />.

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

type Preset = { label: string; expr: string };

const PRESETS: Preset[] = [
  { label: "Every 5 min", expr: "*/5 * * * *" },
  { label: "Hourly", expr: "0 * * * *" },
  { label: "Daily 9am", expr: "0 9 * * *" },
  { label: "Weekdays 6pm", expr: "0 18 * * 1-5" },
  { label: "Monthly", expr: "0 0 1 * *" },
];

const pad = (n: number) => String(n).padStart(2, "0");

function describe(expr: string): string | null {
  const p = expr.trim().split(/\s+/);
  if (p.length !== 5) return null;
  const [m, h, dom, , dow] = p;
  if (m.startsWith("*/") && h === "*") return `Every ${m.slice(2)} minutes`;
  if (m === "0" && h === "*") return "At the top of every hour";
  if (/^\d+$/.test(m) && /^\d+$/.test(h)) {
    const hh = Number(h);
    const suffix = hh >= 12 ? "PM" : "AM";
    const time = `${hh % 12 || 12}:${pad(Number(m))} ${suffix}`;
    if (dow === "1-5") return `At ${time}, Monday through Friday`;
    if (dom === "1") return `At ${time}, on day 1 of the month`;
    return `At ${time}, every day`;
  }
  return "Custom schedule";
}

function nextRuns(expr: string): string[] {
  const p = expr.trim().split(/\s+/);
  if (p.length !== 5) return [];
  const base = new Date(2026, 10, 29, 14, 7, 0);
  const out: string[] = [];
  const [m, h, dom, , dow] = p;
  const d = new Date(base);
  for (let i = 0; i < 60 * 24 * 62 && out.length < 3; i++) {
    d.setMinutes(d.getMinutes() + 1);
    const okMin = m === "*" || (m.startsWith("*/") ? d.getMinutes() % (Number(m.slice(2)) || 1) === 0 : d.getMinutes() === Number(m));
    const okHour = h === "*" || d.getHours() === Number(h);
    const okDom = dom === "*" || d.getDate() === Number(dom);
    const wd = d.getDay();
    const okDow = dow === "*" || (dow === "1-5" ? wd >= 1 && wd <= 5 : wd === Number(dow));
    if (okMin && okHour && okDom && okDow) {
      out.push(
        `${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][wd]} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getMonth()]} ${d.getDate()} · ${pad(d.getHours())}:${pad(d.getMinutes())}`
      );
    }
  }
  return out;
}

export default function CronBuilder({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [expr, setExpr] = useState("0 9 * * *");
  const text = describe(expr);
  const runs = text ? nextRuns(expr) : [];
  const parts = expr.trim().split(/\s+/);
  const names = ["minute", "hour", "day", "month", "weekday"];

  const label = { fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase" as const, fontFamily: MONO, color: t.muted };

  return (
    <div
      style={{
        width: 360,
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
      <div style={{ fontWeight: 600, fontSize: 13 }}>Schedule</div>

      <input
        aria-label="Cron expression"
        value={expr}
        onChange={(e) => setExpr(e.target.value)}
        spellCheck={false}
        style={{
          marginTop: 12,
          width: "100%",
          boxSizing: "border-box",
          background: theme === "dark" ? "#0e1214" : t.panel,
          border: `1px solid ${text ? t.line : t.bad}`,
          borderRadius: 8,
          padding: "10px 12px",
          fontFamily: MONO,
          fontSize: 16,
          letterSpacing: "0.08em",
          color: t.ink,
          outline: "none",
          textAlign: "center",
        }}
      />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 4, marginTop: 6 }}>
        {names.map((n, i) => (
          <span key={n} style={{ textAlign: "center", fontFamily: MONO, fontSize: 9, color: parts[i] ? t.muted : t.line }}>
            {n}
          </span>
        ))}
      </div>

      <div
        style={{
          marginTop: 12,
          padding: "9px 11px",
          borderRadius: 8,
          background: text ? `${t.accent}12` : `${t.bad}14`,
          color: text ? t.ink : t.bad,
          fontSize: 12.5,
          fontWeight: 500,
        }}
      >
        {text ?? "Invalid expression — expected 5 fields"}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 12 }}>
        {PRESETS.map((p) => {
          const on = p.expr === expr.trim();
          return (
            <button
              key={p.label}
              aria-label={`Use preset ${p.label}`}
              onClick={() => setExpr(p.expr)}
              style={{
                border: `1px solid ${on ? t.accent : t.line}`,
                background: on ? `${t.accent}18` : "transparent",
                color: on ? t.accent : t.ink2,
                borderRadius: 999,
                padding: "3px 9px",
                fontSize: 10.5,
                cursor: "pointer",
                fontFamily: SANS,
              }}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      <div style={{ ...label, marginTop: 16, marginBottom: 6 }}>Next 3 runs</div>
      <div style={{ display: "grid", gap: 0 }}>
        {(runs.length ? runs : ["—", "—", "—"]).map((r, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 0",
              borderTop: `1px solid ${t.line}`,
              fontFamily: MONO,
              fontSize: 11,
              color: i === 0 ? t.ink : t.ink2,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            <span style={{ width: 5, height: 5, borderRadius: 999, background: i === 0 ? t.accent : t.line }} />
            {r}
            <span style={{ marginLeft: "auto", fontSize: 9.5, color: t.muted }}>UTC+8</span>
          </div>
        ))}
      </div>
    </div>
  );
}
