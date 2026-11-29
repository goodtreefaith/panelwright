"use client";

// Activity Timeline — single file, no dependencies besides React 18+.
// Copy this file into your app as components/activity-timeline.tsx and render <ActivityTimeline />.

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

type Kind = "code" | "comments" | "people" | "releases" | "likes";
type Filter = "all" | Kind;

type Item = {
  id: string;
  kind: Kind;
  initials: string;
  hue: number;
  name: string;
  action: string;
  time: string;
  fresh: boolean;
  note: string;
};

const ITEMS: Item[] = [
  { id: "leo", kind: "code", initials: "L", hue: 0, name: "Leo Park", action: "pushed 3 commits to main", time: "2m", fresh: true, note: "auth, billing, and the empty state" },
  { id: "maya", kind: "comments", initials: "M", hue: 28, name: "Maya Chen", action: "commented on Onboarding v3", time: "14m", fresh: true, note: "The glow is too hot on the dark card." },
  { id: "noor", kind: "releases", initials: "N", hue: 48, name: "Noor Haddad", action: "shipped v2.8.1 to production", time: "1h", fresh: false, note: "Canary held for 12 minutes, then full." },
  { id: "ivy", kind: "people", initials: "I", hue: 12, name: "Ivy Okafor", action: "joined the Design team", time: "3h", fresh: false, note: "Reports to Maya. Starts on the podium." },
  { id: "sam", kind: "likes", initials: "S", hue: 36, name: "Sam Rivera", action: "liked your post “Widgets at scale”", time: "5h", fresh: false, note: "Saved to the design reading list." },
];

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "code", label: "Code" },
  { id: "comments", label: "Comments" },
  { id: "people", label: "People" },
  { id: "releases", label: "Releases" },
  { id: "likes", label: "Likes" },
];

