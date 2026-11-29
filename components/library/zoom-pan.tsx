"use client";

// Zoom Pan — single file, no dependencies besides React 18+.
// Copy this file into your app as components/zoom-pan.tsx and render <ZoomPan />.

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

const WORLD_W = 920;
const WORLD_H = 480;
const VIEW_H = 206;
const MIN_Z = 0.2;
const MAX_Z = 1.25;
const FIT = 0.34;

const NODES = [
  { id: "signup", label: "Signup", x: 40, y: 148, w: 200, h: 78 },
  { id: "onboarding", label: "Onboarding", x: 330, y: 48, w: 270, h: 78 },
  { id: "activation", label: "Activation", x: 670, y: 140, w: 220, h: 78 },
  { id: "trial", label: "Trial", x: 160, y: 310, w: 180, h: 78 },
  { id: "paid", label: "Paid", x: 450, y: 330, w: 170, h: 78 },
];

const EDGES: Array<[string, string]> = [
  ["signup", "onboarding"],
  ["onboarding", "activation"],
  ["signup", "trial"],
  ["trial", "paid"],
  ["onboarding", "paid"],
  ["activation", "paid"],
];

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

function center(id: string) {
  const n = NODES.find((node) => node.id === id) ?? NODES[0];
  return { x: n.x + n.w / 2, y: n.y + n.h / 2 };
}

