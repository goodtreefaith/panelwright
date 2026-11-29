"use client";

// Notification Stack — single file, no dependencies besides React 18+.
// Copy this file into your app as components/notification-stack.tsx and render <NotificationStack />.

import { useState, type ReactNode } from "react";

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
const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

function Ico({ c, size = 13, children }: { c: string; size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flex: "none" }}>
      {children}
    </svg>
  );
}

type Item = { id: number; icon: "msg" | "clock" | "rocket" | "at"; title: string; body: string; when: string };

const SEED: Item[] = [
  { id: 1, icon: "msg", title: "New comment", body: "Maya: \u201CThis layout is so clean\u201D", when: "2m" },
  { id: 2, icon: "clock", title: "Reminder", body: "Design review in 15 minutes", when: "10m" },
  { id: 3, icon: "rocket", title: "Build complete", body: "v2.8.1 deployed to production", when: "24m" },
  { id: 4, icon: "at", title: "Mention", body: "@you in #launch-planning", when: "1h" },
];

function glyph(k: Item["icon"]) {
  if (k === "msg") return <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />;
  if (k === "clock") return (<><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2 2M5 3L2 6M22 6l-3-3" /></>);
  if (k === "rocket") return (<><path d="M5 15c-1.5 1.3-2 5-2 5s3.7-.5 5-2" /><path d="M9 15l-3-3 3-6c2-3 7-4 11-4 0 4-1 9-4 11l-6 3z" /><circle cx="15" cy="9" r="1.4" /></>);
  return (<><circle cx="12" cy="12" r="4" /><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" /></>);
}

export default function NotificationStack({
  theme = "dark",
  accent = { h: 342, s: 0.72, v: 0.99 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [items, setItems] = useState<Item[]>(SEED);
  const [mode, setMode] = useState<"stack" | "list">("list");
  const [hover, setHover] = useState<number | null>(null);

  const n = items.length;
  const dismiss = (id: number) => setItems((xs) => xs.filter((x) => x.id !== id));
  const stacked = mode === "stack";

  return (
    <div
      style={{
        width: 352,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 16,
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
        <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%), radial-gradient(110% 40% at 50% 112%, ${t.accent}2e, transparent 70%)` }} />
      )}

      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Ico c={t.accent}>
            <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
            <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
          </Ico>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Notifications</span>
          <div style={{ marginLeft: "auto", display: "flex", gap: 1, padding: 2, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
            {(["list", "stack"] as const).map((k) => (
              <button
                key={k}
                onClick={() => setMode(k)}
                aria-pressed={mode === k}
                style={{ border: 0, borderRadius: 5, padding: "3px 8px", font: "inherit", fontSize: 9.5, cursor: "pointer", background: mode === k ? t.raised : "transparent", color: mode === k ? t.ink : t.muted, boxShadow: mode === k ? `0 1px 0 ${t.lineStrong}` : "none", textTransform: "capitalize" }}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 14 }}>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontFamily: MONO, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{n}</span>
          <span style={{ fontSize: 11.5, color: t.ink2 }}>{n === 1 ? "new notification" : "new notifications"}</span>
        </div>

        <div style={{ marginTop: 12, position: "relative" }}>
          {n === 0 && (
            <div style={{ padding: "26px 0", textAlign: "center", fontSize: 11.5, color: t.muted, border: `1px dashed ${t.lineStrong}`, borderRadius: 12 }}>
              You are all caught up.
            </div>
          )}
          {items.map((it, i) => {
            const isTop = i === 0;
            const depth = stacked ? Math.min(i, 3) : 0;
            const show = !stacked || i < 3;
            return (
              <div
                key={it.id}
                onMouseEnter={() => setHover(it.id)}
                onMouseLeave={() => setHover(null)}
                style={{
                  display: show ? "flex" : "none",
                  alignItems: "center",
                  gap: 10,
                  padding: "9px 10px",
                  marginTop: i === 0 ? 0 : stacked ? -34 : 6,
                  borderRadius: 12,
                  background: t.dark ? "rgba(255,255,255,0.04)" : t.sunken,
                  border: `1px solid ${hover === it.id && !stacked ? t.lineStrong : t.line}`,
                  position: "relative",
                  zIndex: 10 - i,
                  transform: stacked ? `scale(${1 - depth * 0.04}) translateY(${depth * 3}px)` : "none",
                  opacity: stacked ? 1 - depth * 0.18 : 1,
                  transformOrigin: "top center",
                  transition: "transform .2s ease, margin .2s ease, opacity .2s ease, border-color .14s ease",
                  boxShadow: stacked ? "0 8px 16px -10px rgba(0,0,0,0.6)" : "none",
                  filter: stacked && !isTop ? "brightness(0.92)" : "none",
                }}
              >
                <span style={{ width: 28, height: 28, borderRadius: 14, background: t.accentSoft, display: "grid", placeItems: "center", flex: "none", border: `1px solid ${t.accent}33` }}>
                  <Ico c={t.accent} size={12}>{glyph(it.icon)}</Ico>
                </span>
                <div style={{ minWidth: 0, flex: 1, visibility: stacked && !isTop ? "hidden" : "visible" }}>
                  <div style={{ display: "flex", alignItems: "baseline" }}>
                    <span style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: "-0.01em" }}>{it.title}</span>
                    <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{it.when}</span>
                  </div>
                  <div style={{ fontSize: 10.5, color: t.ink2, marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{it.body}</div>
                </div>
                <button
                  onClick={() => dismiss(it.id)}
                  aria-label={`Dismiss ${it.title}`}
                  style={{ border: 0, background: "transparent", color: t.muted, cursor: "pointer", padding: 4, display: "grid", placeItems: "center", visibility: stacked && !isTop ? "hidden" : "visible" }}
                >
                  <Ico c="currentColor" size={10}><path d="M18 6L6 18M6 6l12 12" /></Ico>
                </button>
              </div>
            );
          })}
        </div>

        <div style={{ display: "flex", alignItems: "center", marginTop: stacked ? 10 : 12, fontFamily: MONO, fontSize: 9.5 }}>
          <span style={{ color: t.muted }}>{stacked && n > 3 ? `+${n - 3} more behind` : n > 0 ? "Swipe or tap x to dismiss" : ""}</span>
          <button
            onClick={() => setItems([])}
            disabled={n === 0}
            style={{ marginLeft: "auto", border: 0, background: "transparent", font: "inherit", fontSize: 10.5, fontWeight: 600, color: n ? t.accent : t.muted, cursor: n ? "pointer" : "default" }}
          >
            Clear all
          </button>
        </div>
        {n === 0 && (
          <button
            onClick={() => setItems(SEED)}
            style={{ marginTop: 8, width: "100%", border: `1px solid ${t.line}`, background: t.raised, color: t.ink, borderRadius: 8, padding: "8px 0", fontSize: 11, fontWeight: 600, cursor: "pointer" }}
          >
            Restore demo notifications
          </button>
        )}
      </div>
    </div>
  );
}
