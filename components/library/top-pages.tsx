"use client";

// Top Pages — single file, no dependencies besides React 18+.
// Copy this file into your app as components/top-pages.tsx and render <TopPages />.

import { useState } from "react";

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

type Page = { path: string; views: number; time: number; bounce: number };
type SortKey = "views" | "time" | "bounce";

const PAGES: Page[] = [
  { path: "/", views: 84210, time: 42, bounce: 38 },
  { path: "/pricing", views: 31480, time: 96, bounce: 24 },
  { path: "/blog/launch-week", views: 22950, time: 211, bounce: 61 },
  { path: "/docs/getting-started", views: 18120, time: 284, bounce: 19 },
  { path: "/changelog", views: 9830, time: 73, bounce: 44 },
  { path: "/customers", views: 7200, time: 125, bounce: 33 },
  { path: "/blog", views: 4800, time: 160, bounce: 41 },
  { path: "/login", views: 3000, time: 28, bounce: 52 },
];

function clock(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function TopPages({
  theme = "dark",
  accent = { h: 194, s: 0.71, v: 0.95 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [sort, setSort] = useState<SortKey>("views");
  const [dir, setDir] = useState<"asc" | "desc">("desc");
  const [open, setOpen] = useState(false);

  const total = PAGES.reduce((a, p) => a + p.views, 0);
  const max = Math.max(...PAGES.map((p) => p.views), 1);
  const rows = PAGES.slice().sort((a, b) => {
    const d = a[sort] - b[sort];
    return dir === "desc" ? -d : d;
  });
  const shown = open ? rows : rows.slice(0, 5);

  function toggle(key: SortKey) {
    if (sort === key) setDir((d) => (d === "desc" ? "asc" : "desc"));
    else {
      setSort(key);
      setDir("desc");
    }
  }

  return (
    <div
      style={{
        width: 360,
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
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M6 3h9l4 4v14H6z" />
          <path d="M15 3v4h4" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Top pages</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
          {PAGES.length} PAGES
        </span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 8, marginTop: 10 }}>
        <span style={{ fontSize: 26, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          {total.toLocaleString()}
        </span>
        <span style={{ fontSize: 12, color: t.ink2 }}>views across all pages</span>
      </div>

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 72px 42px 64px", gap: 6, marginTop: 12, fontFamily: MONO, fontSize: 9, letterSpacing: "0.08em", color: t.muted }}>
        <span>PAGE</span>
        <SortLabel label="VIEWS" active={sort === "views"} dir={dir} onClick={() => toggle("views")} color={t.muted} activeColor={t.ink} />
        <SortLabel label="TIME" active={sort === "time"} dir={dir} onClick={() => toggle("time")} color={t.muted} activeColor={t.ink} />
        <SortLabel label="BOUNCE" active={sort === "bounce"} dir={dir} onClick={() => toggle("bounce")} color={t.muted} activeColor={t.ink} />
      </div>

      <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 4, marginTop: 6 }}>
        {shown.map((p) => {
          const hot = p.bounce >= 55;
          const warm = p.bounce >= 40;
          const tone = hot ? t.bad : warm ? t.warn : t.accent;
          const ticks = 4;
          const filled = Math.round((p.bounce / 100) * ticks);
          return (
            <div key={p.path} style={{ display: "grid", gridTemplateColumns: "1fr 72px 42px 64px", gap: 6, alignItems: "center", position: "relative", minHeight: 26 }}>
              <div style={{ position: "relative", height: 24 }}>
                <div
                  style={{
                    position: "absolute",
                    inset: "2px auto 2px 0",
                    width: `${(p.views / max) * 100}%`,
                    borderRadius: 6,
                    background: t.accent,
                    opacity: 0.16,
                  }}
                />
                <span style={{ position: "relative", fontFamily: MONO, fontSize: 11.5, lineHeight: "24px" }}>{p.path}</span>
              </div>
              <span style={{ fontFamily: MONO, fontSize: 11, fontVariantNumeric: "tabular-nums", color: t.ink2 }}>{p.views.toLocaleString()}</span>
              <span style={{ fontFamily: MONO, fontSize: 11, color: t.ink2 }}>{clock(p.time)}</span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 4, justifyContent: "flex-end" }}>
                <span style={{ display: "inline-flex", gap: 2 }}>
                  {Array.from({ length: ticks }, (_, i) => (
                    <span key={i} style={{ width: 3, height: 9, borderRadius: 1, background: i < filled ? tone : t.lineStrong }} />
                  ))}
                </span>
                <span style={{ fontFamily: MONO, fontSize: 11, fontWeight: hot ? 700 : 500, color: hot ? t.bad : t.ink2, width: 28, textAlign: "right" }}>
                  {p.bounce}%
                </span>
              </span>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        style={{
          position: "relative",
          marginTop: 10,
          width: "100%",
          border: `1px solid ${t.line}`,
          borderRadius: 8,
          background: t.sunken,
          color: t.ink2,
          font: "inherit",
          fontSize: 12,
          padding: "8px 0",
          cursor: "pointer",
        }}
      >
        {open ? "Show less" : `Show ${PAGES.length - 5} more`} ▾
      </button>
    </div>
  );
}

function SortLabel({
  label,
  active,
  dir,
  onClick,
  color,
  activeColor,
}: {
  label: string;
  active: boolean;
  dir: "asc" | "desc";
  onClick: () => void;
  color: string;
  activeColor: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        border: 0,
        background: "transparent",
        padding: 0,
        font: "inherit",
        fontFamily: MONO,
        fontSize: 9,
        letterSpacing: "0.08em",
        color: active ? activeColor : color,
        cursor: "pointer",
        textAlign: "right",
      }}
    >
      {label} {active ? (dir === "desc" ? "▾" : "▴") : ""}
    </button>
  );
}