export default function ZoomPan({
  theme = "dark",
  accent = { h: 193, s: 0.74, v: 0.77 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const viewRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(FIT);
  const [pan, setPan] = useState({ x: 8, y: 22 });
  const [grabbing, setGrabbing] = useState(false);
  const live = useRef({ zoom: FIT, pan: { x: 8, y: 22 } });
  const drag = useRef<{ sx: number; sy: number; ox: number; oy: number; moved: boolean } | null>(null);
  const slider = useRef<HTMLDivElement>(null);
  const gid = `zp-${Math.round(accent.h)}`;

  const commit = (z: number, p: { x: number; y: number }) => {
    const next = { zoom: z, pan: p };
    live.current = next;
    setZoom(z);
    setPan(p);
  };

  const clampPan = (x: number, y: number, z: number) => {
    const el = viewRef.current;
    const vw = el?.clientWidth || 328;
    const w = WORLD_W * z;
    const h = WORLD_H * z;
    return {
      x: clamp(x, Math.min(60 - w, vw - 60), Math.max(60 - w, vw - 60)),
      y: clamp(y, Math.min(40 - h, VIEW_H - 40), Math.max(40 - h, VIEW_H - 40)),
    };
  };

  const zoomAt = (next: number, ox: number, oy: number) => {
    const prev = live.current.zoom || 1;
    const z = clamp(next, MIN_Z, MAX_Z);
    const p = live.current.pan;
    const wx = (ox - p.x) / prev;
    const wy = (oy - p.y) / prev;
    commit(z, clampPan(ox - wx * z, oy - wy * z, z));
  };

  const zoomCenter = (next: number) => {
    const el = viewRef.current;
    const vw = el?.clientWidth || 328;
    zoomAt(next, vw / 2, VIEW_H / 2);
  };

  const fit = () => {
    const el = viewRef.current;
    const vw = el?.clientWidth || 328;
    commit(FIT, { x: (vw - WORLD_W * FIT) / 2, y: (VIEW_H - WORLD_H * FIT) / 2 });
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { sx: e.clientX, sy: e.clientY, ox: live.current.pan.x, oy: live.current.pan.y, moved: false };
    setGrabbing(true);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (Math.hypot(dx, dy) > 3) d.moved = true;
    commit(live.current.zoom, clampPan(d.ox + dx, d.oy + dy, live.current.zoom));
  };
  const onUp = () => {
    drag.current = null;
    setGrabbing(false);
  };

  const setFromSlider = (clientX: number) => {
    const r = slider.current?.getBoundingClientRect();
    if (!r) return;
    const f = clamp((clientX - r.left) / (r.width || 1), 0, 1);
    zoomCenter(MIN_Z + f * (MAX_Z - MIN_Z));
  };

  const pct = ((zoom - MIN_Z) / (MAX_Z - MIN_Z || 1)) * 100;
  const mmW = 92;
  const mmH = 54;
  const sx = mmW / WORLD_W;
  const sy = mmH / WORLD_H;
  const vw = viewRef.current?.clientWidth || 328;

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

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <circle cx="6" cy="7" r="2" />
          <circle cx="17" cy="8" r="2" />
          <circle cx="12" cy="17" r="2" />
          <path d="M8 8.2 15 8.6M7.2 8.8 10.6 15.2M16.2 9.8 13.4 15.2" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Journey map</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 11, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          {Math.round(zoom * 100)}%
        </span>
      </div>

      <div
        ref={viewRef}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onDoubleClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          zoomAt(live.current.zoom * 1.35, e.clientX - r.left, e.clientY - r.top);
        }}
        onWheel={(e) => {
          e.preventDefault();
          const r = e.currentTarget.getBoundingClientRect();
          zoomAt(live.current.zoom * Math.exp(-e.deltaY * 0.0012), e.clientX - r.left, e.clientY - r.top);
        }}
        style={{
          position: "relative",
          marginTop: 12,
          height: VIEW_H,
          borderRadius: 14,
          overflow: "hidden",
          background: t.sunken,
          border: `1px solid ${t.line}`,
          cursor: grabbing ? "grabbing" : "grab",
          touchAction: "none",
          userSelect: "none",
        }}
      >
        <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, transformOrigin: "0 0" }}>
          <svg width={WORLD_W} height={WORLD_H} viewBox={`0 0 ${WORLD_W} ${WORLD_H}`}>
            <defs>
              <pattern id={gid} width="48" height="48" patternUnits="userSpaceOnUse">
                <path d="M48 0H0V48" fill="none" stroke={t.line} strokeWidth="1" />
              </pattern>
            </defs>
            <rect width={WORLD_W} height={WORLD_H} fill={`url(#${gid})`} />
            {EDGES.map(([a, b]) => {
              const p = center(a);
              const q = center(b);
              return <line key={`${a}-${b}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={t.accent} strokeOpacity="0.55" strokeWidth="3" strokeDasharray="7 8" />;
            })}
            {NODES.map((n) => (
              <g key={n.id}>
                <rect x={n.x} y={n.y} width={n.w} height={n.h} rx="18" fill={t.raised} stroke={t.lineStrong} strokeWidth="2" />
                <rect x={n.x + 16} y={n.y + n.h / 2 - 8} width="16" height="16" rx="4" fill={t.accent} />
                <text x={n.x + 44} y={n.y + n.h / 2 + 10} fill={t.ink} fontFamily={SANS} fontSize="28" fontWeight="600">
                  {n.label}
                </text>
              </g>
            ))}
          </svg>
        </div>

        <svg width={mmW} height={mmH} viewBox={`0 0 ${mmW} ${mmH}`} aria-hidden style={{ position: "absolute", right: 8, bottom: 8, background: t.bg, borderRadius: 6, border: `1px solid ${t.line}` }}>
          {NODES.map((n) => (
            <rect key={n.id} x={n.x * sx} y={n.y * sy} width={Math.max(6, n.w * sx)} height={4} rx="1" fill={t.accent} opacity="0.85" />
          ))}
          <rect
            x={clamp(-pan.x / (zoom || 1), 0, WORLD_W) * sx}
            y={clamp(-pan.y / (zoom || 1), 0, WORLD_H) * sy}
            width={clamp(vw / (zoom || 1), 0, WORLD_W) * sx}
            height={clamp(VIEW_H / (zoom || 1), 0, WORLD_H) * sy}
            fill="none"
            stroke={t.accent}
            strokeWidth="1.4"
          />
        </svg>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8, marginTop: 10 }}>
        <IconBtn label="Zoom out" disabled={zoom <= MIN_Z + 0.001} onClick={() => zoomCenter(zoom / 1.18)} t={t}>
          <path d="M3 8h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </IconBtn>
        <div
          ref={slider}
          role="slider"
          aria-label="Zoom"
          aria-valuemin={Math.round(MIN_Z * 100)}
          aria-valuemax={Math.round(MAX_Z * 100)}
          aria-valuenow={Math.round(zoom * 100)}
          tabIndex={0}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setFromSlider(e.clientX);
          }}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) setFromSlider(e.clientX);
          }}
          onKeyDown={(e) => {
            const dir = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
            if (!dir) return;
            e.preventDefault();
            zoomCenter(zoom + dir * (e.shiftKey ? 0.15 : 0.05));
          }}
          style={{ position: "relative", flex: 1, height: 22, cursor: "pointer", touchAction: "none", outline: "none" }}
        >
          <div style={{ position: "absolute", left: 0, right: 0, top: 4, height: 14, backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 7px)`, opacity: 0.75 }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 9, height: 4, borderRadius: 999, background: t.raised }} />
          <div style={{ position: "absolute", left: 0, top: 9, width: `${pct}%`, height: 4, borderRadius: 999, background: t.accent }} />
          <div style={{ position: "absolute", left: `calc(${pct}% - 7px)`, top: 4, width: 14, height: 14, borderRadius: 999, background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,.4)" }} />
        </div>
        <IconBtn label="Zoom in" disabled={zoom >= MAX_Z - 0.001} onClick={() => zoomCenter(zoom * 1.18)} t={t}>
          <path d="M3 8h10M8 3v10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </IconBtn>
        <button
          onClick={fit}
          style={{
            height: 28,
            display: "flex",
            alignItems: "center",
            gap: 5,
            padding: "0 10px",
            borderRadius: 8,
            border: `1px solid ${t.line}`,
            background: t.raised,
            color: t.ink,
            font: "inherit",
            fontSize: 12,
            cursor: "pointer",
          }}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden>
            <path d="M2 4.5V2h2.5M10 4.5V2H7.5M2 7.5V10h2.5M10 7.5V10H7.5" />
          </svg>
          Fit
        </button>
      </div>
      <div style={{ position: "relative", marginTop: 8, textAlign: "center", fontSize: 10, color: t.muted }}>
        Scroll to zoom · drag to pan · double-click to zoom in
      </div>
    </div>
  );
}

function IconBtn({
  label,
  disabled,
  onClick,
  t,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  t: ReturnType<typeof kit>;
  children: ReactNode;
}) {
  return (
    <button
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      style={{
        width: 28,
        height: 28,
        borderRadius: 8,
        border: `1px solid ${t.line}`,
        background: t.raised,
        color: disabled ? t.muted : t.ink,
        opacity: disabled ? 0.45 : 1,
        cursor: disabled ? "default" : "pointer",
        display: "grid",
        placeItems: "center",
        padding: 0,
      }}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
        {children}
      </svg>
    </button>
  );
}
