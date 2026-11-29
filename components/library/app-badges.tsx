"use client";

// App Badges — single file, no dependencies besides React 18+.
// Copy this file into your app as components/app-badges.tsx and render <AppBadges />.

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

type Style = "count" | "dot" | "pill";
type App = { id: string; name: string; glyph: string; hue: number; count: number };

const INITIAL: App[] = [
  { id: "mail", name: "Mail", glyph: "M3 6h18v12H3zM3 7l9 6 9-6", hue: 205, count: 14 },
  { id: "chat", name: "Messages", glyph: "M4 5h16v11H9l-5 4z", hue: 148, count: 3 },
  { id: "cal", name: "Calendar", glyph: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4", hue: 8, count: 0 },
  { id: "tasks", name: "Tasks", glyph: "M5 12.5l4.5 4.5L19 7.5", hue: 36, count: 128 },
  { id: "files", name: "Files", glyph: "M3 7h7l2 2h9v10H3z", hue: 190, count: 1 },
];

const LEGEND: { id: Style; label: string; hint: string }[] = [
  { id: "count", label: "Count", hint: "Exact unread total, caps at 99+" },
  { id: "dot", label: "Dot", hint: "Something new, no number" },
  { id: "pill", label: "Wide", hint: "Roomier badge for big counts" },
];

export default function AppBadges({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [apps, setApps] = useState<App[]>(INITIAL);
  const [style, setStyle] = useState<Style>("count");

  const clear = (id: string) => setApps((a) => a.map((x) => (x.id === id ? { ...x, count: 0 } : x)));
  const total = apps.reduce((n, a) => n + a.count, 0);

  const badge = (a: App) => {
    if (a.count === 0) return null;
    const base: React.CSSProperties = {
      position: "absolute",
      top: -5,
      right: -6,
      background: t.bad,
      color: t.bg,
      border: `2px solid ${t.panel}`,
      boxSizing: "content-box",
    };
    if (style === "dot") return <span style={{ ...base, width: 8, height: 8, borderRadius: 999, top: -3, right: -3 }} />;
    const text = a.count > 99 ? "99+" : String(a.count);
    return (
      <span
        key={`${a.id}-${a.count}`}
        style={{
          ...base,
          minWidth: style === "pill" ? 24 : 14,
          height: 14,
          padding: style === "pill" ? "0 5px" : "0 3px",
          borderRadius: 5,
          fontSize: 9,
          fontWeight: 700,
          fontFamily: MONO,
          fontVariantNumeric: "tabular-nums",
          display: "grid",
          placeItems: "center",
          animation: "abpop .28s cubic-bezier(.2,1.4,.4,1)",
        }}
      >
        {text}
      </span>
    );
  };

  return (
    <div
      style={{
        width: 340,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>Dock</div>
        <span style={{ fontSize: 9.5, color: t.muted, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{total} unread total</span>
      </div>

      <div
        style={{
          marginTop: 12,
          display: "flex",
          justifyContent: "space-between",
          padding: "14px 14px 10px",
          background: t.panel,
          border: `1px solid ${t.line}`,
          borderRadius: 16,
        }}
      >
        {apps.map((a) => (
          <button
            key={a.id}
            aria-label={`${a.name}, ${a.count} unread. Click to clear`}
            onClick={() => clear(a.id)}
            style={{ border: 0, background: "transparent", padding: 0, cursor: "pointer", textAlign: "center", fontFamily: "inherit" }}
          >
            <div style={{ position: "relative", width: 42, height: 42 }}>
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 11,
                  background: `hsl(${a.hue} 48% 40%)`,
                  color: "#fff",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={a.glyph} />
                </svg>
              </div>
              {badge(a)}
            </div>
            <div style={{ fontSize: 9, color: t.muted, marginTop: 6 }}>{a.name}</div>
          </button>
        ))}
      </div>

      <div style={{ marginTop: 14, fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>
        Badge style
      </div>
      <div style={{ marginTop: 7, display: "grid", gap: 5 }}>
        {LEGEND.map((l) => (
          <button
            key={l.id}
            aria-label={`Use ${l.label} badges`}
            onClick={() => setStyle(l.id)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              padding: "7px 9px",
              borderRadius: 8,
              border: `1px solid ${style === l.id ? t.ink : t.line}`,
              background: style === l.id ? t.panel : "transparent",
              cursor: "pointer",
              textAlign: "left",
              fontFamily: "inherit",
              color: t.ink,
            }}
          >
            <span style={{ width: l.id === "dot" ? 8 : l.id === "pill" ? 24 : 16, height: l.id === "dot" ? 8 : 14, borderRadius: l.id === "dot" ? 999 : 5, background: t.bad, flexShrink: 0 }} />
            <span style={{ fontSize: 11, fontWeight: 550, width: 44 }}>{l.label}</span>
            <span style={{ fontSize: 10, color: t.muted }}>{l.hint}</span>
          </button>
        ))}
      </div>

      <style>{`@keyframes abpop{from{transform:scale(.4);opacity:0}to{transform:scale(1);opacity:1}}`}</style>
    </div>
  );
}
