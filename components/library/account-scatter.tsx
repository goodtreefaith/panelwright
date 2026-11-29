"use client";

// Account Scatter — single file, no dependencies besides React 18+.
// Copy this file into your app as components/account-scatter.tsx and render <AccountScatter />.

import { useRef, useState } from "react";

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

type Zone = "risk" | "champ" | "nurture" | "upsell";

const DOTS: { id: string; name: string; x: number; y: number; seats: number; zone: Zone }[] = [
  { id: "a1", name: "Northwind", x: 0.22, y: 0.78, seats: 42, zone: "risk" },
  { id: "a2", name: "Hooli", x: 0.34, y: 0.7, seats: 24, zone: "risk" },
  { id: "a3", name: "Initech", x: 0.42, y: 0.84, seats: 16, zone: "risk" },
  { id: "c1", name: "Umbrella", x: 0.58, y: 0.62, seats: 48, zone: "champ" },
  { id: "c2", name: "Globex", x: 0.66, y: 0.76, seats: 30, zone: "champ" },
  { id: "c3", name: "Acme", x: 0.74, y: 0.68, seats: 18, zone: "champ" },
  { id: "c4", name: "Stark", x: 0.8, y: 0.82, seats: 36, zone: "champ" },
  { id: "c5", name: "Wayne", x: 0.88, y: 0.74, seats: 14, zone: "champ" },
  { id: "c6", name: "Oscorp", x: 0.93, y: 0.86, seats: 12, zone: "champ" },
  { id: "c7", name: "Pied Piper", x: 0.62, y: 0.9, seats: 22, zone: "champ" },
  { id: "c8", name: "Massive", x: 0.71, y: 0.58, seats: 26, zone: "champ" },
  { id: "c9", name: "Vandelay", x: 0.84, y: 0.6, seats: 10, zone: "champ" },
  { id: "c10", name: "Soylent", x: 0.55, y: 0.72, seats: 20, zone: "champ" },
  { id: "c11", name: "Cyberdyne", x: 0.77, y: 0.92, seats: 16, zone: "champ" },
  { id: "c12", name: "Tyrell", x: 0.9, y: 0.66, seats: 28, zone: "champ" },
  { id: "n1", name: "Bluth", x: 0.1, y: 0.22, seats: 8, zone: "nurture" },
  { id: "n2", name: "Dunder", x: 0.2, y: 0.34, seats: 14, zone: "nurture" },
  { id: "n3", name: "Wonka", x: 0.16, y: 0.12, seats: 6, zone: "nurture" },
  { id: "n4", name: "Prestige", x: 0.32, y: 0.2, seats: 11, zone: "nurture" },
  { id: "n5", name: "Initrode", x: 0.4, y: 0.32, seats: 18, zone: "nurture" },
  { id: "u1", name: "Rekall", x: 0.6, y: 0.28, seats: 22, zone: "upsell" },
  { id: "u2", name: "Aperture", x: 0.74, y: 0.18, seats: 12, zone: "upsell" },
  { id: "u3", name: "Black Mesa", x: 0.86, y: 0.36, seats: 20, zone: "upsell" },
  { id: "u4", name: "VersaLife", x: 0.68, y: 0.1, seats: 9, zone: "upsell" },
];

type Rect = { x: number; y: number; w: number; h: number };

function norm(x0: number, y0: number, x1: number, y1: number): Rect {
  return {
    x: Math.min(x0, x1),
    y: Math.min(y0, y1),
    w: Math.abs(x1 - x0),
    h: Math.abs(y1 - y0),
  };
}