function KindIcon({ kind, color }: { kind: Kind; color: string }) {
  const p = { width: 11, height: 11, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  if (kind === "code") return <svg {...p}><circle cx="6" cy="6" r="2" /><circle cx="6" cy="18" r="2" /><circle cx="18" cy="12" r="2" /><path d="M8 6h4a4 4 0 0 1 4 4v0a2 2 0 0 0 2 2M8 18h6a4 4 0 0 0 4-4" /></svg>;
  if (kind === "comments") return <svg {...p}><path d="M6 17 4 20V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H8Z" /></svg>;
  if (kind === "people") return <svg {...p}><circle cx="12" cy="8" r="3" /><path d="M6 19c1.2-2.6 3.2-4 6-4s4.8 1.4 6 4" /></svg>;
  if (kind === "releases") return <svg {...p}><path d="M12 19V6M12 6l4 4M12 6 8 10" /><path d="M5 19h14" /></svg>;
  return <svg {...p}><path d="M12 19s-6-3.6-6-8a3.4 3.4 0 0 1 6-2 3.4 3.4 0 0 1 6 2c0 4.4-6 8-6 8Z" /></svg>;
}

export default function ActivityTimeline({
  theme = "dark",
  accent = { h: 192, s: 0.79, v: 0.93 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100, alpha?: number) =>
    alpha === undefined ? `hsl(${accent.h} ${s}% ${l}%)` : `hsl(${accent.h} ${s}% ${l}% / ${alpha})`;
  const onAccent = t.dark ? "#0a0a0a" : "#ffffff";
  const [filter, setFilter] = useState<Filter>("all");
  const [read, setRead] = useState<Record<string, boolean>>({});
  const [open, setOpen] = useState<string | null>(null);
  const [liked, setLiked] = useState<Record<string, boolean>>({});

  const rows = ITEMS.filter((item) => filter === "all" || item.kind === filter);
  const freshCount = rows.filter((item) => item.fresh && !read[item.id]).length;

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 14,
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
      <style>{`@keyframes atl-live{0%,100%{opacity:1}50%{opacity:.35}}`}</style>
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(120% 80% at 50% -20%, ${A(66, accent.s * 100, 0.1)}, transparent 60%)` }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M4 13a8 8 0 1 0 3-6.3" />
          <path d="M4 4v5h5" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Activity</span>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5, height: 20, padding: "0 8px", borderRadius: 999, background: t.accentSoft, color: t.accent, fontSize: 9.5, fontWeight: 650 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: t.accent, animation: "atl-live 1.6s ease infinite" }} />
            Live
          </span>
          <button
            type="button"
            onClick={() => {
              const next: Record<string, boolean> = {};
              ITEMS.forEach((item) => {
                next[item.id] = true;
              });
              setRead(next);
            }}
            style={{
              height: 20,
              padding: "0 8px",
              borderRadius: 999,
              border: `1px solid ${t.line}`,
              background: t.raised,
              color: t.ink2,
              font: "inherit",
              fontSize: 9.5,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden><path d="m5 12 5 5L20 7" /></svg>
            Mark read
          </button>
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 8, marginTop: 12 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{freshCount}</span>
        <span style={{ fontSize: 12, color: t.ink2 }}>new updates</span>
      </div>

      <div style={{ position: "relative", display: "flex", gap: 4, marginTop: 10 }}>
        {FILTERS.map((f) => {
          const on = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              aria-pressed={on}
              style={{
                border: 0,
                borderRadius: 8,
                padding: "4px 7px",
                font: "inherit",
                fontSize: 9.5,
                cursor: "pointer",
                background: on ? t.accent : t.raised,
                color: on ? onAccent : t.ink2,
                fontWeight: on ? 650 : 500,
              }}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      <div style={{ position: "relative", marginTop: 12 }}>
        <div aria-hidden style={{ position: "absolute", left: 10, top: 8, bottom: 8, width: 1, background: t.line }} />
        {rows.map((item) => {
          const isNew = item.fresh && !read[item.id];
          const iconBg = isNew ? t.accent : t.accentSoft;
          const iconFg = isNew ? onAccent : t.accent;
          const face = `hsl(${(accent.h + item.hue) % 360} ${Math.round(accent.s * 100)}% ${t.dark ? 62 : 46}%)`;
          return (
            <div key={item.id} style={{ display: "grid", gridTemplateColumns: "22px 1fr auto", gap: 8, padding: "6px 0", alignItems: "start" }}>
              <span
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: "50%",
                  background: iconBg,
                  display: "grid",
                  placeItems: "center",
                  position: "relative",
                  boxShadow: isNew ? `0 0 12px ${A(62, accent.s * 100, 0.45)}` : "none",
                  border: `2px solid ${t.bg}`,
                }}
              >
                <KindIcon kind={item.kind} color={iconFg} />
              </span>
              <div style={{ minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: "50%",
                      background: face,
                      color: onAccent,
                      fontSize: 7.5,
                      fontWeight: 750,
                      display: "grid",
                      placeItems: "center",
                      flex: "0 0 auto",
                    }}
                  >
                    {item.initials}
                  </span>
                  <span style={{ fontSize: 11.5, lineHeight: 1.35 }}>
                    <b style={{ fontWeight: 650 }}>{item.name}</b>{" "}
                    <span style={{ color: t.ink2 }}>{item.action}</span>
                  </span>
                </div>
                <div style={{ marginTop: 2, marginLeft: 22, fontFamily: MONO, fontSize: 9.5, color: isNew ? t.accent : t.muted }}>
                  {item.time}{isNew ? " · new" : ""}
                </div>
                {open === item.id && (
                  <div style={{ marginTop: 4, marginLeft: 22, fontSize: 10.5, color: t.ink2 }}>{item.note}</div>
                )}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 2, paddingTop: 2 }}>
                <button
                  type="button"
                  aria-label={open === item.id ? "Collapse" : "Expand"}
                  aria-expanded={open === item.id}
                  onClick={() => setOpen(open === item.id ? null : item.id)}
                  style={{ width: 18, height: 18, border: 0, background: "transparent", color: t.muted, cursor: "pointer", padding: 0, display: "grid", placeItems: "center" }}
                >
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" style={{ transform: open === item.id ? "rotate(180deg)" : "none" }} aria-hidden>
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>
                <button
                  type="button"
                  aria-label={liked[item.id] ? "Unlike" : "Like"}
                  aria-pressed={!!liked[item.id]}
                  onClick={() => setLiked((m) => ({ ...m, [item.id]: !m[item.id] }))}
                  style={{ width: 18, height: 18, border: 0, background: "transparent", color: liked[item.id] ? t.accent : t.muted, cursor: "pointer", padding: 0, display: "grid", placeItems: "center" }}
                >
                  <svg width="11" height="11" viewBox="0 0 24 24" fill={liked[item.id] ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" aria-hidden>
                    <path d="M12 19s-6-3.6-6-8a3.4 3.4 0 0 1 6-2 3.4 3.4 0 0 1 6 2c0 4.4-6 8-6 8Z" />
                  </svg>
                </button>
              </div>
            </div>
          );
        })}
        {rows.length === 0 && (
          <div style={{ padding: "16px 8px", fontSize: 11, color: t.muted }}>Nothing in this filter.</div>
        )}
      </div>
    </div>
  );
}
