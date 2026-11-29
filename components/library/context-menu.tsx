"use client";

// Context Menu — single file, no dependencies besides React 18+.
// Copy this file into your app as components/context-menu.tsx and render <ContextMenu />.

import { useState } from "react";
import type { ReactNode } from "react";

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

type MenuItem = { id: string; label: string; icon: ReactNode; shortcut?: string; destructive?: boolean };

const ico = (d: string) => (
  <svg width="14" height="14" viewBox="0 0 14 14">
    <path d={d} fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const GROUPS: MenuItem[][] = [
  [
    { id: "open", label: "Open", icon: ico("M2 3.5 H6 L7.5 5 H12 V11 H2 Z") },
    { id: "rename", label: "Rename", icon: ico("M2.5 11.5 L3 9 L9.5 2.5 L11.5 4.5 L5 11 Z"), shortcut: "F2" },
    { id: "dup", label: "Duplicate", icon: ico("M4.5 4.5 H11.5 V11.5 H4.5 Z M2.5 9.5 V2.5 H9.5"), shortcut: "⌘D" },
  ],
  [
    { id: "share", label: "Share link", icon: ico("M5 9 L9 5 M4 7.5 L2.8 8.7 A2.2 2.2 0 0 0 5.9 11.8 L7 10.7 M10 6.5 L11.2 5.3 A2.2 2.2 0 0 0 8.1 2.2 L7 3.3") },
    { id: "move", label: "Move to…", icon: ico("M2 7 H11 M8 4 L11 7 L8 10") },
  ],
  [{ id: "del", label: "Move to trash", icon: ico("M3 4 H11 M5.5 4 V2.5 H8.5 V4 M4 4 L4.6 11.5 H9.4 L10 4"), shortcut: "⌫", destructive: true }],
];

export default function ContextMenu({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<string>("rename");
  const [last, setLast] = useState<string>("—");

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
        <div style={{ fontSize: 12, fontWeight: 600 }}>File actions</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          right-click
        </span>
      </div>

      <div
        style={{
          position: "relative",
          marginTop: 12,
          height: 262,
          borderRadius: 10,
          background: t.panel,
          border: `1px solid ${t.line}`,
          overflow: "hidden",
        }}
      >
        {/* the file that was right-clicked */}
        <div
          style={{
            position: "absolute",
            left: 16,
            top: 16,
            width: 92,
            padding: 8,
            borderRadius: 8,
            background: t.bg,
            border: `1px solid ${t.accent}`,
            boxShadow: `0 0 0 3px ${t.accent}22`,
          }}
        >
          <div style={{ height: 52, borderRadius: 5, background: `linear-gradient(135deg, ${t.accent}33, ${t.line})` }} />
          <div style={{ marginTop: 6, fontSize: 10.5, fontWeight: 550, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            Q4-board-deck.pdf
          </div>
          <div style={{ fontSize: 9, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>4.2 MB</div>
        </div>
        {[0, 1].map((i) => (
          <div
            key={i}
            style={{ position: "absolute", left: 16 + (i + 1) * 0, top: 128 + i * 60, width: 92, height: 44, borderRadius: 8, background: t.bg, border: `1px solid ${t.line}`, opacity: 0.6 }}
          />
        ))}

        {/* cursor */}
        <svg width="14" height="18" viewBox="0 0 14 18" style={{ position: "absolute", left: 92, top: 48 }}>
          <path d="M1 1 L1 14 L4.5 11 L7 16.5 L9 15.5 L6.6 10.3 L11 10 Z" fill={t.ink} stroke={t.bg} strokeWidth="1" strokeLinejoin="round" />
        </svg>

        {/* menu */}
        <div
          role="menu"
          aria-label="File actions"
          style={{
            position: "absolute",
            left: 100,
            top: 62,
            width: 196,
            padding: 5,
            borderRadius: 11,
            background: t.bg,
            border: `1px solid ${t.line}`,
            boxShadow: "0 14px 32px rgba(0,0,0,.18), 0 2px 6px rgba(0,0,0,.08)",
          }}
        >
          {GROUPS.map((g, gi) => (
            <div key={gi}>
              {gi > 0 && <div style={{ height: 1, background: t.line, margin: "5px 4px" }} />}
              {g.map((it) => {
                const on = hover === it.id;
                const color = it.destructive ? t.bad : t.ink;
                return (
                  <button
                    key={it.id}
                    role="menuitem"
                    aria-label={it.label}
                    onMouseEnter={() => setHover(it.id)}
                    onClick={() => setLast(it.label)}
                    style={{
                      width: "100%",
                      height: 28,
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      padding: "0 8px",
                      border: "none",
                      borderRadius: 6,
                      background: on ? (it.destructive ? `${t.bad}1a` : t.panel) : "transparent",
                      color,
                      fontSize: 12,
                      fontFamily: "inherit",
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    <span style={{ color: it.destructive ? t.bad : t.muted, display: "grid" }}>{it.icon}</span>
                    {it.label}
                    {it.shortcut && (
                      <span style={{ marginLeft: "auto", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 10, color: t.muted }}>{it.shortcut}</span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 10, fontSize: 10.5, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
        last action: <span style={{ color: t.ink2 }}>{last}</span>
      </div>
    </div>
  );
}
