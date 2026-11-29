"use client";

// SQL Runner — single file, no dependencies besides React 18+.
// Copy this file into your app as components/sql-runner.tsx and render <SqlRunner />.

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

type Tok = { text: string; kind: "kw" | "fn" | "str" | "num" | "id" | "op" };

const QUERY: Tok[][] = [
  [{ text: "SELECT", kind: "kw" }, { text: " plan, ", kind: "id" }, { text: "COUNT", kind: "fn" }, { text: "(*) ", kind: "op" }, { text: "AS", kind: "kw" }, { text: " orgs,", kind: "id" }],
  [{ text: "       ", kind: "id" }, { text: "SUM", kind: "fn" }, { text: "(mrr) ", kind: "op" }, { text: "AS", kind: "kw" }, { text: " mrr", kind: "id" }],
  [{ text: "FROM", kind: "kw" }, { text: " subscriptions", kind: "id" }],
  [{ text: "WHERE", kind: "kw" }, { text: " status = ", kind: "id" }, { text: "'active'", kind: "str" }],
  [{ text: "GROUP BY", kind: "kw" }, { text: " plan ", kind: "id" }, { text: "ORDER BY", kind: "kw" }, { text: " mrr ", kind: "id" }, { text: "DESC", kind: "kw" }, { text: " ", kind: "id" }, { text: "LIMIT", kind: "kw" }, { text: " ", kind: "id" }, { text: "4", kind: "num" }, { text: ";", kind: "op" }],
];

const COLS = ["plan", "orgs", "mrr"];
const ROWS: (string | number)[][] = [
  ["enterprise", 38, 91200],
  ["business", 214, 64180],
  ["team", 1096, 43840],
  ["starter", 2410, 12050],
];

export default function SqlRunner({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [state, setState] = useState<"done" | "running">("done");
  const [runs, setRuns] = useState(1);

  useEffect(() => {
    if (state !== "running") return;
    const id = setTimeout(() => {
      setState("done");
      setRuns((r) => r + 1);
    }, 700);
    return () => clearTimeout(id);
  }, [state]);

  const kindColor = (k: Tok["kind"]) =>
    k === "kw" ? t.accent : k === "fn" ? t.warn : k === "str" ? t.ok : k === "num" ? t.bad : k === "op" ? t.muted : t.ink2;

  const dark = theme === "dark" ? "#0e1214" : t.panel;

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
        <span style={{ fontWeight: 600, fontSize: 13 }}>Query</span>
        <span style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted, border: `1px solid ${t.line}`, borderRadius: 4, padding: "1px 5px" }}>
          analytics · read-only
        </span>
        <button
          aria-label="Run query"
          onClick={() => setState("running")}
          disabled={state === "running"}
          style={{
            marginLeft: "auto",
            display: "flex",
            alignItems: "center",
            gap: 5,
            border: "none",
            background: t.accent,
            color: theme === "dark" ? "#111517" : "#ffffff",
            borderRadius: 6,
            padding: "4px 10px",
            fontSize: 11,
            fontWeight: 600,
            cursor: state === "running" ? "default" : "pointer",
            opacity: state === "running" ? 0.6 : 1,
            fontFamily: SANS,
          }}
        >
          <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor">
            <path d="M6 4l14 8-14 8z" />
          </svg>
          {state === "running" ? "Running" : "Run"}
        </button>
      </div>

      <div style={{ background: dark, padding: "10px 0", fontFamily: MONO, fontSize: 11, lineHeight: 1.8, borderBottom: `1px solid ${t.line}` }}>
        {QUERY.map((line, i) => (
          <div key={i} style={{ display: "flex", whiteSpace: "pre" }}>
            <span style={{ width: 30, textAlign: "right", paddingRight: 12, color: t.muted, opacity: 0.7, fontVariantNumeric: "tabular-nums", flexShrink: 0 }}>{i + 1}</span>
            <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
              {line.map((tk, k) => (
                <span key={k} style={{ color: kindColor(tk.kind), fontWeight: tk.kind === "kw" ? 600 : 400 }}>
                  {tk.text}
                </span>
              ))}
            </span>
          </div>
        ))}
      </div>

      <div style={{ opacity: state === "running" ? 0.4 : 1, transition: "opacity .15s" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr", gap: 8, padding: "8px 16px", background: t.panel }}>
          {COLS.map((c, i) => (
            <span
              key={c}
              style={{
                fontSize: 10,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                fontFamily: MONO,
                color: t.muted,
                textAlign: i === 0 ? "left" : "right",
              }}
            >
              {c}
            </span>
          ))}
        </div>
        {ROWS.map((r, i) => (
          <div
            key={i}
            style={{
              display: "grid",
              gridTemplateColumns: "1.4fr 1fr 1fr",
              gap: 8,
              padding: "8px 16px",
              borderTop: `1px solid ${t.line}`,
              fontFamily: MONO,
              fontSize: 11,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            <span style={{ color: t.ink }}>{r[0]}</span>
            <span style={{ textAlign: "right", color: t.ink2 }}>{Number(r[1]).toLocaleString("en-US")}</span>
            <span style={{ textAlign: "right", color: t.ink }}>${Number(r[2]).toLocaleString("en-US")}</span>
          </div>
        ))}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "8px 16px",
          borderTop: `1px solid ${t.line}`,
          fontFamily: MONO,
          fontSize: 10,
          color: t.muted,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        <span style={{ width: 6, height: 6, borderRadius: 999, background: state === "running" ? t.accent : t.ok }} />
        <span>{state === "running" ? "executing…" : "4 rows"}</span>
        <span style={{ marginLeft: "auto" }}>{state === "running" ? "" : `${38 + runs} ms · run #${runs}`}</span>
      </div>
    </div>
  );
}
