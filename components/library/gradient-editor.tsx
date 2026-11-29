"use client";

// Gradient Editor — single file, no dependencies besides React 18+.
// Copy this file into your app as components/gradient-editor.tsx and render <GradientEditor />.

import { useRef, useState, type PointerEvent } from "react";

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

type Mode = "Linear" | "Radial" | "Conic";
type Stop = { id: string; at: number; color: string };
const MODES: Mode[] = ["Linear", "Radial", "Conic"];
const SWATCHES = ["#FF5A7A", "#FF8A3D", "#F5C542", "#3DDC97", "#2EC8D6", "#5B8CFF", "#7B6BFF", "#FF4FA3", "#FFFFFF", "#161616"];

const PRESETS: { angle: number; stops: Stop[] }[] = [
  {
    angle: 135,
    stops: [
      { id: "p0-0", at: 0.04, color: "#FF8A3D" },
      { id: "p0-1", at: 0.55, color: "#FF5A7A" },
      { id: "p0-2", at: 0.96, color: "#7B6BFF" },
    ],
  },
  {
    angle: 90,
    stops: [
      { id: "p1-0", at: 0, color: "#34D399" },
      { id: "p1-1", at: 0.48, color: "#22D3EE" },
      { id: "p1-2", at: 1, color: "#3B82F6" },
    ],
  },
  {
    angle: 200,
    stops: [
      { id: "p2-0", at: 0, color: "#FBBF24" },
      { id: "p2-1", at: 0.5, color: "#F97316" },
      { id: "p2-2", at: 1, color: "#EC4899" },
    ],
  },
];