export default function AccountScatter({
  theme = "dark",
  accent = { h: 257, s: 0.62, v: 0.98 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const plotRef = useRef<HTMLDivElement>(null);
  const origin = useRef({ x: 0, y: 0 });
  const [drag, setDrag] = useState<Rect | null>(null);
  const [picked, setPicked] = useState<string[]>([]);

  const point = (clientX: number, clientY: number) => {
    const box = plotRef.current?.getBoundingClientRect();
    if (!box) return { x: 0, y: 0 };
    return { x: clientX - box.left, y: clientY - box.top };
  };

  const focus = picked.length ? DOTS.filter((d) => picked.includes(d.id)) : DOTS;
  const champs = focus.filter((d) => d.zone === "champ").length;
  const risk = focus.filter((d) => d.zone === "risk").length;

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 15,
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
            background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 55%), radial-gradient(80% 46% at 50% 120%, ${t.accent}20, transparent 64%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
            <rect x="4" y="4" width="6" height="6" rx="1" />
            <rect x="14" y="4" width="6" height="6" rx="1" />
            <rect x="4" y="14" width="6" height="6" rx="1" />
            <rect x="14" y="14" width="6" height="6" rx="1" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Accounts</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
            {picked.length ? `${picked.length} SELECTED` : "DRAG TO SELECT"}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 12 }}>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
            {focus.length}
          </span>
          <span style={{ fontSize: 12, color: t.ink2 }}>{picked.length ? "selected" : "accounts"}</span>
        </div>
        <div style={{ marginTop: 3, fontSize: 11, color: t.muted }}>
          {champs} champions
          <span style={{ color: t.bad }}> · {risk} at risk</span>
          <span> · bubble size is seats</span>
        </div>

        <div
          ref={plotRef}
          onPointerDown={(e) => {
            const p = point(e.clientX, e.clientY);
            origin.current = p;
            e.currentTarget.setPointerCapture(e.pointerId);
            setDrag({ x: p.x, y: p.y, w: 0, h: 0 });
          }}
          onPointerMove={(e) => {
            if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
            const p = point(e.clientX, e.clientY);
            setDrag(norm(origin.current.x, origin.current.y, p.x, p.y));
          }}
          onPointerUp={(e) => {
            const p = point(e.clientX, e.clientY);
            const r = norm(origin.current.x, origin.current.y, p.x, p.y);
            setDrag(null);
            if (r.w < 6 && r.h < 6) {
              setPicked([]);
              return;
            }
            const box = plotRef.current?.getBoundingClientRect();
            if (!box) return;
            setPicked(
              DOTS.filter((d) => {
                const cx = d.x * box.width;
                const cy = (1 - d.y) * box.height;
                return cx >= r.x && cx <= r.x + r.w && cy >= r.y && cy <= r.y + r.h;
              }).map((d) => d.id),
            );
          }}
          style={{
            position: "relative",
            height: 188,
            marginTop: 12,
            borderRadius: 10,
            touchAction: "none",
            cursor: "crosshair",
            userSelect: "none",
          }}
        >
          <div style={{ position: "absolute", left: 0, top: 0, width: "50%", height: "46%", background: `${t.bad}18`, borderRadius: "8px 0 0 0" }} />
          <div style={{ position: "absolute", right: 0, top: 0, width: "50%", height: "46%", background: `${t.accent}16`, borderRadius: "0 8px 0 0" }} />
          <div style={{ position: "absolute", left: "50%", top: 8, bottom: 22, borderLeft: `1px dashed ${t.lineStrong}` }} />
          <div style={{ position: "absolute", left: 8, right: 8, top: "46%", borderTop: `1px dashed ${t.lineStrong}` }} />

          {[
            { label: "AT RISK", color: t.bad, left: 8, top: 6 },
            { label: "CHAMPIONS", color: t.accent, right: 8, top: 6 },
            { label: "NURTURE", color: t.muted, left: 8, bottom: 22 },
            { label: "UPSELL", color: t.muted, right: 8, bottom: 22 },
          ].map((q) => (
            <span
              key={q.label}
              style={{
                position: "absolute",
                left: q.left,
                right: q.right,
                top: q.top,
                bottom: q.bottom,
                fontFamily: MONO,
                fontSize: 8,
                letterSpacing: "0.12em",
                color: q.color,
                textAlign: q.right != null ? "right" : "left",
              }}
            >
              {q.label}
            </span>
          ))}

          {DOTS.map((d) => {
            const on = picked.includes(d.id);
            const dim = picked.length > 0 && !on;
            const size = 9 + d.seats * 0.28;
            return (
              <div
                key={d.id}
                title={`${d.name} · ${d.seats} seats`}
                style={{
                  position: "absolute",
                  left: `${d.x * 100}%`,
                  top: `${(1 - d.y) * 100}%`,
                  width: size,
                  height: size,
                  borderRadius: 999,
                  transform: "translate(-50%, -50%)",
                  background: d.zone === "risk" ? t.bad : t.accent,
                  opacity: dim ? 0.2 : d.zone === "champ" ? 0.92 : d.zone === "risk" ? 0.9 : 0.5,
                  boxShadow: on || d.zone === "champ" ? `0 0 12px ${d.zone === "risk" ? t.bad : t.accent}88` : "none",
                  outline: on ? `1.5px solid ${t.ink}` : "none",
                  outlineOffset: 2,
                }}
              />
            );
          })}

          {drag && drag.w > 0 && (
            <div
              style={{
                position: "absolute",
                left: drag.x,
                top: drag.y,
                width: drag.w,
                height: drag.h,
                border: `1px solid ${t.accent}`,
                background: `${t.accent}22`,
                borderRadius: 4,
                pointerEvents: "none",
              }}
            />
          )}

          <div style={{ position: "absolute", left: 4, right: 4, bottom: 2, display: "flex", justifyContent: "space-between", pointerEvents: "none" }}>
            <span style={{ fontFamily: MONO, fontSize: 8, letterSpacing: "0.08em", color: t.muted }}>USAGE, LOW TO HIGH</span>
            <span style={{ fontFamily: MONO, fontSize: 8, letterSpacing: "0.08em", color: t.muted }}>HEIGHT IS MRR</span>
          </div>
        </div>
      </div>
    </div>
  );
}
