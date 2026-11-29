"use client";

// Activity Timeline — single file, no dependencies besides React 18+.
// Copy this file into your app as components/activity-timeline.tsx and render <ActivityTimeline />.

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

type Kind = "deploy" | "comment" | "merge" | "alert" | "invite";
type Event = { id: number; actor: string; hue: number; verb: string; target: string; time: string; kind: Kind; note?: string };

const EVENTS: Event[] = [
  { id: 1, actor: "Mara Reyes", hue: 226, verb: "deployed", target: "acme-web to production", time: "2m ago", kind: "deploy", note: "v2.14.0 · 42s build" },
  { id: 2, actor: "Ken Okafor", hue: 152, verb: "commented on", target: "Q4 pricing plan", time: "18m ago", kind: "comment", note: "“Can we cap the free tier at 3 seats?”" },
  { id: 3, actor: "Ada Lim", hue: 38, verb: "merged", target: "#482 Fix invoice rounding", time: "1h ago", kind: "merge" },
  { id: 4, actor: "System", hue: 352, verb: "flagged", target: "EU-West latency spike", time: "3h ago", kind: "alert", note: "p95 840ms · threshold 500ms" },
  { id: 5, actor: "Priya Nair", hue: 268, verb: "invited", target: "tomas@acme.co as Editor", time: "Yesterday", kind: "invite" },
];

const initials = (n: string) => n.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

const ICON: Record<Kind, string> = {
  deploy: "M12 4l5 8h-3v6h-4v-6H7z",
  comment: "M5 6h14v9H10l-4 3v-3H5z",
  merge: "M8 6a2 2 0 100 .01M8 18a2 2 0 100 .01M16 12a2 2 0 100 .01M8 8v8M8 12h6",
  alert: "M12 5l8 14H4zM12 10v4M12 16.5v.5",
  invite: "M9 11a3 3 0 100-6 3 3 0 000 6zM3 19c0-3 3-5 6-5s6 2 6 5M18 8v6M15 11h6",
};

export default function ActivityTimeline({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [filter, setFilter] = useState<"all" | Kind>("all");
  const [open, setOpen] = useState<number | null>(1);
  const shown = EVENTS.filter((e) => filter === "all" || e.kind === filter);
  const kindColor = (k: Kind) => (k === "alert" ? t.bad : k === "deploy" ? t.ok : k === "merge" ? t.accent : t.muted);

  return (
    <div
      style={{
        width: 348,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>Activity</div>
        <span style={{ marginLeft: "auto", fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>
          {shown.length} events
        </span>
      </div>

      <div style={{ display: "flex", gap: 4, marginTop: 10 }}>
        {(["all", "deploy", "comment", "alert"] as ("all" | Kind)[]).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            aria-label={`Filter ${f}`}
            style={{
              border: `1px solid ${filter === f ? t.ink : t.line}`,
              background: filter === f ? t.ink : "transparent",
              color: filter === f ? t.bg : t.muted,
              borderRadius: 6,
              padding: "2px 8px",
              fontSize: 10,
              fontFamily: MONO,
              cursor: "pointer",
            }}
          >
            {f}
          </button>
        ))}
      </div>

      <div style={{ position: "relative", marginTop: 14 }}>
        <div style={{ position: "absolute", left: 13, top: 8, bottom: 8, width: 1, background: t.line }} />
        {shown.map((e) => {
          const c = kindColor(e.kind);
          const isOpen = open === e.id;
          return (
            <button
              key={e.id}
              onClick={() => setOpen(isOpen ? null : e.id)}
              aria-label={`Toggle details for ${e.actor}`}
              style={{
                all: "unset",
                display: "flex",
                gap: 10,
                width: "100%",
                boxSizing: "border-box",
                padding: "7px 0",
                cursor: "pointer",
                position: "relative",
              }}
            >
              <span
                style={{
                  width: 27,
                  height: 27,
                  borderRadius: 999,
                  background: `hsl(${e.hue} 52% 52%)`,
                  color: "#fff",
                  display: "grid",
                  placeItems: "center",
                  fontSize: 9.5,
                  fontWeight: 700,
                  flexShrink: 0,
                  border: `2px solid ${t.bg}`,
                  position: "relative",
                  zIndex: 1,
                }}
              >
                {initials(e.actor)}
                <span
                  style={{
                    position: "absolute",
                    right: -4,
                    bottom: -4,
                    width: 13,
                    height: 13,
                    borderRadius: 999,
                    background: t.bg,
                    border: `1px solid ${t.line}`,
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d={ICON[e.kind]} />
                  </svg>
                </span>
              </span>
              <span style={{ minWidth: 0, flex: 1 }}>
                <span style={{ display: "flex", gap: 6, alignItems: "baseline" }}>
                  <span style={{ fontSize: 11.5, color: t.ink2, lineHeight: 1.4 }}>
                    <b style={{ color: t.ink, fontWeight: 590 }}>{e.actor}</b> {e.verb} <span style={{ color: t.ink }}>{e.target}</span>
                  </span>
                  <span style={{ marginLeft: "auto", fontSize: 9.5, color: t.muted, fontFamily: MONO, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>
                    {e.time}
                  </span>
                </span>
                {isOpen && e.note && (
                  <span
                    style={{
                      display: "block",
                      marginTop: 5,
                      background: t.panel,
                      border: `1px solid ${t.line}`,
                      borderRadius: 7,
                      padding: "5px 8px",
                      fontSize: 10.5,
                      color: t.ink2,
                      fontFamily: e.kind === "comment" ? SANS : MONO,
                    }}
                  >
                    {e.note}
                  </span>
                )}
              </span>
            </button>
          );
        })}
        {shown.length === 0 && <div style={{ fontSize: 11, color: t.muted, padding: "10px 0" }}>No events match this filter.</div>}
      </div>
    </div>
  );
}
