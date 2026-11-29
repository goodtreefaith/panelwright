"use client";

// Check-in Map — single file, no dependencies besides React 18+.
// Copy this file into your app as components/check-in-map.tsx and render <CheckInMap />.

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

type Pin = {
  id: string;
  x: number;
  y: number;
  icon: "cup" | "note" | "run" | "tree" | "bowl";
  plus: number;
  initials: string;
  name: string;
  others: number;
  place: string;
  ago: string;
  km: string;
  mins: number;
};

const PINS: Pin[] = [
  { id: "coffee", x: 24, y: 30, icon: "cup", plus: 2, initials: "MC", name: "Maya", others: 2, place: "Bluebird Coffee", ago: "8m ago", km: "0.4 km", mins: 8 },
  { id: "music", x: 46, y: 46, icon: "note", plus: 4, initials: "LP", name: "Leo", others: 3, place: "Riverside Stage", ago: "22m ago", km: "0.8 km", mins: 22 },
  { id: "run", x: 60, y: 58, icon: "run", plus: 0, initials: "NH", name: "Noor", others: 0, place: "River path", ago: "35m ago", km: "1.1 km", mins: 35 },
  { id: "park", x: 74, y: 24, icon: "tree", plus: 1, initials: "IO", name: "Ivy", others: 1, place: "Oak Park", ago: "1h ago", km: "1.4 km", mins: 70 },
  { id: "food", x: 84, y: 48, icon: "bowl", plus: 0, initials: "SR", name: "Sam", others: 0, place: "Night market", ago: "2h ago", km: "1.8 km", mins: 110 },
];

const BLOCKS = [
  { l: 8, t: 12, w: 16, h: 18 },
  { l: 30, t: 8, w: 14, h: 16 },
  { l: 52, t: 10, w: 18, h: 14 },
  { l: 76, t: 8, w: 14, h: 12 },
  { l: 10, t: 58, w: 20, h: 16 },
  { l: 40, t: 68, w: 16, h: 14 },
  { l: 68, t: 64, w: 22, h: 16 },
];

