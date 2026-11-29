"use client";

// Status Picker — single file, no dependencies besides React 18+.
// Copy this file into your app as components/status-picker.tsx and render <StatusPicker />.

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

type StatusId = "meeting" | "commute" | "focus" | "sick" | "vacation";
type Avail = "active" | "away" | "dnd";
type Clear = "30m" | "1h" | "4h" | "today" | "never";

const STATUSES: { id: StatusId; label: string; hint: string; clear: Clear }[] = [
  { id: "meeting", label: "In a meeting", hint: "1h", clear: "1h" },
  { id: "commute", label: "Commuting", hint: "30m", clear: "30m" },
  { id: "focus", label: "Focusing", hint: "4h", clear: "4h" },
  { id: "sick", label: "Out sick", hint: "Today", clear: "today" },
  { id: "vacation", label: "On vacation", hint: "Don't clear", clear: "never" },
];

const CLOCK: Record<Clear, string> = {
  "30m": "30:00",
  "1h": "59:59",
  "4h": "3:59:59",
  today: "Today",
  never: "—",
};

const CLEARS: { id: Clear; label: string }[] = [
  { id: "30m", label: "30m" },
  { id: "1h", label: "1h" },
  { id: "4h", label: "4h" },
  { id: "today", label: "Today" },
  { id: "never", label: "Never" },
];

