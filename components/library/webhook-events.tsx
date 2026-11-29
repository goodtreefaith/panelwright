"use client";

// Webhook Events — single file, no dependencies besides React 18+.
// Copy this file into your app as components/webhook-events.tsx and render <WebhookEvents />.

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

type Kind = "ok" | "fail" | "timeout";
type Event = { id: string; name: string; kind: Kind; code: string; ms: number; ago: string; tries: number; body: string };

const SEED: Event[] = [
  { id: "e1", name: "invoice.paid", kind: "ok", code: "200", ms: 142, ago: "1m", tries: 1, body: '{ "id": "in_18f", "amount": 1200 }' },
  { id: "e2", name: "usage.threshold_crossed", kind: "fail", code: "500", ms: 3000, ago: "4m", tries: 3, body: '{ "meter": "tokens", "value": 1.2e6 }' },
  { id: "e3", name: "user.created", kind: "ok", code: "200", ms: 98, ago: "9m", tries: 1, body: '{ "id": "usr_maya", "plan": "pro" }' },
  { id: "e4", name: "deploy.succeeded", kind: "timeout", code: "T/O", ms: 10000, ago: "15m", tries: 2, body: '{ "sha": "b7c1e2", "env": "prod" }' },
  { id: "e5", name: "subscription.updated", kind: "ok", code: "200", ms: 121, ago: "22m", tries: 1, body: '{ "plan": "team", "seats": 12 }' },
];

export default function WebhookEvents({
  theme = "dark",
  accent = { h: 150, s: 0.67, v: 0.7 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [events, setEvents] = useState<Event[]>(SEED);
  const [filter, setFilter] = useState<"all" | "ok" | "fail">("all");
  const [open, setOpen] = useState<string | null>(null);
  const [live, setLive] = useState(true);
  const [note, setNote] = useState("");

  const delivered = events.filter((e) => e.kind === "ok").length;
  const failed = events.length - delivered;
  const rate = Math.round((delivered / (events.length || 1)) * 100);
  const shown = events.filter((e) => (filter === "all" ? true : filter === "ok" ? e.kind === "ok" : e.kind !== "ok"));

  function retry(id: string) {
    setEvents((prev) =>
      prev.map((e) => {
        if (e.id !== id) return e;
        const ok = e.kind === "timeout";
        return { ...e, kind: ok ? "ok" : "fail", code: ok ? "200" : "500", tries: e.tries + 1, ms: ok ? 180 : e.ms, ago: "now" };
      }),
    );
    setNote(id);
  }

  function arrive() {
    if (!live) return;
    const n = events.length + 1;
    const ev: Event = { id: `e${n}`, name: n % 2 ? "invoice.paid" : "usage.threshold_crossed", kind: n % 2 ? "ok" : "fail", code: n % 2 ? "200" : "500", ms: 110 + n, ago: "now", tries: 1, body: `{ "n": ${n} }` };
    setEvents((prev) => [ev, ...prev].slice(0, 8));
  }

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
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
            <path d="M4 12h4l2-5 4 10 2-5h4" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Webhooks</span>
          <button type="button" onClick={() => { setLive((v) => !v); if (live) arrive(); }} style={{ marginLeft: "auto", border: 0, background: "transparent", color: live ? t.ok : t.muted, font: "inherit", fontSize: 11, cursor: "pointer" }}>
            <span style={{ display: "inline-block", width: 6, height: 6, borderRadius: 99, background: live ? t.ok : t.muted, marginRight: 5 }} />
            {live ? "Live" : "Paused"}
          </button>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 12 }}>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em" }}>{rate}%</span>
          <span style={{ fontSize: 12, color: t.ink2 }}>delivered</span>
        </div>
        <div style={{ fontFamily: MONO, fontSize: 10.5, color: t.muted, marginTop: 2 }}>POST api.acme.dev/hooks</div>

        <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
          {([
            ["all", `All ${events.length}`],
            ["ok", `Delivered ${delivered}`],
            ["fail", `Failed ${failed}`],
          ] as const).map(([id, label]) => (
            <button key={id} type="button" onClick={() => setFilter(id)} style={{ border: `1px solid ${filter === id ? t.lineStrong : t.line}`, background: filter === id ? t.raised : "transparent", color: id === "fail" && filter === id ? t.bad : t.ink, borderRadius: 8, padding: "4px 8px", font: "inherit", fontSize: 10.5, cursor: "pointer" }}>
              {label}
            </button>
          ))}
        </div>

        <div style={{ marginTop: 8 }}>
          {shown.map((ev) => {
            const color = ev.kind === "ok" ? t.ok : ev.kind === "fail" ? t.bad : t.warn;
            return (
              <div key={ev.id} style={{ borderTop: `1px solid ${t.line}` }}>
                <button type="button" onClick={() => setOpen(open === ev.id ? null : ev.id)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, border: 0, background: "transparent", color: t.ink, font: "inherit", padding: "7px 0", cursor: "pointer", textAlign: "left" }}>
                  <span style={{ fontFamily: MONO, fontSize: 10, color, minWidth: 28 }}>{ev.code}</span>
                  <span style={{ flex: 1, fontSize: 12, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{ev.name}</span>
                  {ev.tries > 1 && <span style={{ fontFamily: MONO, fontSize: 9, color: t.muted }}>{ev.tries} tries</span>}
                  <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted }}>{ev.ms >= 1000 ? `${(ev.ms / 1000).toFixed(1)} s` : `${ev.ms} ms`}</span>
                  <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted, width: 28, textAlign: "right" }}>{ev.ago}</span>
                  <span style={{ color: t.muted }}>{open === ev.id ? "▾" : "▸"}</span>
                </button>
                {open === ev.id && (
                  <div style={{ padding: "0 0 8px 36px" }}>
                    <pre style={{ margin: 0, fontFamily: MONO, fontSize: 10, color: t.ink2, whiteSpace: "pre-wrap" }}>{ev.body}</pre>
                    <div style={{ marginTop: 4, fontSize: 10, color: t.muted }}>Response {ev.code} · attempt {ev.tries}</div>
                    {ev.kind !== "ok" && (
                      <button type="button" onClick={() => retry(ev.id)} style={{ marginTop: 6, border: `1px solid ${t.line}`, background: t.raised, color: t.ink, borderRadius: 6, font: "inherit", fontSize: 10.5, padding: "3px 8px", cursor: "pointer" }}>
                        Retry
                      </button>
                    )}
                    {note === ev.id && <span style={{ marginLeft: 8, fontSize: 10, color: ev.kind === "ok" ? t.ok : t.bad }}>{ev.kind === "ok" ? "Delivered" : "Still failing"}</span>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
