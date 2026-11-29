"use client";

// Kanban Board — single file, no dependencies besides React 18+.
// Copy this file into your app as components/kanban-board.tsx and render <KanbanBoard />.

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

type Priority = "High" | "Medium" | "Low";
type Card = { id: string; title: string; priority: Priority; who: string };
type ColId = "todo" | "doing" | "done";
type Hit = { col: ColId; index: number };

const COLS: { id: ColId; label: string }[] = [
  { id: "todo", label: "TO DO" },
  { id: "doing", label: "DOING" },
  { id: "done", label: "DONE" },
];
const LEVEL: Record<Priority, 1 | 2 | 3> = { Low: 1, Medium: 2, High: 3 };
const LIMIT = 3;

const INITIAL: Record<ColId, Card[]> = {
  todo: [
    { id: "podium", title: "Podium light mode", priority: "Medium", who: "MC" },
    { id: "tooltip", title: "Fix tooltip overflow", priority: "High", who: "LP" },
    { id: "notes", title: "Write release notes", priority: "Low", who: "NH" },
  ],
  doing: [
    { id: "cursors", title: "Live cursors", priority: "High", who: "SR" },
    { id: "meter", title: "Token usage meter", priority: "Medium", who: "MC" },
  ],
  done: [{ id: "deps", title: "Bump dependencies", priority: "Low", who: "LP" }],
};

function whoFill(who: string, hue: number, sat: number) {
  const bump = ((who.charCodeAt(0) || 0) + (who.charCodeAt(1) || 0)) % 4;
  return `hsl(${hue} ${Math.round(sat * 100)}% ${46 + bump * 6}%)`;
}

