"use client";

// Editable Grid — single file, no dependencies besides React 18+.
// Copy this file into your app as components/editable-grid.tsx and render <EditableGrid />.

import { useState } from "react";
import type { KeyboardEvent } from "react";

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

const COLS: string[] = ["A", "B", "C", "D", "E"];
const COL_W: number[] = [80, 51, 51, 51, 51];

// editable data: columns A..D, rows 1..5. Column E and the final row are computed.
const INITIAL: string[][] = [
  ["Payroll", "84200", "84200", "86900", ""],
  ["Hosting", "6120", "6480", "7350", ""],
  ["Marketing", "12400", "18900", "15250", ""],
  ["Software", "3280", "3280", "3910", ""],
  ["Travel", "2150", "4720", "1980", ""],
];

const fmt = (n: number) => n.toLocaleString("en-US");

export default function EditableGrid({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [data, setData] = useState<string[][]>(INITIAL);
  const [sel, setSel] = useState<{ r: number; c: number }>({ r: 2, c: 2 });
  const [editing, setEditing] = useState(true);
  const [draft, setDraft] = useState("18900");

  const num = (v: string) => parseFloat(v) || 0;
  const rowTotal = (r: number) => num(data[r][1]) + num(data[r][2]) + num(data[r][3]);
  const colTotal = (c: number) => data.reduce((a, row) => a + num(row[c]), 0);
  const grand = data.reduce((a, _, r) => a + rowTotal(r), 0);
  const computed = (r: number, c: number): boolean => r === data.length || c === 4;

  const begin = (r: number, c: number) => {
    if (computed(r, c)) return;
    setSel({ r, c });
    setDraft(data[r][c]);
    setEditing(true);
  };
  const commit = () => {
    if (editing) {
      setData((d) => d.map((row, ri) => (ri === sel.r ? row.map((v, ci) => (ci === sel.c ? (ci === 0 ? draft : String(num(draft))) : v)) : row)));
    }
    setEditing(false);
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      commit();
      if (sel.r < data.length - 1) setSel({ r: sel.r + 1, c: sel.c });
    }
    if (e.key === "Escape") setEditing(false);
    if (e.key === "Tab") {
      e.preventDefault();
      commit();
      if (sel.c < 3) setSel({ r: sel.r, c: sel.c + 1 });
    }
  };

  const display = (r: number, c: number): string => {
    if (r === data.length) return c === 0 ? "Total" : c === 4 ? fmt(grand) : fmt(colTotal(c));
    if (c === 4) return fmt(rowTotal(r));
    if (c === 0) return data[r][c];
    return fmt(num(data[r][c]));
  };

  const cellRef = `${COLS[sel.c]}${sel.r + 1}`;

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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Budget 2026</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          USD · Enter to commit
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "center", marginTop: 12, height: 26, borderRadius: 6, border: `1px solid ${t.line}`, background: t.panel, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 10.5 }}>
        <span style={{ width: 38, textAlign: "center", color: t.accent, fontWeight: 600, borderRight: `1px solid ${t.line}`, lineHeight: "24px" }}>{cellRef}</span>
        <span style={{ padding: "0 8px", color: t.muted, fontStyle: "italic" }}>fx</span>
        <span style={{ color: t.ink2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>
          {editing ? draft : computed(sel.r, sel.c) ? "=SUM(…)" : data[sel.r][sel.c]}
        </span>
      </div>

      <div style={{ marginTop: 8, border: `1px solid ${t.line}`, borderRadius: 8, overflow: "hidden", fontSize: 11 }}>
        <div style={{ display: "flex", background: t.panel, borderBottom: `1px solid ${t.line}` }}>
          <div style={{ width: 24, flexShrink: 0 }} />
          {COLS.map((c, ci) => (
            <div
              key={c}
              style={{
                width: COL_W[ci],
                height: 22,
                display: "grid",
                placeItems: "center",
                borderLeft: `1px solid ${t.line}`,
                fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
                fontSize: 9.5,
                color: sel.c === ci ? t.accent : t.muted,
                fontWeight: sel.c === ci ? 700 : 400,
                background: sel.c === ci ? `${t.accent}14` : "transparent",
              }}
            >
              {c}
            </div>
          ))}
        </div>
        {Array.from({ length: data.length + 1 }, (_, r) => (
          <div key={r} style={{ display: "flex", borderBottom: r === data.length ? "none" : `1px solid ${t.line}`, background: r === data.length ? t.panel : "transparent" }}>
            <div
              style={{
                width: 24,
                flexShrink: 0,
                height: 26,
                display: "grid",
                placeItems: "center",
                background: sel.r === r ? `${t.accent}14` : t.panel,
                fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
                fontSize: 9.5,
                color: sel.r === r ? t.accent : t.muted,
                fontWeight: sel.r === r ? 700 : 400,
              }}
            >
              {r + 1}
            </div>
            {COLS.map((_, c) => {
              const isSel = sel.r === r && sel.c === c;
              const isEdit = isSel && editing;
              const calc = computed(r, c);
              return (
                <div
                  key={c}
                  role="gridcell"
                  aria-selected={isSel}
                  onClick={() => {
                    if (!isEdit) {
                      if (editing) commit();
                      setSel({ r, c });
                    }
                  }}
                  onDoubleClick={() => begin(r, c)}
                  style={{
                    position: "relative",
                    width: COL_W[c],
                    height: 26,
                    boxSizing: "border-box",
                    borderLeft: `1px solid ${t.line}`,
                    padding: "0 6px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: c === 0 ? "flex-start" : "flex-end",
                    fontFamily: c === 0 ? "inherit" : 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
                    fontSize: c === 0 ? 11 : 10,
                    fontVariantNumeric: "tabular-nums",
                    fontWeight: calc ? 600 : 400,
                    color: calc ? t.ink : t.ink2,
                    outline: isSel ? `2px solid ${t.accent}` : "none",
                    outlineOffset: -2,
                    background: isEdit ? t.bg : "transparent",
                    cursor: "cell",
                    zIndex: isSel ? 1 : 0,
                    overflow: "hidden",
                    whiteSpace: "nowrap",
                  }}
                >
                  {isEdit ? (
                    <input
                      autoFocus
                      aria-label={`Edit ${cellRef}`}
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={onKey}
                      onBlur={commit}
                      style={{
                        width: "100%",
                        border: "none",
                        outline: "none",
                        background: "transparent",
                        color: t.ink,
                        caretColor: t.accent,
                        textAlign: c === 0 ? "left" : "right",
                        fontFamily: "inherit",
                        fontSize: "inherit",
                        padding: 0,
                      }}
                    />
                  ) : (
                    display(r, c)
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div style={{ marginTop: 8, fontSize: 10.5, color: t.muted }}>Double-click a cell to edit. Totals update live.</div>
    </div>
  );
}
