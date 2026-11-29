"use client";

// Data Quality — single file, no dependencies besides React 18+.
// Copy this file into your app as components/data-quality.tsx and render <DataQuality />.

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

type Check = { id: string; kind: string; target: string; rule: string; pass: number; threshold: number; lastRun: string; rows: string };

const CHECKS: Check[] = [
  { id: "k1", kind: "Completeness", target: "orders.customer_id", rule: "not null", pass: 99.98, threshold: 99.5, lastRun: "6m ago", rows: "1,284,310 rows" },
  { id: "k2", kind: "Uniqueness", target: "users.email", rule: "no duplicates", pass: 99.4, threshold: 99.9, lastRun: "6m ago", rows: "412,806 rows" },
  { id: "k3", kind: "Freshness", target: "events.raw_stream", rule: "< 15 min lag", pass: 100, threshold: 99, lastRun: "1m ago", rows: "last event 38s ago" },
  { id: "k4", kind: "Validity", target: "invoices.currency", rule: "ISO 4217", pass: 97.2, threshold: 99, lastRun: "12m ago", rows: "88,412 rows" },
  { id: "k5", kind: "Consistency", target: "mrr_daily vs ledger", rule: "diff < 0.5%", pass: 99.7, threshold: 99, lastRun: "1h ago", rows: "30 days" },
];

export default function DataQuality({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [running, setRunning] = useState(false);
  const [ranAt, setRanAt] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>("k2");

  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => {
      setRunning(false);
      setRanAt("just now");
    }, 1100);
    return () => clearTimeout(id);
  }, [running]);

  const status = (c: Check) => (c.pass >= c.threshold ? "pass" : c.pass >= c.threshold - 1.5 ? "warn" : "fail");
  const color = (s: string) => (s === "pass" ? t.ok : s === "warn" ? t.warn : t.bad);
  const passing = CHECKS.filter((c) => status(c) === "pass").length;
  const score = CHECKS.reduce((a, c) => a + c.pass, 0) / (CHECKS.length || 1);

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, color: t.ink }}>Data quality · warehouse</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 4 }}>
            <span style={{ fontSize: 27, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{score.toFixed(1)}%</span>
            <span style={{ fontSize: 11.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
              {passing}/{CHECKS.length} checks passing
            </span>
          </div>
        </div>
        <button
          aria-label="Run all data quality checks"
          onClick={() => setRunning(true)}
          disabled={running}
          style={{
            marginLeft: "auto",
            border: `1px solid ${t.line}`,
            background: t.panel,
            color: t.ink2,
            borderRadius: 7,
            padding: "4px 10px",
            fontSize: 10.5,
            cursor: running ? "default" : "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <svg
            width={11}
            height={11}
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ animation: running ? "dqspin .8s linear infinite" : "none" }}
          >
            <path d="M16 10a6 6 0 1 1-2-4.5M16 3v4h-4" />
          </svg>
          {running ? "Running" : "Run now"}
        </button>
      </div>

      <div style={{ display: "grid", marginTop: 12 }}>
        {CHECKS.map((c) => {
          const s = status(c);
          const col = color(s);
          const isOpen = open === c.id;
          return (
            <div key={c.id} style={{ borderTop: `1px solid ${t.line}`, opacity: running ? 0.55 : 1, transition: "opacity .2s ease" }}>
              <button
                aria-label={`Toggle ${c.target} details`}
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : c.id)}
                style={{ all: "unset", boxSizing: "border-box", width: "100%", cursor: "pointer", padding: "9px 0 8px", display: "block" }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span
                    aria-hidden
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: 999,
                      background: `${col}1c`,
                      color: col,
                      display: "grid",
                      placeItems: "center",
                      flexShrink: 0,
                    }}
                  >
                    <svg width={9} height={9} viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                      {s === "pass" ? <path d="M2 5.2l2 2 4-4.4" /> : s === "warn" ? <path d="M5 2v3.6M5 7.9v.1" /> : <path d="M2.6 2.6l4.8 4.8M7.4 2.6L2.6 7.4" />}
                    </svg>
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 11.5, fontWeight: 550, color: t.ink }}>{c.kind}</div>
                    <div style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted, marginTop: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {c.target}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontFamily: MONO, fontSize: 12, fontWeight: 600, color: col, fontVariantNumeric: "tabular-nums" }}>{c.pass.toFixed(2)}%</div>
                    <div style={{ fontFamily: MONO, fontSize: 9, color: t.muted }}>{ranAt && !running ? ranAt : c.lastRun}</div>
                  </div>
                </div>
                <div style={{ position: "relative", height: 4, borderRadius: 999, background: t.panel, marginTop: 8, marginLeft: 24 }}>
                  <div style={{ width: `${c.pass}%`, height: "100%", borderRadius: 999, background: col, transition: "width .3s ease" }} />
                  <div style={{ position: "absolute", top: -2, bottom: -2, left: `${c.threshold}%`, width: 1.5, background: t.ink, opacity: 0.6 }} />
                </div>
              </button>
              {isOpen && (
                <div style={{ display: "flex", gap: 8, padding: "0 0 10px 24px", fontFamily: MONO, fontSize: 9.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
                  <span>rule: {c.rule}</span>
                  <span>·</span>
                  <span>min {c.threshold}%</span>
                  <span style={{ marginLeft: "auto" }}>{c.rows}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", marginTop: 4, paddingTop: 11, borderTop: `1px solid ${t.line}`, fontSize: 10.5, color: t.muted }}>
        <span>Scheduled every 15 min · alerts to #data-eng</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO }}>| = minimum</span>
      </div>
      <style>{`@keyframes dqspin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
