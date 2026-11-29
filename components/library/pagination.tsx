"use client";

// Pagination — single file, no dependencies besides React 18+.
// Copy this file into your app as components/pagination.tsx and render <Pagination />.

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

const TOTAL_ITEMS = 1284;
const SIZES: number[] = [10, 25, 50, 100];

function pageList(cur: number, total: number): (number | "gap-l" | "gap-r")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const out: (number | "gap-l" | "gap-r")[] = [1];
  const s = Math.max(2, Math.min(cur - 1, total - 4));
  const e = Math.min(total - 1, Math.max(cur + 1, 5));
  if (s > 2) out.push("gap-l");
  for (let p = s; p <= e; p++) out.push(p);
  if (e < total - 1) out.push("gap-r");
  out.push(total);
  return out;
}

export default function Pagination({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [page, setPage] = useState(6);
  const [size, setSize] = useState(25);

  const pages = Math.max(1, Math.ceil(TOTAL_ITEMS / size));
  const cur = Math.min(page, pages);
  const from = (cur - 1) * size + 1;
  const to = Math.min(cur * size, TOTAL_ITEMS);

  const btn = (active: boolean, disabled = false) => ({
    minWidth: 30,
    height: 30,
    padding: "0 8px",
    borderRadius: 8,
    border: `1px solid ${active ? t.accent : "transparent"}`,
    background: active ? t.accent : "transparent",
    color: active ? t.bg : disabled ? t.line : t.ink2,
    fontSize: 12,
    fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
    fontVariantNumeric: "tabular-nums" as const,
    cursor: disabled ? "default" : "pointer",
    display: "grid",
    placeItems: "center",
    fontWeight: active ? 600 : 400,
  });

  const arrow = (dir: "l" | "r") => (
    <svg width="12" height="12" viewBox="0 0 12 12">
      <path d={dir === "l" ? "M7.5 2.5 L4 6 L7.5 9.5" : "M4.5 2.5 L8 6 L4.5 9.5"} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );

  return (
    <div
      style={{
        width: 344,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>Invoices</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontVariantNumeric: "tabular-nums" }}>
          {from.toLocaleString()}–{to.toLocaleString()} of {TOTAL_ITEMS.toLocaleString()}
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 2, marginTop: 14, justifyContent: "center" }}>
        <button aria-label="Previous page" disabled={cur === 1} onClick={() => setPage(cur - 1)} style={{ ...btn(false, cur === 1), border: `1px solid ${t.line}`, marginRight: 4 }}>
          {arrow("l")}
        </button>
        {pageList(cur, pages).map((p) =>
          typeof p === "number" ? (
            <button key={p} aria-label={`Page ${p}`} aria-current={p === cur ? "page" : undefined} onClick={() => setPage(p)} style={btn(p === cur)}>
              {p}
            </button>
          ) : (
            <span key={p} style={{ width: 22, textAlign: "center", color: t.muted, fontSize: 12, letterSpacing: 1 }}>
              …
            </span>
          ),
        )}
        <button aria-label="Next page" disabled={cur === pages} onClick={() => setPage(cur + 1)} style={{ ...btn(false, cur === pages), border: `1px solid ${t.line}`, marginLeft: 4 }}>
          {arrow("r")}
        </button>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 14, paddingTop: 12, borderTop: `1px solid ${t.line}` }}>
        <label htmlFor="pagination-size" style={{ fontSize: 11.5, color: t.muted }}>
          Rows per page
        </label>
        <div style={{ position: "relative" }}>
          <select
            id="pagination-size"
            aria-label="Rows per page"
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            style={{
              appearance: "none",
              height: 28,
              padding: "0 24px 0 10px",
              borderRadius: 8,
              border: `1px solid ${t.line}`,
              background: t.panel,
              color: t.ink,
              fontSize: 11.5,
              fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
              cursor: "pointer",
            }}
          >
            {SIZES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <svg width="10" height="10" viewBox="0 0 10 10" style={{ position: "absolute", right: 8, top: 9, pointerEvents: "none", color: t.muted }}>
            <path d="M2 3.8 L5 6.8 L8 3.8" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <span style={{ marginLeft: "auto", fontSize: 10.5, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontVariantNumeric: "tabular-nums" }}>
          page {cur} / {pages}
        </span>
      </div>
    </div>
  );
}
