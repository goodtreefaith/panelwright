"use client";

// On-call Incident — single file, no dependencies besides React 18+.
// Copy this file into your app as components/on-call-incident.tsx and render <OnCallIncident />.

import { useEffect, useState } from "react";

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

type Who = "you" | "maya" | "dev";
type Status = "triggered" | "acknowledged" | "resolved";
type Event = { text: string; time: string };

const PEOPLE: { id: Who; initials: string; name: string; role: string }[] = [
  { id: "you", initials: "Y", name: "You", role: "Primary" },
  { id: "maya", initials: "MK", name: "Maya Kim", role: "Secondary" },
  { id: "dev", initials: "DS", name: "Dev Shah", role: "Eng manager" },
];

const ROTATION: Who[] = ["you", "maya", "dev"];

function clock(total: number) {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function OnCallIncident({
  theme = "dark",
  accent = { h: 343, s: 0.73, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [status, setStatus] = useState<Status>("triggered");
  const [elapsed, setElapsed] = useState(43);
  const [remain, setRemain] = useState(21);
  const [primary, setPrimary] = useState<Who>("you");
  const [live, setLive] = useState(false);
  const [events, setEvents] = useState<Event[]>([
    { text: "Alert: 5xx rate 7.8% over 2% for 5 min", time: "13:25:14" },
    { text: "Paged You by push and SMS", time: "13:25:48" },
  ]);

  useEffect(() => {
    if (!live || status === "resolved") return;
    const id = window.setInterval(() => {
      setElapsed((n) => n + 1);
      if (status === "triggered") setRemain((n) => (n <= 0 ? 0 : n - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [live, status]);

  function stamp() {
    const base = 13 * 3600 + 25 * 60 + 48 + elapsed;
    const h = Math.floor(base / 3600) % 24;
    const m = Math.floor(base / 60) % 60;
    const s = base % 60;
    return [h, m, s].map((n) => n.toString().padStart(2, "0")).join(":");
  }

  function escalate(manual: boolean) {
    setLive(true);
    setPrimary((cur) => {
      const i = ROTATION.indexOf(cur);
      const next = ROTATION[(i + 1) % ROTATION.length] ?? "maya";
      const person = PEOPLE.find((p) => p.id === next);
      setEvents((ev) => [...ev, { text: manual ? `Escalated to ${person?.name ?? "next"}` : `Auto-escalated to ${person?.name ?? "next"}`, time: stamp() }]);
      return next;
    });
    setRemain(21);
    if (status === "resolved") setStatus("triggered");
  }

  function acknowledge() {
    setLive(true);
    if (status === "acknowledged") {
      setStatus("resolved");
      setEvents((ev) => [...ev, { text: "You resolved the incident", time: stamp() }]);
      return;
    }
    setStatus("acknowledged");
    setEvents((ev) => [...ev, { text: "You acknowledged", time: stamp() }]);
  }

  const label = status === "triggered" ? "Triggered" : status === "acknowledged" ? "Acknowledged" : "Resolved";
  const ring = status === "triggered" ? remain / 21 : 1;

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinejoin="round" aria-hidden style={{ marginTop: 2 }}>
            <path d="M12 3 2 20h20L12 3z" />
            <path d="M12 10v4M12 17h.01" />
          </svg>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Elevated 5xx on checkout-api</div>
            <div style={{ marginTop: 2, fontFamily: MONO, fontSize: 10, color: t.muted }}>INC-2291 · prod · eu-west-1</div>
          </div>
          <span style={{ border: `1px solid ${t.accent}`, color: t.accent, borderRadius: 8, padding: "2px 7px", fontFamily: MONO, fontSize: 10 }}>SEV-2</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 14 }}>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{clock(elapsed)}</span>
          <span style={{ width: 6, height: 6, borderRadius: 99, background: status === "resolved" ? t.ok : t.accent, boxShadow: status === "resolved" ? "none" : t.accentGlow }} />
          <span style={{ fontSize: 12, color: status === "resolved" ? t.ok : t.accent }}>{label}</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.muted }}>{status === "triggered" ? "Paging" : ""}</span>
        </div>

        <div style={{ display: "flex", gap: 12, marginTop: 12, alignItems: "center" }}>
          <svg width="72" height="72" viewBox="0 0 72 72" aria-hidden>
            <circle cx="36" cy="36" r="28" fill="none" stroke={t.line} strokeWidth="4" strokeDasharray="3 4" />
            <circle
              cx="36"
              cy="36"
              r="28"
              fill="none"
              stroke={t.accent}
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={`${Math.max(0.08, ring) * 176} 176`}
              transform="rotate(-90 36 36)"
              style={{ filter: `drop-shadow(0 0 6px ${t.accent}88)` }}
            />
            <text x="36" y="34" textAnchor="middle" fill={t.ink} fontFamily={SANS} fontSize="14" fontWeight="600">
              {status === "triggered" ? `${remain}s` : status === "acknowledged" ? "Ack" : "Done"}
            </text>
            <text x="36" y="48" textAnchor="middle" fill={t.muted} fontFamily={MONO} fontSize="7">
              {status === "triggered" ? "to escalate" : "on call"}
            </text>
          </svg>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
            {PEOPLE.map((p) => {
              const on = p.id === primary;
              return (
                <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 8, opacity: on || status !== "triggered" ? 1 : 0.8 }}>
                  <span
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 99,
                      display: "grid",
                      placeItems: "center",
                      background: on ? t.accent : t.raised,
                      color: on ? "#141414" : t.ink2,
                      fontSize: 9,
                      fontWeight: 700,
                      boxShadow: on ? t.accentGlow : "none",
                    }}
                  >
                    {p.initials}
                  </span>
                  <span style={{ fontSize: 12 }}>{p.name}</span>
                  <span style={{ fontSize: 10, color: t.muted }}>{on && status === "triggered" ? "Primary" : p.role}</span>
                  {on && status !== "resolved" && <span style={{ marginLeft: "auto", width: 6, height: 6, borderRadius: 99, background: t.ok }} />}
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <button
            type="button"
            onClick={() => escalate(true)}
            disabled={status === "resolved"}
            style={{
              flex: 0.7,
              border: `1px solid ${t.line}`,
              background: "transparent",
              color: status === "resolved" ? t.muted : t.ink,
              borderRadius: 8,
              padding: "8px 8px",
              font: "inherit",
              fontSize: 12,
              cursor: status === "resolved" ? "default" : "pointer",
            }}
          >
            ↑ Escalate
          </button>
          <button
            type="button"
            onClick={acknowledge}
            disabled={status === "resolved"}
            style={{
              flex: 1.3,
              border: 0,
              borderRadius: 8,
              background: status === "resolved" ? t.raised : t.accent,
              color: status === "resolved" ? t.muted : "#141414",
              font: "inherit",
              fontSize: 12.5,
              fontWeight: 650,
              padding: "8px 8px",
              cursor: status === "resolved" ? "default" : "pointer",
              boxShadow: status === "resolved" ? "none" : t.accentGlow,
            }}
          >
            {status === "triggered" ? "Acknowledge" : status === "acknowledged" ? "Resolve" : "Resolved"}
          </button>
        </div>

        <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 6 }}>
          {events.slice(-3).map((ev) => (
            <div key={ev.time + ev.text} style={{ display: "flex", gap: 8, alignItems: "baseline" }}>
              <span style={{ width: 6, height: 6, borderRadius: 99, background: t.accent, flex: "none" }} />
              <span style={{ flex: 1, fontSize: 11, color: t.ink2 }}>{ev.text}</span>
              <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted }}>{ev.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