export default function KanbanBoard({
  theme = "dark",
  accent = { h: 340, s: 0.62, v: 0.81 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const root = useRef<HTMLDivElement>(null);
  const colRefs = useRef<Record<ColId, HTMLDivElement | null>>({ todo: null, doing: null, done: null });
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const drag = useRef<{ col: ColId; index: number; id: string; x: number; y: number; moved: boolean } | null>(null);
  const overRef = useRef<Hit | null>(null);
  const seq = useRef(1);
  const committed = useRef(false);
  const [cols, setCols] = useState(INITIAL);
  const [over, setOver] = useState<Hit | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [grab, setGrab] = useState<string | null>(null);
  const [blocked, setBlocked] = useState(false);
  const [draftCol, setDraftCol] = useState<ColId | null>(null);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    if (grab) cardRefs.current[grab]?.focus();
  }, [grab, cols]);

  const total = cols.todo.length + cols.doing.length + cols.done.length;
  const doneN = cols.done.length;

  const locate = (x: number, y: number): Hit | null => {
    for (const col of COLS) {
      const el = colRefs.current[col.id];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (x < r.left || x > r.right || y < r.top || y > r.bottom) continue;
      const cards = cols[col.id];
      let index = cards.length;
      for (let i = 0; i < cards.length; i++) {
        const node = cardRefs.current[cards[i]?.id ?? ""];
        if (!node) continue;
        const cr = node.getBoundingClientRect();
        if (y < cr.top + cr.height / 2) {
          index = i;
          break;
        }
      }
      return { col: col.id, index };
    }
    return null;
  };

  const commit = (from: { col: ColId; index: number }, to: Hit) => {
    const card = cols[from.col][from.index];
    if (!card) return false;
    if (to.col === "doing" && from.col !== "doing" && cols.doing.length >= LIMIT) return true;
    setCols((prev) => {
      const next: Record<ColId, Card[]> = {
        todo: [...prev.todo],
        doing: [...prev.doing],
        done: [...prev.done],
      };
      const moving = next[from.col][from.index];
      if (!moving) return prev;
      next[from.col].splice(from.index, 1);
      let index = to.index;
      if (from.col === to.col && from.index < index) index -= 1;
      index = Math.max(0, Math.min(index, next[to.col].length));
      next[to.col].splice(index, 0, moving);
      return next;
    });
    return false;
  };

  const flash = () => {
    setBlocked(true);
    window.setTimeout(() => setBlocked(false), 700);
  };

  const onRootMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 4) return;
    d.moved = true;
    setDraggingId(d.id);
    const hit = locate(e.clientX, e.clientY);
    if (hit) {
      overRef.current = hit;
      setOver(hit);
    }
  };

  const onRootUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    if (d?.moved && overRef.current) {
      const rejected = commit({ col: d.col, index: d.index }, overRef.current);
      if (rejected) flash();
    }
    overRef.current = null;
    setOver(null);
    setDraggingId(null);
  };

  const moveGrabbed = (cardId: string, to: Hit) => {
    let fromCol: ColId = "todo";
    let fromIndex = -1;
    for (const col of COLS) {
      const i = cols[col.id].findIndex((c) => c.id === cardId);
      if (i >= 0) {
        fromCol = col.id;
        fromIndex = i;
      }
    }
    if (fromIndex < 0) return;
    const rejected = commit({ col: fromCol, index: fromIndex }, to);
    if (rejected) flash();
  };

  const onCardKey = (e: KeyboardEvent<HTMLButtonElement>, col: ColId, index: number, id: string) => {
    if (e.key === " ") {
      e.preventDefault();
      setGrab((g) => (g === id ? null : id));
      return;
    }
    if (e.key === "Escape" && grab) {
      e.preventDefault();
      setGrab(null);
      return;
    }
    const flat = COLS.flatMap((c) => cols[c.id].map((card, i) => ({ col: c.id, i, id: card.id })));
    const at = flat.findIndex((c) => c.id === id);
    if (!grab) {
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        const nxt = flat[at + 1];
        if (nxt) cardRefs.current[nxt.id]?.focus();
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        const nxt = flat[at - 1];
        if (nxt) cardRefs.current[nxt.id]?.focus();
      }
      return;
    }
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const order: ColId[] = ["todo", "doing", "done"];
      const ni = order.indexOf(col) + (e.key === "ArrowRight" ? 1 : -1);
      const dest = order[ni];
      if (!dest) return;
      moveGrabbed(id, { col: dest, index: cols[dest].length });
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const dir = e.key === "ArrowDown" ? 1 : -1;
      const target = index + dir;
      if (target < 0 || target >= cols[col].length) return;
      moveGrabbed(id, { col, index: target + (dir > 0 ? 1 : 0) });
    }
  };

  const addCard = (col: ColId) => {
    const title = draft.trim();
    setDraft("");
    setDraftCol(null);
    if (!title) return;
    if (col === "doing" && cols.doing.length >= LIMIT) {
      flash();
      return;
    }
    const id = `new-${seq.current++}`;
    setCols((prev) => ({
      ...prev,
      [col]: [...prev[col], { id, title, priority: "Medium" as const, who: "FJ" }],
    }));
  };

  return (
    <div
      ref={root}
      onPointerMove={onRootMove}
      onPointerUp={onRootUp}
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 12,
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
        <svg width="13" height="13" viewBox="0 0 24 24" aria-hidden>
          <rect x="3" y="4" width="5" height="16" rx="1.2" fill={t.accent} />
          <rect x="10" y="4" width="5" height="10" rx="1.2" fill={t.accent} opacity="0.7" />
          <rect x="17" y="4" width="4" height="13" rx="1.2" fill={t.accent} opacity="0.45" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Sprint 14</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
          {doneN} OF {total} DONE
        </span>
      </div>

      <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6, position: "relative" }}>
        {COLS.map((col) => {
          const cards = cols[col.id];
          const count = col.id === "doing" ? `${cards.length}/${LIMIT}` : String(cards.length);
          const full = col.id === "doing" && cards.length >= LIMIT;
          return (
            <div
              key={col.id}
              ref={(node) => {
                colRefs.current[col.id] = node;
              }}
              style={{
                background: t.sunken,
                border: `1px solid ${blocked && col.id === "doing" ? t.bad : t.line}`,
                borderRadius: 12,
                padding: 6,
                minHeight: 250,
                display: "flex",
                flexDirection: "column",
                gap: 6,
                boxShadow: blocked && col.id === "doing" ? `0 0 0 1px ${t.bad}` : "none",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 4, padding: "2px 2px 4px" }}>
                <span style={{ fontFamily: MONO, fontSize: 8.5, letterSpacing: "0.08em", color: t.muted }}>{col.label}</span>
                <span
                  style={{
                    marginLeft: "auto",
                    fontFamily: MONO,
                    fontSize: 9,
                    color: full ? t.warn : t.muted,
                    background: t.bg,
                    borderRadius: 6,
                    padding: "2px 5px",
                  }}
                >
                  {count}
                </span>
              </div>
              {cards.map((card, index) => {
                const showLine = over && draggingId && over.col === col.id && over.index === index && draggingId !== card.id;
                return (
                  <div key={card.id}>
                    {showLine && <div style={{ height: 2, borderRadius: 1, background: t.accent, marginBottom: 4, boxShadow: t.accentGlow }} />}
                    <button
                      type="button"
                      ref={(node) => {
                        cardRefs.current[card.id] = node;
                      }}
                      aria-grabbed={grab === card.id}
                      onPointerDown={(e: PointerEvent<HTMLButtonElement>) => {
                        if (e.button !== 0) return;
                        root.current?.setPointerCapture(e.pointerId);
                        drag.current = { col: col.id, index, id: card.id, x: e.clientX, y: e.clientY, moved: false };
                      }}
                      onKeyDown={(e) => onCardKey(e, col.id, index, card.id)}
                      style={{
                        width: "100%",
                        textAlign: "left",
                        borderRadius: 8,
                        border: `1px solid ${grab === card.id ? t.accent : t.line}`,
                        background: t.raised,
                        color: t.ink,
                        font: "inherit",
                        padding: "7px 6px",
                        cursor: "grab",
                        opacity: draggingId === card.id ? 0.4 : 1,
                        boxShadow: grab === card.id ? t.accentGlow : "none",
                        userSelect: "none",
                      }}
                    >
                      <div style={{ fontSize: 11, fontWeight: 650, letterSpacing: "-0.01em", lineHeight: 1.25 }}>{card.title}</div>
                      <div style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 4 }}>
                        <Bars level={LEVEL[card.priority]} color={t.accent} />
                        <span style={{ fontSize: 9, color: t.ink2 }}>{card.priority}</span>
                        <span
                          style={{
                            marginLeft: "auto",
                            width: 16,
                            height: 16,
                            borderRadius: 8,
                            background: whoFill(card.who, accent.h, accent.s),
                            color: "#1a1a1a",
                            fontSize: 7,
                            fontWeight: 750,
                            display: "grid",
                            placeItems: "center",
                          }}
                        >
                          {card.who}
                        </span>
                      </div>
                    </button>
                  </div>
                );
              })}
              {over && draggingId && over.col === col.id && over.index === cards.length && (
                <div style={{ height: 2, borderRadius: 1, background: t.accent, boxShadow: t.accentGlow }} />
              )}
              {draftCol === col.id ? (
                <input
                  autoFocus
                  value={draft}
                  aria-label={`New card in ${col.label}`}
                  placeholder="Card title"
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      committed.current = true;
                      addCard(col.id);
                    }
                    if (e.key === "Escape") {
                      committed.current = true;
                      setDraft("");
                      setDraftCol(null);
                    }
                  }}
                  onBlur={() => {
                    if (committed.current) {
                      committed.current = false;
                      return;
                    }
                    addCard(col.id);
                  }}
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    borderRadius: 8,
                    border: `1px solid ${t.accent}`,
                    background: t.bg,
                    color: t.ink,
                    font: "inherit",
                    fontSize: 11,
                    padding: "6px",
                    outline: "none",
                  }}
                />
              ) : (
                <button
                  type="button"
                  disabled={full}
                  onClick={() => {
                    setDraftCol(col.id);
                    setDraft("");
                  }}
                  style={{
                    marginTop: "auto",
                    border: 0,
                    background: "transparent",
                    color: full ? t.muted : t.ink2,
                    font: "inherit",
                    fontSize: 10.5,
                    textAlign: "left",
                    cursor: full ? "default" : "pointer",
                    padding: "4px 2px",
                  }}
                >
                  + {full ? "WIP full" : "Add card"}
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 8, fontSize: 10, color: t.muted, position: "relative" }}>
        {grab ? "Arrow keys move the card · Space drops it" : "Drag cards, or focus one and press Space to move it"}
      </div>
    </div>
  );
}

function Bars({ level, color }: { level: 1 | 2 | 3; color: string }) {
  return (
    <svg width="12" height="10" viewBox="0 0 12 10" aria-hidden>
      {[0, 1, 2].map((i) => (
        <rect key={i} x={i * 4} y={8 - (i + 1) * 2.4} width="2.4" height={(i + 1) * 2.4} rx="0.5" fill={color} opacity={i < level ? 1 : 0.28} />
      ))}
    </svg>
  );
}