function PinIcon({ icon, color }: { icon: Pin["icon"]; color: string }) {
  const p = { width: 12, height: 12, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  if (icon === "cup") return <svg {...p}><path d="M6 8h10v5a4 4 0 0 1-4 4h-2a4 4 0 0 1-4-4V8Z" /><path d="M16 9h2.2A2.2 2.2 0 0 1 18 13.2H16" /><path d="M8 20h8" /></svg>;
  if (icon === "note") return <svg {...p}><path d="M9 18V6l10-2v12" /><circle cx="7" cy="18" r="2.2" /><circle cx="17" cy="16" r="2.2" /></svg>;
  if (icon === "run") return <svg {...p}><circle cx="14" cy="5" r="1.6" fill={color} stroke="none" /><path d="M8 21l3-6 3 2 3-5" /><path d="M10 10l3 2 4-1" /></svg>;
  if (icon === "tree") return <svg {...p}><path d="M12 21V12" /><path d="M12 13 7 18h10L12 8l-2 3" /></svg>;
  return <svg {...p}><path d="M5 10h14l-1.2 8H6.2L5 10Z" /><path d="M8 10c0-3 8-3 8 0" /></svg>;
}

export default function CheckInMap({
  theme = "dark",
  accent = { h: 193, s: 0.79, v: 0.95 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100, alpha?: number) =>
    alpha === undefined ? `hsl(${accent.h} ${s}% ${l}%)` : `hsl(${accent.h} ${s}% ${l}% / ${alpha})`;
  const onAccent = t.dark ? "#0a0a0a" : "#ffffff";
  const [range, setRange] = useState<"hour" | "today">("today");
  const [sel, setSel] = useState("coffee");
  const [waved, setWaved] = useState<Record<string, boolean>>({});
  const [joined, setJoined] = useState<Record<string, boolean>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const visible = PINS.filter((p) => range === "today" || p.mins <= 60);
  const pin = visible.find((p) => p.id === sel) ?? visible[0];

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
        <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(120% 70% at 50% -10%, ${A(66, accent.s * 100, 0.1)}, transparent 58%)` }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z" /><circle cx="12" cy="10" r="2.2" fill={t.bg} /></svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Friends nearby</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 1, padding: 2, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
          {(["hour", "today"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                setRange(k);
                const next = PINS.filter((p) => k === "today" || p.mins <= 60);
                if (!next.some((p) => p.id === sel) && next[0]) setSel(next[0].id);
              }}
              aria-pressed={range === k}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 7px",
                font: "inherit",
                fontSize: 9.5,
                cursor: "pointer",
                background: range === k ? t.raised : "transparent",
                color: range === k ? t.ink : t.muted,
                boxShadow: range === k ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {k === "hour" ? "Last hour" : "Today"}
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 8, marginTop: 10 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1 }}>{visible.length}</span>
        <span style={{ fontSize: 12, color: t.ink2 }}>{range === "today" ? "check-ins today" : "check-ins last hour"}</span>
      </div>

      <div style={{ position: "relative", marginTop: 10, height: 168, borderRadius: 12, background: t.sunken, border: `1px solid ${t.line}`, overflow: "hidden" }}>
        <div aria-hidden style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(${t.line} 1px, transparent 1px), linear-gradient(90deg, ${t.line} 1px, transparent 1px)`, backgroundSize: "36px 28px" }} />
        {BLOCKS.map((b, i) => (
          <div key={i} style={{ position: "absolute", left: `${b.l}%`, top: `${b.t}%`, width: `${b.w}%`, height: `${b.h}%`, borderRadius: 4, background: t.dark ? "#121212" : "#ececeb", border: `1px solid ${t.line}` }} />
        ))}
        <svg viewBox="0 0 320 168" width="100%" height="168" style={{ position: "absolute", inset: 0 }} aria-hidden>
          <path d="M0 108 C 50 88, 90 130, 150 112 S 240 78, 320 104 L 320 132 C 240 112, 200 150, 140 136 S 50 118, 0 132 Z" fill={A(42, accent.s * 100, t.dark ? 0.55 : 0.35)} />
          <path d="M0 116 C 60 98, 100 138, 160 120 S 250 92, 320 112" fill="none" stroke={A(70, accent.s * 100, 0.7)} strokeWidth="2" />
        </svg>
        <span style={{ position: "absolute", left: 8, bottom: 8, fontSize: 9, color: t.ink2, background: t.dark ? "rgba(0,0,0,0.45)" : "rgba(255,255,255,0.8)", border: `1px solid ${t.line}`, borderRadius: 6, padding: "3px 6px" }}>
          Riverside district
        </span>
        {visible.map((p) => {
          const on = pin?.id === p.id;
          const size = on ? 32 : 24;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setSel(p.id)}
              aria-label={p.place}
              aria-pressed={on}
              style={{
                position: "absolute",
                left: `${p.x}%`,
                top: `${p.y}%`,
                transform: "translate(-50%, -50%)",
                width: size,
                height: size,
                borderRadius: "50% 50% 50% 0",
                rotate: "-45deg",
                border: on ? `2px solid ${t.bg}` : "none",
                background: t.accent,
                boxShadow: on ? `0 0 0 2px ${t.accent}, 0 0 14px ${A(62, accent.s * 100, 0.55)}` : "none",
                cursor: "pointer",
                padding: 0,
                display: "grid",
                placeItems: "center",
              }}
            >
              <span style={{ rotate: "45deg", display: "grid" }}>
                <PinIcon icon={p.icon} color={onAccent} />
              </span>
              {p.plus > 0 && (
                <span style={{ position: "absolute", top: -8, right: -10, rotate: "45deg", fontSize: 8, fontWeight: 750, color: t.ink, background: t.bg, borderRadius: 6, padding: "0 3px", border: `1px solid ${t.line}` }}>
                  +{p.plus}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {pin && (
        <div style={{ position: "relative", marginTop: 10, display: "flex", alignItems: "center", gap: 8, padding: "8px 8px", borderRadius: 12, border: `1px solid ${t.line}`, background: t.sunken }}>
          <span style={{ width: 28, height: 28, borderRadius: "50%", background: t.accent, color: onAccent, display: "grid", placeItems: "center", fontSize: 9, fontWeight: 750, flex: "0 0 auto" }}>{pin.initials}</span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 640 }}>{pin.name}{pin.others ? ` + ${pin.others} other${pin.others === 1 ? "" : "s"}` : ""}{checked[pin.id] ? " · you" : ""}</div>
            <div style={{ fontSize: 10, color: t.muted, marginTop: 1, display: "flex", alignItems: "center", gap: 4 }}>
              <PinIcon icon={pin.icon} color={t.accent} />
              {pin.place} · {pin.ago} · {pin.km}
            </div>
          </div>
          <button type="button" onClick={() => setWaved((m) => ({ ...m, [pin.id]: !m[pin.id] }))} aria-pressed={!!waved[pin.id]} style={{ marginLeft: "auto", height: 26, padding: "0 8px", borderRadius: 8, border: `1px solid ${t.line}`, background: "transparent", color: waved[pin.id] ? t.accent : t.ink2, font: "inherit", fontSize: 10.5, cursor: "pointer" }}>
            {waved[pin.id] ? "Waved" : "Wave"}
          </button>
          <button type="button" onClick={() => setJoined((m) => ({ ...m, [pin.id]: !m[pin.id] }))} aria-pressed={!!joined[pin.id]} style={{ height: 26, padding: "0 10px", borderRadius: 8, border: 0, background: joined[pin.id] ? t.raised : t.accent, color: joined[pin.id] ? t.ink : onAccent, font: "inherit", fontSize: 10.5, fontWeight: 650, cursor: "pointer" }}>
            {joined[pin.id] ? "Joined" : "Join"}
          </button>
        </div>
      )}

      <button
        type="button"
        disabled={!pin}
        onClick={() => pin && setChecked((m) => ({ ...m, [pin.id]: !m[pin.id] }))}
        style={{
          position: "relative",
          marginTop: 10,
          width: "100%",
          height: 34,
          borderRadius: 10,
          border: 0,
          background: t.accent,
          color: onAccent,
          font: "inherit",
          fontSize: 12.5,
          fontWeight: 680,
          cursor: "pointer",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          boxShadow: `0 0 18px ${A(62, accent.s * 100, 0.4)}`,
        }}
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z" /></svg>
        {pin && checked[pin.id] ? "Checked in" : "Check in here"}
      </button>
    </div>
  );
}
