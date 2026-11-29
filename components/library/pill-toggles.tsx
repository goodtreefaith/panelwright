"use client";

// Pill Toggles — single file, no dependencies besides React 18+.
// Copy this file into your app as components/pill-toggles.tsx and render <PillToggles />.

import { useRef, useState, type PointerEvent, type ReactNode } from "react";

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

type RoundKey = "moon" | "drop" | "dot" | "bell";

export default function PillToggles({
  theme = "dark",
  accent = { h: 18, s: 0.85, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [bright, setBright] = useState(62);
  const [volume, setVolume] = useState(40);
  const [on, setOn] = useState<Record<RoundKey, boolean>>({ moon: true, drop: true, dot: false, bell: false });
  const [focus, setFocus] = useState<"off" | "on">("off");
  const count = Object.values(on).filter(Boolean).length;

  const toggle = (k: RoundKey) => setOn((p) => ({ ...p, [k]: !p[k] }));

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
        position: "relative",
        overflow: "hidden",
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
      }}
    >
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 88, background: `radial-gradient(80% 100% at 50% 120%, ${t.accent}30, transparent 72%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Control center</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
          {count} ON
        </span>
      </div>

      <div style={{ position: "relative", display: "flex", gap: 10, marginTop: 14, alignItems: "stretch" }}>
        <VSlider t={t} label="Brightness" value={bright} onChange={setBright} icon={<Sun />} />
        <VSlider t={t} label="Volume" value={volume} onChange={setVolume} icon={<Speaker />} ticks />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
          <div style={{ display: "flex", gap: 8 }}>
            <Round t={t} label="Do not disturb" active={on.moon} size={66} onClick={() => toggle("moon")}>
              <Moon />
            </Round>
            <Round t={t} label="Priority" active={on.drop} size={66} onClick={() => toggle("drop")}>
              <Diamond />
            </Round>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <Round t={t} label="Screen" active={on.dot} size={50} onClick={() => toggle("dot")}>
              <Target />
            </Round>
            <Round t={t} label="Alerts" active={on.bell} size={50} onClick={() => toggle("bell")}>
              <Bell />
            </Round>
          </div>
        </div>
      </div>

      <div
        style={{
          position: "relative",
          marginTop: 14,
          display: "flex",
          padding: 3,
          borderRadius: 12,
          background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)",
          border: `1px solid ${t.line}`,
        }}
      >
        {(["off", "on"] as const).map((k) => (
          <button
            key={k}
            aria-pressed={focus === k}
            onClick={() => setFocus(k)}
            style={{
              flex: 1,
              height: 30,
              border: 0,
              borderRadius: 9,
              cursor: "pointer",
              font: "inherit",
              fontSize: 12,
              fontWeight: 580,
              background: focus === k ? t.raised : "transparent",
              color: focus === k ? t.ink : t.muted,
              boxShadow: focus === k ? `0 1px 0 ${t.lineStrong}` : "none",
            }}
          >
            {k === "off" ? "Focus off" : "Focus on"}
          </button>
        ))}
      </div>
    </div>
  );
}

function VSlider({
  t,
  label,
  value,
  onChange,
  icon,
  ticks,
}: {
  t: ReturnType<typeof kit>;
  label: string;
  value: number;
  onChange: (n: number) => void;
  icon: ReactNode;
  ticks?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const fromY = (clientY: number) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const f = 1 - (clientY - r.top) / (r.height || 1);
    onChange(clamp(Math.round(f * 100), 0, 100));
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    fromY(e.clientY);
  };
  return (
    <div
      ref={ref}
      role="slider"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      tabIndex={0}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        fromY(e.clientY);
      }}
      onPointerMove={move}
      onKeyDown={(e) => {
        const dir = e.key === "ArrowUp" || e.key === "ArrowRight" ? 1 : e.key === "ArrowDown" || e.key === "ArrowLeft" ? -1 : 0;
        if (!dir) return;
        e.preventDefault();
        onChange(clamp(value + dir * (e.shiftKey ? 10 : 2), 0, 100));
      }}
      style={{
        width: 64,
        height: 132,
        borderRadius: 32,
        background: t.sunken,
        border: `1px solid ${t.line}`,
        position: "relative",
        overflow: "hidden",
        cursor: "ns-resize",
        touchAction: "none",
        outline: "none",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: `${value}%`,
          background: t.accent,
          boxShadow: value > 4 ? t.accentGlow : "none",
        }}
      />
      <div style={{ position: "absolute", top: 12, left: 0, right: 0, display: "grid", justifyItems: "center", color: "#f5f5f4", zIndex: 1 }}>
        {icon}
        {ticks && (
          <div style={{ marginTop: 8, display: "grid", gap: 3 }}>
            {[0, 1, 2, 3].map((i) => (
              <span key={i} style={{ width: 14 - i, height: 1.5, borderRadius: 1, background: "rgba(255,255,255,0.55)", justifySelf: "center" }} />
            ))}
          </div>
        )}
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 10,
          textAlign: "center",
          color: "#f5f5f4",
          fontSize: 12,
          fontWeight: 650,
          fontVariantNumeric: "tabular-nums",
          zIndex: 1,
          textShadow: "0 1px 2px rgba(0,0,0,.35)",
        }}
      >
        {value}%
      </div>
    </div>
  );
}

function Round({
  t,
  label,
  active,
  size,
  onClick,
  children,
}: {
  t: ReturnType<typeof kit>;
  label: string;
  active: boolean;
  size: number;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      style={{
        width: size,
        height: size,
        borderRadius: 999,
        border: `1px solid ${active ? "transparent" : t.line}`,
        background: active ? t.accent : t.raised,
        color: active ? "#f5f5f4" : t.ink2,
        cursor: "pointer",
        display: "grid",
        placeItems: "center",
        padding: 0,
        boxShadow: active ? t.accentGlow : "none",
      }}
    >
      {children}
    </button>
  );
}

function Sun() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6 18 18M18 6l-1.4 1.4M7.4 16.6 6 18" />
    </svg>
  );
}
function Speaker() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 10v4h3l4 3V7L7 10H4z" />
      <path d="M16 9.5a3.5 3.5 0 0 1 0 5" />
    </svg>
  );
}
function Moon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
      <path d="M15.5 3.5a8.2 8.2 0 1 0 5 12.2A7.2 7.2 0 0 1 15.5 3.5z" />
    </svg>
  );
}
function Diamond() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 3.5 20 12 12 20.5 4 12z" />
    </svg>
  );
}
function Target() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
    </svg>
  );
}
function Bell() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2H4.5L6 16z" />
      <path d="M10 19a2 2 0 0 0 4 0" />
    </svg>
  );
}