function clamp(n: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, n));
}
function hexToRgb(hex: string) {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
function mix(a: string, b: string, t: number) {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  const c = A.map((v, i) => Math.round(v + ((B[i] ?? v) - v) * t));
  return `#${c.map((n) => n.toString(16).padStart(2, "0")).join("")}`;
}
function colorAt(stops: Stop[], at: number) {
  const sorted = [...stops].sort((a, b) => a.at - b.at);
  const prev = [...sorted].reverse().find((s) => s.at <= at) ?? sorted[0];
  const next = sorted.find((s) => s.at >= at) ?? sorted[sorted.length - 1];
  if (!prev || !next || prev.id === next.id) return prev?.color ?? "#FF5A7A";
  const span = next.at - prev.at || 1;
  return mix(prev.color, next.color, (at - prev.at) / span);
}
function gradientCss(mode: Mode, angle: number, stops: Stop[]) {
  const parts = [...stops]
    .sort((a, b) => a.at - b.at)
    .map((s) => `${s.color} ${Math.round(s.at * 100)}%`)
    .join(", ");
  if (mode === "Radial") return `radial-gradient(circle, ${parts})`;
  if (mode === "Conic") return `conic-gradient(from ${Math.round(angle)}deg, ${parts})`;
  return `linear-gradient(${Math.round(angle)}deg, ${parts})`;
}

export default function GradientEditor({
  theme = "dark",
  accent = { h: 16, s: 0.84, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const bar = useRef<HTMLDivElement>(null);
  const dial = useRef<HTMLDivElement>(null);
  const seq = useRef(3);
  const drag = useRef<{ id: string; y0: number; pull: number } | null>(null);
  const dialing = useRef(false);
  const [mode, setMode] = useState<Mode>("Linear");
  const [angle, setAngle] = useState(135);
  const [stops, setStops] = useState<Stop[]>(PRESETS[0].stops);
  const [selected, setSelected] = useState("p0-1");
  const [preset, setPreset] = useState<number | null>(0);
  const [pull, setPull] = useState(0);
  const [copied, setCopied] = useState(false);

  const active = stops.find((s) => s.id === selected) ?? stops[0];
  const css = gradientCss(mode, angle, stops);

  const nudgeAngle = (delta: number) => {
    setPreset(null);
    setAngle((a) => (a + delta + 360) % 360);
  };

  const onDialDown = (e: PointerEvent<HTMLDivElement>) => {
    dialing.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    setFromDial(e.clientX, e.clientY);
  };
  const setFromDial = (x: number, y: number) => {
    const r = dial.current?.getBoundingClientRect();
    if (!r) return;
    const dx = x - (r.left + r.width / 2);
    const dy = y - (r.top + r.height / 2);
    const deg = (Math.atan2(dx, -dy) * 180) / Math.PI;
    setPreset(null);
    setAngle((deg + 360) % 360);
  };

  const onStopDown = (e: PointerEvent<HTMLButtonElement>, id: string) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id, y0: e.clientY, pull: 0 };
    setSelected(id);
    setPreset(null);
  };
  const onStopMove = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    const box = bar.current?.getBoundingClientRect();
    if (!d || !box || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const at = clamp((e.clientX - box.left) / (box.width || 1), 0, 1);
    d.pull = e.clientY - d.y0;
    setPull(d.id === selected ? d.pull : 0);
    setStops((prev) => prev.map((s) => (s.id === d.id ? { ...s, at } : s)));
  };
  const onStopUp = () => {
    const d = drag.current;
    drag.current = null;
    setPull(0);
    if (d && d.pull > 36 && stops.length > 2) {
      const removed = d.id;
      const rest = stops.filter((s) => s.id !== removed);
      setStops(rest);
      setSelected((cur) => (cur === removed ? rest[0]?.id ?? cur : cur));
    }
  };

  const addStop = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).dataset.stop) return;
    const box = e.currentTarget.getBoundingClientRect();
    const at = clamp((e.clientX - box.left) / (box.width || 1), 0.02, 0.98);
    const id = `s${seq.current++}`;
    const color = colorAt(stops, at);
    setStops((prev) => [...prev, { id, at, color }]);
    setSelected(id);
    setPreset(null);
  };

  const applyPreset = (i: number) => {
    const p = PRESETS[i];
    if (!p) return;
    setPreset(i);
    setAngle(p.angle);
    setStops(p.stops.map((s) => ({ ...s })));
    setSelected(p.stops[1]?.id ?? p.stops[0]?.id ?? "");
    setMode("Linear");
  };

  const copy = () => {
    const text = `background: ${css};`;
    navigator.clipboard?.writeText(text).catch(() => undefined);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  };

  const needle = ((angle - 90) * Math.PI) / 180;

  return (
    <div
      onKeyDown={(e) => {
        const tag = (e.target as HTMLElement).dataset.dial;
        if (tag) return;
        if ((e.key === "Backspace" || e.key === "Delete") && active) {
          e.preventDefault();
          setStops((prev) => (prev.length <= 2 ? prev : prev.filter((s) => s.id !== active.id)));
        }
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
      }}
    >
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" aria-hidden>
          <defs>
            <linearGradient id="ge-ico" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={t.accent} />
              <stop offset="1" stopColor={t.ink2} />
            </linearGradient>
          </defs>
          <rect x="3" y="5" width="18" height="14" rx="2" fill="url(#ge-ico)" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Gradient</span>
        <div
          style={{
            marginLeft: "auto",
            display: "flex",
            gap: 1,
            padding: 2,
            borderRadius: 7,
            background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)",
            border: `1px solid ${t.line}`,
          }}
        >
          {MODES.map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 8px",
                font: "inherit",
                fontSize: 10,
                fontWeight: 600,
                cursor: "pointer",
                background: mode === m ? t.raised : "transparent",
                color: mode === m ? t.ink : t.muted,
                boxShadow: mode === m ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 12, height: 92, borderRadius: 12, background: css, border: `1px solid ${t.line}`, position: "relative" }} />

      <div
        ref={bar}
        onPointerDown={addStop}
        style={{
          position: "relative",
          marginTop: 16,
          height: 28,
          display: "flex",
          alignItems: "center",
          touchAction: "none",
        }}
      >
        <div style={{ position: "absolute", left: 6, right: 6, height: 10, borderRadius: 5, background: css, boxShadow: `inset 0 0 0 1px ${t.line}` }} />
        {stops.map((s) => {
          const on = s.id === selected;
          return (
            <button
              key={s.id}
              type="button"
              data-stop="1"
              aria-label={`Color stop ${Math.round(s.at * 100)} percent`}
              onPointerDown={(e) => onStopDown(e, s.id)}
              onPointerMove={onStopMove}
              onPointerUp={onStopUp}
              style={{
                position: "absolute",
                left: `calc(6px + (100% - 12px) * ${s.at})`,
                top: "50%",
                width: 12,
                height: 22,
                transform: "translate(-50%, -50%)",
                borderRadius: 6,
                border: on ? "2px solid #fff" : `2px solid ${t.bg}`,
                background: s.color,
                boxShadow: on ? `0 0 0 1px ${t.ink}, ${t.accentGlow}` : "0 1px 3px rgba(0,0,0,0.45)",
                padding: 0,
                cursor: "ew-resize",
                opacity: on && pull > 12 ? Math.max(0.35, 1 - pull / 90) : 1,
                zIndex: on ? 2 : 1,
              }}
            />
          );
        })}
      </div>
      <div style={{ textAlign: "center", fontSize: 10, color: t.muted, position: "relative" }}>Click the bar to add · drag a stop down to remove</div>

      <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 5, position: "relative" }}>
        {SWATCHES.map((c) => {
          const on = active?.color.toLowerCase() === c.toLowerCase();
          return (
            <button
              key={c}
              type="button"
              aria-label={`Set stop to ${c}`}
              onClick={() => {
                if (!active) return;
                setPreset(null);
                setStops((prev) => prev.map((s) => (s.id === active.id ? { ...s, color: c } : s)));
              }}
              style={{
                width: 16,
                height: 16,
                borderRadius: 8,
                border: on ? "2px solid #fff" : `1px solid ${t.lineStrong}`,
                background: c,
                boxShadow: on ? `0 0 0 1px ${t.ink}` : "none",
                padding: 0,
                cursor: "pointer",
              }}
            />
          );
        })}
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 12, fontWeight: 650, fontVariantNumeric: "tabular-nums" }}>
          {active ? `${Math.round(active.at * 100)}%` : "—"}
        </span>
      </div>

      <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 12, position: "relative" }}>
        <div>
          <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>ANGLE</div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
            <div
              ref={dial}
              data-dial="1"
              role="slider"
              tabIndex={0}
              aria-valuemin={0}
              aria-valuemax={359}
              aria-valuenow={Math.round(angle)}
              aria-label="Gradient angle"
              onPointerDown={onDialDown}
              onPointerMove={(e) => {
                if (!dialing.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
                setFromDial(e.clientX, e.clientY);
              }}
              onPointerUp={() => {
                dialing.current = false;
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight" || e.key === "ArrowUp") {
                  e.preventDefault();
                  nudgeAngle(e.shiftKey ? 15 : 1);
                } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
                  e.preventDefault();
                  nudgeAngle(e.shiftKey ? -15 : -1);
                }
              }}
              style={{ width: 42, height: 42, borderRadius: 21, background: t.sunken, border: `1px solid ${t.line}`, position: "relative", cursor: "grab", touchAction: "none", outline: "none" }}
            >
              <span
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  width: 2,
                  height: 14,
                  borderRadius: 1,
                  background: t.accent,
                  transform: `translate(-50%, -100%) rotate(${angle}deg)`,
                  transformOrigin: "bottom center",
                }}
              />
              <span style={{ position: "absolute", left: 21 + Math.cos(needle) * 14 - 3, top: 21 + Math.sin(needle) * 14 - 3, width: 6, height: 6, borderRadius: 3, background: t.accent, boxShadow: t.accentGlow }} />
            </div>
            <div style={{ fontSize: 26, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{Math.round(angle)}°</div>
          </div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
          {PRESETS.map((p, i) => (
            <button
              key={p.stops[0]?.id ?? i}
              type="button"
              aria-label={`Preset ${i + 1}`}
              aria-pressed={preset === i}
              onClick={() => applyPreset(i)}
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                border: preset === i ? `2px solid ${t.accent}` : `1px solid ${t.lineStrong}`,
                background: gradientCss("Linear", p.angle, p.stops),
                cursor: "pointer",
                padding: 0,
                boxShadow: preset === i ? t.accentGlow : "none",
              }}
            />
          ))}
        </div>
      </div>

      <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 8, padding: "6px 8px", borderRadius: 8, background: t.sunken, border: `1px solid ${t.line}`, position: "relative" }}>
        <span style={{ flex: 1, minWidth: 0, fontFamily: MONO, fontSize: 10, color: t.muted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          background: {css}
        </span>
        <button
          type="button"
          onClick={copy}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            border: `1px solid ${t.line}`,
            borderRadius: 6,
            background: t.raised,
            color: copied ? t.accent : t.ink,
            font: "inherit",
            fontSize: 11,
            fontWeight: 650,
            padding: "4px 8px",
            cursor: "pointer",
          }}
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <rect x="8" y="8" width="12" height="12" rx="2" />
            <path d="M4 16V6a2 2 0 0 1 2-2h10" />
          </svg>
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}
