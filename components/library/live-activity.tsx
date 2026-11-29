"use client";

// Live Activity — single file, no dependencies besides React 18+.
// Copy this file into your app as components/live-activity.tsx and render <LiveActivity />.

import { useEffect, useState } from "react";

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

type Ev = { id: number; who: string; hue: number; verb: string; what: string; icon: string };

const POOL: Omit<Ev, "id">[] = [
  { who: "Mara", hue: 205, verb: "starred", what: "acme/design-system", icon: "M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" },
  { who: "Ken", hue: 152, verb: "forked", what: "acme/api-client", icon: "M7 4v6a4 4 0 0 0 4 4h2a4 4 0 0 0 4-4V4M12 14v6" },
  { who: "Ada", hue: 38, verb: "opened", what: "PR #491 · fix tooltip clipping", icon: "M7 17L17 7M9 7h8v8" },
  { who: "Priya", hue: 24, verb: "commented on", what: "issue #318", icon: "M4 5h16v11H9l-5 4z" },
  { who: "Leo", hue: 352, verb: "deployed", what: "acme-web to production", icon: "M12 4l8 15H4z" },
  { who: "Tomás", hue: 190, verb: "starred", what: "acme/icons", icon: "M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" },
];

export default function LiveActivity({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [events, setEvents] = useState<Ev[]>([
    { id: 3, ...POOL[0] },
    { id: 2, ...POOL[1] },
    { id: 1, ...POOL[2] },
  ]);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      setEvents((p) => {
        const next = (p[0]?.id ?? 0) + 1;
        return [{ id: next, ...POOL[next % POOL.length] }, ...p].slice(0, 4);
      });
    }, 2400);
    return () => clearInterval(id);
  }, [paused]);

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
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ position: "relative", width: 8, height: 8 }}>
          <span style={{ position: "absolute", inset: 0, borderRadius: 999, background: paused ? t.muted : t.ok }} />
          {!paused && <span style={{ position: "absolute", inset: 0, borderRadius: 999, background: t.ok, animation: "laping 1.5s ease-out infinite" }} />}
        </span>
        <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>Live activity</div>
        <button
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? "Resume feed" : "Pause feed"}
          style={{ marginLeft: "auto", border: `1px solid ${t.line}`, background: "transparent", color: t.muted, borderRadius: 6, padding: "2px 8px", fontSize: 10, fontFamily: MONO, cursor: "pointer" }}
        >
          {paused ? "resume" : "pause"}
        </button>
      </div>

      <div style={{ marginTop: 10, display: "grid", gap: 2, minHeight: 176 }}>
        {events.map((e, i) => (
          <div
            key={e.id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              padding: "7px 8px",
              margin: "0 -8px",
              borderRadius: 9,
              background: i === 0 && !paused ? `${t.ok}0f` : "transparent",
              opacity: 1 - i * 0.18,
              animation: i === 0 ? "lain 0.35s cubic-bezier(.2,.9,.25,1)" : "none",
            }}
          >
            <span style={{ width: 24, height: 24, borderRadius: 999, background: `hsl(${e.hue} 52% 52%)`, color: "#fff", display: "grid", placeItems: "center", fontSize: 9.5, fontWeight: 700, flexShrink: 0 }}>{e.who[0]}</span>
            <span style={{ fontSize: 11.5, color: t.ink2, minWidth: 0, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              <b style={{ color: t.ink, fontWeight: 600 }}>{e.who}</b> {e.verb} <span style={{ color: t.ink, fontFamily: MONO, fontSize: 10.5 }}>{e.what}</span>
            </span>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.muted} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}>
              <path d={e.icon} />
            </svg>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", marginTop: 8, paddingTop: 10, borderTop: `1px solid ${t.line}`, fontSize: 10, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
        <span>{(events[0]?.id ?? 0) * 7 + 112} events today</span>
        <span style={{ marginLeft: "auto" }}>{paused ? "paused" : "streaming"}</span>
      </div>
      <style>{`@keyframes laping{0%{transform:scale(1);opacity:.6}100%{transform:scale(2.8);opacity:0}}@keyframes lain{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}
