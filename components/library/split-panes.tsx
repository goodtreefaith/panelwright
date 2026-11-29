"use client";

// Split Panes — single file, no dependencies besides React 18+.
// Copy this file into your app as components/split-panes.tsx and render <SplitPanes />.

import { useRef, useState } from "react";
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

const FILES: { name: string; active?: boolean }[] = [
  { name: "index.ts" },
  { name: "router.ts", active: true },
  { name: "schema.sql" },
  { name: "worker.ts" },
  { name: ".env.local" },
];
const CODE: string[] = [
  "export function route(",
  "  req: Request,",
  "): Response {",
  "  const url = new URL(req.url);",
  "  if (url.pathname === '/health')",
  "    return ok({ up: true });",
  "  return notFound();",
  "}",
];

const W = 310;
const H = 196;
const HANDLE = 8;
const MIN = 84;

export default function SplitPanes({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [left, setLeft] = useState(116);
  const [drag, setDrag] = useState(false);
  const frame = useRef<HTMLDivElement>(null);

  const setFrom = (clientX: number) => {
    const r = frame.current?.getBoundingClientRect();
    if (!r) return;
    setLeft(Math.min(W - HANDLE - MIN, Math.max(MIN, clientX - r.left - HANDLE / 2)));
  };
  const right = W - HANDLE - left;

  const header = (label: string, px: number) => (
    <div style={{ display: "flex", alignItems: "center", height: 24, padding: "0 8px", borderBottom: `1px solid ${t.line}`, background: t.panel }}>
      <span style={{ fontSize: 9.5, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', color: t.muted }}>{label}</span>
      <span style={{ marginLeft: "auto", fontSize: 9.5, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', color: t.muted, fontVariantNumeric: "tabular-nums" }}>{Math.round(px)}px</span>
    </div>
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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Workspace</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          {Math.round((left / (W - HANDLE)) * 100)} / {Math.round((right / (W - HANDLE)) * 100)}
        </span>
      </div>

      <div
        ref={frame}
        style={{ display: "flex", marginTop: 12, width: W, height: H, borderRadius: 10, border: `1px solid ${t.line}`, boxSizing: "border-box", overflow: "hidden", userSelect: "none" }}
      >
        <div style={{ width: left - 1, flexShrink: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}>
          {header("Files", left)}
          <div style={{ padding: 6, display: "grid", gap: 1 }}>
            {FILES.map((f) => (
              <div
                key={f.name}
                style={{
                  height: 24,
                  padding: "0 8px",
                  borderRadius: 5,
                  display: "flex",
                  alignItems: "center",
                  fontSize: 11.5,
                  fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  background: f.active ? `${t.accent}1f` : "transparent",
                  color: f.active ? t.ink : t.ink2,
                }}
              >
                {f.name}
              </div>
            ))}
          </div>
        </div>

        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize panes"
          aria-valuenow={Math.round(left)}
          tabIndex={0}
          onPointerDown={(e: PointerEvent<HTMLDivElement>) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setDrag(true);
            setFrom(e.clientX);
          }}
          onPointerMove={(e: PointerEvent<HTMLDivElement>) => {
            if (drag) setFrom(e.clientX);
          }}
          onPointerUp={() => setDrag(false)}
          onPointerCancel={() => setDrag(false)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") setLeft((l) => Math.max(MIN, l - 8));
            if (e.key === "ArrowRight") setLeft((l) => Math.min(W - HANDLE - MIN, l + 8));
          }}
          style={{
            width: HANDLE,
            flexShrink: 0,
            position: "relative",
            cursor: "col-resize",
            touchAction: "none",
            outline: "none",
            background: drag ? `${t.accent}22` : t.panel,
            borderLeft: `1px solid ${drag ? t.accent : t.line}`,
            borderRight: `1px solid ${drag ? t.accent : t.line}`,
            boxSizing: "border-box",
            display: "grid",
            placeItems: "center",
            transition: "background 0.12s ease",
          }}
        >
          <div style={{ display: "grid", gap: 3 }}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{ width: 2, height: 2, borderRadius: 999, background: drag ? t.accent : t.muted }} />
            ))}
          </div>
        </div>

        <div style={{ flex: 1, minWidth: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}>
          {header("router.ts", right)}
          <div style={{ padding: "8px 0", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 10.5, lineHeight: "17px" }}>
            {CODE.map((l, i) => (
              <div key={i} style={{ display: "flex", whiteSpace: "pre", color: t.ink2 }}>
                <span style={{ width: 26, flexShrink: 0, textAlign: "right", paddingRight: 8, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{i + 1}</span>
                <span style={{ overflow: "hidden" }}>{l}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