export default function StatusPicker({
  theme = "dark",
  accent = { h: 40, s: 0.84, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const on = t.dark ? "#1a1204" : "#fff";
  const [status, setStatus] = useState<StatusId | null>("focus");
  const [avail, setAvail] = useState<Avail>("dnd");
  const [clear, setClear] = useState<Clear>("1h");
  const [saved, setSaved] = useState(false);

  const current = STATUSES.find((s) => s.id === status);
  const paused = avail === "dnd";

  const pickStatus = (id: StatusId) => {
    const row = STATUSES.find((s) => s.id === id);
    setStatus(id);
    if (row) setClear(row.clear);
    setSaved(false);
  };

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(100% 40% at 50% -10%, ${t.accent}18, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", gap: 10 }}>
        <div style={{ position: "relative", width: 42, height: 42, flexShrink: 0 }}>
          <div style={{ width: 42, height: 42, borderRadius: "50%", background: t.accent, color: on, display: "grid", placeItems: "center", fontWeight: 750, boxShadow: t.accentGlow }}>
            RB
          </div>
          {current && (
            <span style={{ position: "absolute", right: -2, bottom: -2, width: 16, height: 16, borderRadius: "50%", background: t.bg, border: `1px solid ${t.line}`, display: "grid", placeItems: "center" }}>
              <Mark id={current.id} color={t.accent} size={10} />
            </span>
          )}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 650 }}>Riley Brooks</div>
          {current && (
            <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 2, fontSize: 11.5, color: t.ink2 }}>
              <Mark id={current.id} color={t.ink2} size={11} />
              {current.label}
            </div>
          )}
          {paused && (
            <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 2, fontSize: 11, color: t.bad }}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M6 9a6 6 0 0 1 12 0c0 7 2 7 2 9H4c0-2 2-2 2-9" />
                <path d="M10 20a2 2 0 0 0 4 0M4 4l16 16" />
              </svg>
              Notifications paused
            </div>
          )}
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontFamily: MONO, fontSize: 8.5, letterSpacing: "0.12em", color: t.muted }}>CLEARS IN</div>
          <div style={{ fontFamily: MONO, fontSize: 16, fontWeight: 650, color: t.accent, fontVariantNumeric: "tabular-nums" }}>{CLOCK[clear]}</div>
        </div>
      </div>

      {current && (
        <div
          style={{
            position: "relative",
            marginTop: 12,
            display: "flex",
            alignItems: "center",
            gap: 8,
            borderRadius: 10,
            border: `1px solid ${t.line}`,
            background: t.sunken,
            padding: "8px 8px 8px 10px",
          }}
        >
          <Mark id={current.id} color={t.ink2} size={13} />
          <span style={{ flex: 1, fontSize: 12.5 }}>{current.label}</span>
          <button
            onClick={() => setStatus(null)}
            aria-label="Clear status"
            style={{ width: 22, height: 22, borderRadius: 6, border: 0, background: "transparent", color: t.muted, cursor: "pointer", display: "grid", placeItems: "center" }}
          >
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
              <path d="M2 2l6 6M8 2 2 8" />
            </svg>
          </button>
        </div>
      )}

      <div style={{ position: "relative", marginTop: 8 }}>
        {STATUSES.map((row) => {
          const active = status === row.id;
          return (
            <button
              key={row.id}
              onClick={() => pickStatus(row.id)}
              aria-pressed={active}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: 8,
                borderRadius: 10,
                border: `1px solid ${active ? t.accent : "transparent"}`,
                background: active ? t.accentSoft : "transparent",
                color: t.ink,
                font: "inherit",
                fontSize: 12.5,
                padding: "8px 10px",
                cursor: "pointer",
                textAlign: "left",
                boxShadow: active ? t.accentGlow : "none",
              }}
            >
              <Mark id={row.id} color={active ? t.accent : t.ink2} size={14} />
              <span style={{ flex: 1 }}>{row.label}</span>
              <span style={{ fontSize: 11, color: active ? t.accent : t.muted }}>{row.hint}</span>
            </button>
          );
        })}
      </div>

      <div style={{ position: "relative", marginTop: 12, fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>AVAILABILITY</div>
      <div style={{ position: "relative", display: "flex", gap: 6, marginTop: 8 }}>
        {(
          [
            { id: "active" as const, label: "Active", dot: t.ok },
            { id: "away" as const, label: "Away", dot: t.warn },
            { id: "dnd" as const, label: "Do not disturb", dot: t.bad },
          ]
        ).map((item) => {
          const active = avail === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setAvail(item.id);
                setSaved(false);
              }}
              aria-pressed={active}
              style={{
                flex: 1,
                borderRadius: 8,
                border: `1px solid ${active ? item.dot : t.line}`,
                background: active ? t.raised : "transparent",
                color: t.ink,
                font: "inherit",
                fontSize: 10.5,
                padding: "6px 4px",
                cursor: "pointer",
                display: "inline-flex",
                justifyContent: "center",
                alignItems: "center",
                gap: 5,
              }}
            >
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: item.dot }} />
              {item.label}
            </button>
          );
        })}
      </div>

      <div style={{ position: "relative", marginTop: 14, fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>CLEAR AFTER</div>
      <div style={{ position: "relative", display: "flex", gap: 6, marginTop: 8 }}>
        {CLEARS.map((item) => {
          const active = clear === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setClear(item.id);
                setSaved(false);
              }}
              aria-pressed={active}
              style={{
                flex: 1,
                borderRadius: 8,
                border: `1px solid ${active ? t.accent : t.line}`,
                background: active ? t.accentSoft : "transparent",
                color: active ? t.accent : t.ink2,
                font: "inherit",
                fontSize: 10.5,
                fontWeight: active ? 700 : 500,
                padding: "6px 0",
                cursor: "pointer",
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <button
        onClick={() => setSaved(true)}
        style={{
          position: "relative",
          marginTop: 14,
          width: "100%",
          border: 0,
          borderRadius: 8,
          background: t.accent,
          color: on,
          font: "inherit",
          fontSize: 13,
          fontWeight: 700,
          padding: "11px 12px",
          cursor: "pointer",
          boxShadow: t.accentGlow,
        }}
      >
        {saved ? "Status saved" : "Save status"}
      </button>
    </div>
  );
}

function Mark({ id, color, size }: { id: StatusId; color: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {id === "meeting" && (
        <>
          <rect x="4" y="5" width="16" height="15" rx="2" />
          <path d="M8 3v4M16 3v4M4 10h16" />
        </>
      )}
      {id === "commute" && (
        <>
          <rect x="4" y="10" width="16" height="6" rx="2" />
          <path d="M6 10 8 6h8l2 4M7 16v2M17 16v2" />
        </>
      )}
      {id === "focus" && (
        <>
          <path d="M4 13a8 8 0 0 1 16 0" />
          <path d="M4 13v2a2 2 0 0 0 2 2h1v-4M20 13v2a2 2 0 0 1-2 2h-1v-4" />
        </>
      )}
      {id === "sick" && <path d="M12 4v8M10 6h4M12 12a5 5 0 1 0 0 8 5 5 0 0 0 0-8z" />}
      {id === "vacation" && (
        <>
          <path d="M3 13h11l7-4v2l-7 3" />
          <path d="M7 13v3h6" />
        </>
      )}
    </svg>
  );
}
