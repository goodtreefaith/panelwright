"use client";

// Joystick — single file, no dependencies besides React 18+.
// Copy this file into your app as components/joystick.tsx and render <Joystick />.

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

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
const NAMES = ["Ahead", "NE", "Starboard", "SE", "Astern", "SW", "Port", "NW"];

function clamp(n: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, n));
}
function heading(deg: number) {
  const a = (deg + 360) % 360;
  return NAMES[Math.round(a / 45) % 8] ?? "Ahead";
}

export default function Joystick({
  theme = "dark",
  accent = { h: 17, s: 0.82, v: 0.97 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const tone = (l: number) => `hsl(${accent.h} ${accent.s * 100}% ${l}%)`;
  const pad = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const held = useRef(new Set<string>());
  const deadDrag = useRef<{ x: number; v: number } | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [dead, setDead] = useState(0.12);

  const mag = Math.min(1, Math.hypot(pos.x, pos.y));
  const power = mag <= dead ? 0 : (mag - dead) / (1 - dead || 1);
  const active = power > 0.004;
  const angle = active ? (Math.atan2(pos.x, -pos.y) * 180) / Math.PI : 0;
  const word = active ? heading(angle) : "Idle";
  const status = active ? word.toUpperCase() : "CENTRED";

  const setFromPoint = (clientX: number, clientY: number) => {
    const r = pad.current?.getBoundingClientRect();
    if (!r) return;
    const max = r.width * 0.32 || 1;
    let x = (clientX - (r.left + r.width / 2)) / max;
    let y = (clientY - (r.top + r.height / 2)) / max;
    const m = Math.hypot(x, y) || 1;
    if (m > 1) {
      x /= m;
      y /= m;
    }
    setPos({ x, y });
  };

  const applyHeld = () => {
    let x = 0;
    let y = 0;
    if (held.current.has("ArrowLeft")) x -= 1;
    if (held.current.has("ArrowRight")) x += 1;
    if (held.current.has("ArrowUp")) y -= 1;
    if (held.current.has("ArrowDown")) y += 1;
    const m = Math.hypot(x, y) || 1;
    if (x === 0 && y === 0) setPos({ x: 0, y: 0 });
    else setPos({ x: x / m, y: y / m });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === " ") {
      e.preventDefault();
      held.current.clear();
      setPos({ x: 0, y: 0 });
      return;
    }
    if (!e.key.startsWith("Arrow")) return;
    e.preventDefault();
    held.current.add(e.key);
    applyHeld();
  };
  const onKeyUp = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!held.current.has(e.key)) return;
    held.current.delete(e.key);
    applyHeld();
  };

  const showX = active ? pos.x : 0;
  const showY = active ? pos.y : 0;
  const ticks = 42;
  const lit = Math.round(power * ticks);

  return (
    <div
      tabIndex={0}
      onKeyDown={onKeyDown}
      onKeyUp={onKeyUp}
      onBlur={() => {
        held.current.clear();
        if (!dragging.current) setPos({ x: 0, y: 0 });
      }}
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
        outline: "none",
      }}
    >
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinejoin="round" aria-hidden>
          <rect x="3" y="8" width="18" height="10" rx="4" />
          <path d="M8 12h.1M16 11v4M14 13h4" strokeLinecap="round" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Steer</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: active ? t.accent : t.muted }}>{status}</span>
      </div>

      <div
        style={{
          marginTop: 12,
          height: 92,
          borderRadius: 12,
          background: t.sunken,
          border: `1px solid ${t.line}`,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <svg width="100%" height="100%" aria-hidden>
          <defs>
            <pattern id="joy-grid" width="16" height="16" patternUnits="userSpaceOnUse">
              <path d="M 16 0 L 0 0 0 16" fill="none" stroke={t.line} />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#joy-grid)" />
        </svg>
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: `translate(calc(-50% + ${showX * 28}px), calc(-50% + ${showY * 22}px)) rotate(${active ? angle : 0}deg)`,
          }}
        >
          <svg width="16" height="18" viewBox="0 0 16 18" aria-hidden>
            <polygon points="8,1 15,17 1,17" fill={t.accent} style={{ filter: `drop-shadow(0 0 4px ${t.accent})` }} />
          </svg>
        </div>
      </div>

      <div style={{ marginTop: 12, display: "flex", gap: 14, alignItems: "center", position: "relative" }}>
        <div
          ref={pad}
          role="slider"
          aria-label="Steering joystick"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(power * 100)}
          onPointerDown={(e: PointerEvent<HTMLDivElement>) => {
            dragging.current = true;
            held.current.clear();
            e.currentTarget.setPointerCapture(e.pointerId);
            setFromPoint(e.clientX, e.clientY);
          }}
          onPointerMove={(e: PointerEvent<HTMLDivElement>) => {
            if (!dragging.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
            setFromPoint(e.clientX, e.clientY);
          }}
          onPointerUp={() => {
            dragging.current = false;
            setPos({ x: 0, y: 0 });
          }}
          style={{
            width: 124,
            height: 124,
            borderRadius: 62,
            position: "relative",
            flex: "0 0 auto",
            background: t.sunken,
            border: `1px solid ${t.line}`,
            touchAction: "none",
            cursor: "grab",
          }}
        >
          <svg width="124" height="124" style={{ position: "absolute", inset: 0 }} aria-hidden>
            {Array.from({ length: 36 }, (_, i) => {
              const a = (i / 36) * Math.PI * 2 - Math.PI / 2;
              const hot = active && Math.abs(Math.atan2(Math.sin(a - (angle * Math.PI) / 180), Math.cos(a - (angle * Math.PI) / 180))) < 0.45;
              const x1 = 62 + Math.cos(a) * 50;
              const y1 = 62 + Math.sin(a) * 50;
              const x2 = 62 + Math.cos(a) * 56;
              const y2 = 62 + Math.sin(a) * 56;
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={hot ? t.accent : t.lineStrong} strokeWidth={hot ? 2 : 1} strokeLinecap="round" />;
            })}
            <circle cx="62" cy="62" r={56 * dead} fill="none" stroke={t.lineStrong} strokeDasharray="2 3" />
          </svg>
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: 36,
              height: 36,
              marginLeft: -18,
              marginTop: -18,
              borderRadius: 18,
              transform: `translate(${pos.x * 36}px, ${pos.y * 36}px)`,
              transition: dragging.current ? "none" : "transform .35s cubic-bezier(.2,.8,.2,1)",
              background: `radial-gradient(circle at 35% 30%, ${tone(78)}, ${t.accent} 46%, ${tone(38)})`,
              boxShadow: t.accentGlow,
            }}
          />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1 }}>{word}</div>
          <Stat label="Angle" value={active ? `${Math.round(angle)}°` : "—"} t={t} />
          <Stat label="Power" value={`${Math.round(power * 100)}%`} t={t} hot={active} />
          <div
            onPointerDown={(e: PointerEvent<HTMLDivElement>) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              deadDrag.current = { x: e.clientX, v: dead };
            }}
            onPointerMove={(e: PointerEvent<HTMLDivElement>) => {
              const d = deadDrag.current;
              if (!d || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
              setDead(Math.round(clamp(d.v + (e.clientX - d.x) / 220, 0, 0.4) * 100) / 100);
            }}
            onPointerUp={() => {
              deadDrag.current = null;
            }}
            onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => {
              if (e.key === "ArrowRight" || e.key === "ArrowUp") {
                e.preventDefault();
                e.stopPropagation();
                setDead((v) => Math.round(clamp(v + 0.01, 0, 0.4) * 100) / 100);
              } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
                e.preventDefault();
                e.stopPropagation();
                setDead((v) => Math.round(clamp(v - 0.01, 0, 0.4) * 100) / 100);
              }
            }}
            tabIndex={0}
            role="slider"
            aria-label="Dead zone"
            aria-valuemin={0}
            aria-valuemax={40}
            aria-valuenow={Math.round(dead * 100)}
            style={{ display: "flex", alignItems: "baseline", marginTop: 6, cursor: "ew-resize", outline: "none" }}
          >
            <span style={{ fontSize: 11.5, color: t.ink2 }}>Dead zone</span>
            <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 12, fontWeight: 650, fontVariantNumeric: "tabular-nums" }}>{Math.round(dead * 100)}%</span>
          </div>
        </div>
      </div>

      <div style={{ marginTop: 12, display: "flex", alignItems: "flex-end", gap: 3, height: 16, position: "relative" }} aria-hidden>
        {Array.from({ length: ticks }, (_, i) => (
          <span
            key={i}
            style={{
              flex: 1,
              height: i % 5 === 0 ? 14 : 8,
              borderRadius: 1,
              background: i < lit ? t.accent : t.lineStrong,
              opacity: i < lit ? 1 : 0.7,
              boxShadow: i === lit - 1 ? t.accentGlow : "none",
            }}
          />
        ))}
      </div>
    </div>
  );
}

function Stat({ label, value, t, hot }: { label: string; value: string; t: ReturnType<typeof kit>; hot?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "baseline", marginTop: 6 }}>
      <span style={{ fontSize: 11.5, color: t.ink2 }}>{label}</span>
      <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 12, fontWeight: 650, color: hot ? t.accent : t.ink, fontVariantNumeric: "tabular-nums" }}>{value}</span>
    </div>
  );
}
