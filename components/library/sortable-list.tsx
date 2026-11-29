"use client";

// Sortable List — single file, no dependencies besides React 18+.
// Copy this file into your app as components/sortable-list.tsx and render <SortableList />.

import { useState } from "react";
import type { PointerEvent } from "react";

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

type Task = { id: string; title: string; meta: string; tag: string; color: string };

const ROW = 52;
const GAP = 8;
const STEP = ROW + GAP;

const INITIAL: Task[] = [
  { id: "t1", title: "Ship billing webhooks", meta: "Due Dec 2 · Priya", tag: "P0", color: "#b8322a" },
  { id: "t2", title: "Migrate auth to passkeys", meta: "Due Dec 9 · Marcus", tag: "P1", color: "#9a6200" },
  { id: "t3", title: "Audit onboarding emails", meta: "Due Dec 12 · Leila", tag: "P2", color: "#0a6c86" },
  { id: "t4", title: "Archive Q3 dashboards", meta: "Due Dec 19 · Tomás", tag: "P3", color: "#6f7c82" },
];

export default function SortableList({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [order, setOrder] = useState<Task[]>(INITIAL);
  const [active, setActive] = useState<string>("t2");
  const [drag, setDrag] = useState<{ id: string; from: number; startY: number; dy: number } | null>(null);

  const onDown = (e: PointerEvent<HTMLButtonElement>, id: string, idx: number) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setActive(id);
    setDrag({ id, from: idx, startY: e.clientY, dy: 0 });
  };

  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (!drag) return;
    const maxDy = (order.length - 1 - drag.from) * STEP;
    const minDy = -drag.from * STEP;
    const dy = Math.min(Math.max(e.clientY - drag.startY, minDy), maxDy);
    const target = Math.min(Math.max(Math.round(drag.from + dy / STEP), 0), order.length - 1);
    const cur = order.findIndex((x) => x.id === drag.id);
    if (target !== cur) {
      const next = [...order];
      const [item] = next.splice(cur, 1);
      next.splice(target, 0, item);
      setOrder(next);
    }
    setDrag({ ...drag, dy });
  };

  const onUp = () => setDrag(null);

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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Sprint priorities</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          drag to reorder
        </span>
      </div>

      <div style={{ position: "relative", height: order.length * STEP - GAP, marginTop: 12 }}>
        {order.map((task, i) => {
          const dragging = drag?.id === task.id;
          const lifted = active === task.id;
          // while dragging, the dragged card follows the pointer; others sit in their slot
          const top = dragging && drag ? drag.from * STEP + drag.dy : i * STEP;
          return (
            <div
              key={task.id}
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top,
                height: ROW,
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "0 12px 0 8px",
                boxSizing: "border-box",
                borderRadius: 10,
                background: lifted ? t.bg : t.panel,
                border: `1px solid ${lifted ? t.accent : t.line}`,
                boxShadow: lifted ? "0 10px 24px rgba(0,0,0,.16), 0 2px 6px rgba(0,0,0,.1)" : "none",
                transform: lifted ? "scale(1.02)" : "scale(1)",
                zIndex: lifted ? 2 : 1,
                transition: dragging ? "box-shadow 0.15s ease, transform 0.15s ease" : "top 0.18s ease, box-shadow 0.15s ease, transform 0.15s ease",
              }}
            >
              <button
                aria-label={`Drag ${task.title}`}
                onPointerDown={(e) => onDown(e, task.id, i)}
                onPointerMove={onMove}
                onPointerUp={onUp}
                onPointerCancel={onUp}
                style={{
                  width: 22,
                  height: 32,
                  border: "none",
                  background: "transparent",
                  color: lifted ? t.accent : t.muted,
                  cursor: dragging ? "grabbing" : "grab",
                  display: "grid",
                  placeItems: "center",
                  padding: 0,
                  touchAction: "none",
                }}
              >
                <svg width="10" height="16" viewBox="0 0 10 16">
                  {[3, 8, 13].map((y) => (
                    <g key={y}>
                      <circle cx="2.5" cy={y} r="1.3" fill="currentColor" />
                      <circle cx="7.5" cy={y} r="1.3" fill="currentColor" />
                    </g>
                  ))}
                </svg>
              </button>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: 12.5, fontWeight: 550, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{task.title}</div>
                <div style={{ fontSize: 10.5, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>{task.meta}</div>
              </div>
              <span
                style={{
                  fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
                  fontSize: 10,
                  padding: "2px 6px",
                  borderRadius: 6,
                  color: task.color,
                  border: `1px solid ${task.color}55`,
                }}
              >
                {task.tag}
              </span>
              <span style={{ width: 14, textAlign: "right", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
                {i + 1}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
