"use client";

// Kanban Board — single file, no dependencies besides React 18+.
// Copy this file into your app as components/kanban-board.tsx and render <KanbanBoard />.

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

type Col = "todo" | "doing" | "done";
type Card = { id: number; title: string; tag: string; tagColor: string; who: string; whoColor: string; col: Col };

const COLS: { key: Col; label: string; dot: string }[] = [
  { key: "todo", label: "To do", dot: "#6f7c82" },
  { key: "doing", label: "In progress", dot: "#0a6c86" },
  { key: "done", label: "Done", dot: "#1b7f4c" },
];

const INITIAL: Card[] = [
  { id: 1, title: "Audit onboarding emails", tag: "Growth", tagColor: "#9a6200", who: "MK", whoColor: "#0a6c86", col: "todo" },
  { id: 2, title: "Invoice PDF export", tag: "Billing", tagColor: "#3f9aa8", who: "JT", whoColor: "#1b7f4c", col: "todo" },
  { id: 3, title: "Fix SSO redirect loop", tag: "Bug", tagColor: "#b8322a", who: "AS", whoColor: "#c2611f", col: "doing" },
  { id: 4, title: "Dark mode tokens", tag: "Design", tagColor: "#c2611f", who: "LR", whoColor: "#b8322a", col: "doing" },
  { id: 5, title: "Rate-limit API v2", tag: "Platform", tagColor: "#0a6c86", who: "PN", whoColor: "#3f9aa8", col: "done" },
];

export default function KanbanBoard({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [cards, setCards] = useState<Card[]>(INITIAL);
  const [dragId, setDragId] = useState<number | null>(null);
  const [overCol, setOverCol] = useState<Col | null>(null);

  const move = (id: number, col: Col) => setCards((p) => p.map((c) => (c.id === id ? { ...c, col } : c)));
  const order: Col[] = ["todo", "doing", "done"];
  const done = cards.filter((c) => c.col === "done").length;

  return (
    <div
      style={{
        width: 380,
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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Sprint 48</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
          {done}/{cards.length} shipped
        </span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginTop: 12 }}>
        {COLS.map((col) => {
          const list = cards.filter((c) => c.col === col.key);
          const hot = overCol === col.key && dragId !== null;
          return (
            <div
              key={col.key}
              onDragOver={(e) => {
                e.preventDefault();
                setOverCol(col.key);
              }}
              onDragLeave={() => setOverCol((c) => (c === col.key ? null : c))}
              onDrop={(e) => {
                e.preventDefault();
                if (dragId !== null) move(dragId, col.key);
                setDragId(null);
                setOverCol(null);
              }}
              style={{
                background: t.panel,
                borderRadius: 10,
                padding: 6,
                minHeight: 210,
                minWidth: 0,
                outline: hot ? `1.5px dashed ${t.accent}` : "1.5px dashed transparent",
                outlineOffset: -2,
                transition: "outline-color 0.12s ease",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 4px 8px" }}>
                <span style={{ width: 7, height: 7, borderRadius: 999, background: col.dot }} />
                <span style={{ fontSize: 10.5, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{col.label}</span>
                <span style={{ marginLeft: "auto", fontSize: 9.5, fontFamily: MONO, color: t.muted, background: t.bg, border: `1px solid ${t.line}`, borderRadius: 999, padding: "0 6px", fontVariantNumeric: "tabular-nums" }}>
                  {list.length}
                </span>
              </div>

              <div style={{ display: "grid", gap: 6 }}>
                {list.map((c) => {
                  const idx = order.indexOf(c.col);
                  const nextCol = order[idx + 1];
                  return (
                    <div
                      key={c.id}
                      draggable
                      onDragStart={() => setDragId(c.id)}
                      onDragEnd={() => {
                        setDragId(null);
                        setOverCol(null);
                      }}
                      style={{
                        background: t.bg,
                        border: `1px solid ${t.line}`,
                        borderRadius: 8,
                        padding: "8px 8px 7px",
                        cursor: "grab",
                        opacity: dragId === c.id ? 0.4 : 1,
                        boxShadow: "0 1px 2px rgba(0,0,0,.05)",
                      }}
                    >
                      <span
                        style={{
                          display: "inline-block",
                          fontSize: 8.5,
                          fontFamily: MONO,
                          letterSpacing: "0.04em",
                          color: c.tagColor,
                          background: t.panel,
                          border: `1px solid ${t.line}`,
                          borderRadius: 4,
                          padding: "0 5px",
                          lineHeight: "14px",
                        }}
                      >
                        {c.tag}
                      </span>
                      <div style={{ fontSize: 11, lineHeight: 1.35, marginTop: 5, color: c.col === "done" ? t.muted : t.ink, textDecoration: c.col === "done" ? "line-through" : "none" }}>
                        {c.title}
                      </div>
                      <div style={{ display: "flex", alignItems: "center", marginTop: 7 }}>
                        <span style={{ width: 18, height: 18, borderRadius: 999, background: c.whoColor, color: "#fff", fontSize: 8, fontFamily: MONO, display: "grid", placeItems: "center" }}>
                          {c.who}
                        </span>
                        {nextCol && (
                          <button
                            aria-label={`Move "${c.title}" to ${COLS[idx + 1].label}`}
                            onClick={() => move(c.id, nextCol)}
                            style={{ marginLeft: "auto", border: `1px solid ${t.line}`, background: t.panel, color: t.ink2, borderRadius: 5, width: 20, height: 18, cursor: "pointer", display: "grid", placeItems: "center", padding: 0 }}
                          >
                            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M2 5h6M5.5 2.5 8 5 5.5 7.5" />
                            </svg>
                          </button>
                        )}
                        {!nextCol && (
                          <button
                            aria-label={`Reopen "${c.title}"`}
                            onClick={() => move(c.id, "todo")}
                            style={{ marginLeft: "auto", border: "none", background: "transparent", color: t.muted, cursor: "pointer", fontSize: 9, fontFamily: MONO, padding: 0 }}
                          >
                            reopen
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
                {list.length === 0 && (
                  <div style={{ padding: "18px 0", textAlign: "center", fontSize: 10, color: t.muted }}>Drop a card here</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
