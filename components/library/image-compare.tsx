"use client";

// Image Compare — single file, no dependencies besides React 18+.
// Copy this file into your app as components/image-compare.tsx and render <ImageCompare />.

import { useId, useRef, useState, type PointerEvent } from "react";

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

type View = "after" | "split" | "before";
const VIEWS: View[] = ["after", "split", "before"];

function clamp(n: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, n));
}

function Scene({ mode, gid }: { mode: "original" | "enhanced"; gid: string }) {
  const live = mode === "enhanced";
  const sky = live ? `url(#${gid}-live)` : `url(#${gid}-flat)`;
  return (
    <svg viewBox="0 0 320 168" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id={`${gid}-live`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a1858" />
          <stop offset="0.45" stopColor="#e25a8c" />
          <stop offset="0.72" stopColor="#ffb067" />
          <stop offset="1" stopColor="#6a3a58" />
        </linearGradient>
        <linearGradient id={`${gid}-flat`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8d8798" />
          <stop offset="0.55" stopColor="#6a6578" />
          <stop offset="1" stopColor="#4e4a5c" />
        </linearGradient>
      </defs>
      <rect width="320" height="168" fill={sky} />
      {live && (
        <g fill="#fff">
          {[
            [28, 22], [70, 18], [110, 36], [168, 16], [210, 28], [250, 14], [290, 34], [48, 48], [140, 26], [186, 42],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="1.1" opacity="0.85" />
          ))}
          <circle cx="236" cy="58" r="16" fill="#ffe08a" />
          <circle cx="236" cy="58" r="26" fill="#ffe08a" opacity="0.28" />
        </g>
      )}
      <path d="M0 108 L46 78 L92 104 L150 70 L198 102 L248 74 L292 100 L320 86 L320 168 L0 168 Z" fill={live ? "#3a2458" : "#5c5870"} />
      <path d="M0 128 L78 96 L132 126 L196 100 L260 132 L320 112 L320 168 L0 168 Z" fill={live ? "#241838" : "#3e3c4c"} />
      <rect x="0" y="118" width="320" height="50" fill={live ? "#c46a88" : "#7d788c"} opacity="0.95" />
      {live && (
        <g fill="#ffe08a" opacity="0.7">
          <rect x="228" y="132" width="16" height="3" rx="1.5" />
          <rect x="222" y="140" width="28" height="2" rx="1" />
          <rect x="232" y="148" width="10" height="2" rx="1" />
        </g>
      )}
      {!live && (
        <g fill="#2c2a36">
          <path d="M62 108 L78 78 L80 108 Z" />
          <path d="M48 112 L92 112 L86 120 L54 120 Z" />
        </g>
      )}
    </svg>
  );
}

export default function ImageCompare({
  theme = "dark",
  accent = { h: 40, s: 0.77, v: 0.96 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const uid = useId().replace(/:/g, "");
  const frame = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const [view, setView] = useState<View>("split");
  const [stacked, setStacked] = useState(false);
  const [split, setSplit] = useState(50);

  const comparing = view === "split";
  const vertical = comparing && stacked;
  const enhanced = view === "after" ? 100 : view === "before" ? 0 : 100 - split;
  const label = enhanced === 100 ? "ENHANCED" : enhanced === 0 ? "ORIGINAL" : `${enhanced}% ENHANCED`;

  const moveTo = (clientX: number, clientY: number) => {
    const r = frame.current?.getBoundingClientRect();
    if (!r) return;
    const f = vertical ? (clientY - r.top) / (r.height || 1) : (clientX - r.left) / (r.width || 1);
    setSplit(Math.round(clamp(f, 0, 1) * 100));
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!comparing) return;
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    moveTo(e.clientX, e.clientY);
  };

  const span = split <= 0 ? 0 : 100 / (split / 100);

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

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <circle cx="8" cy="10" r="1.4" />
          <path d="m3 16 5-4 4 3 3-2 6 5" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Enhance</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>{label}</span>
      </div>

      <div
        ref={frame}
        role="slider"
        tabIndex={0}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={split}
        aria-label="Comparison position"
        onPointerDown={onDown}
        onPointerMove={(e) => {
          if (!dragging.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
          moveTo(e.clientX, e.clientY);
        }}
        onPointerUp={() => {
          dragging.current = false;
        }}
        onKeyDown={(e) => {
          if (!comparing) return;
          const step = e.shiftKey ? 10 : 2;
          if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
            e.preventDefault();
            setSplit((s) => clamp(s - step, 0, 100));
          } else if (e.key === "ArrowRight" || e.key === "ArrowUp") {
            e.preventDefault();
            setSplit((s) => clamp(s + step, 0, 100));
          }
        }}
        style={{
          marginTop: 12,
          position: "relative",
          height: 168,
          borderRadius: 12,
          overflow: "hidden",
          background: "#2a2438",
          touchAction: "none",
          outline: "none",
          cursor: comparing ? (vertical ? "ns-resize" : "ew-resize") : "default",
        }}
      >
        <Scene mode="enhanced" gid={`${uid}-e`} />
        {view === "before" && (
          <div style={{ position: "absolute", inset: 0 }}>
            <Scene mode="original" gid={`${uid}-b`} />
          </div>
        )}
        {comparing && split > 0 && (
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: vertical ? "100%" : `${split}%`,
              height: vertical ? `${split}%` : "100%",
              overflow: "hidden",
            }}
          >
            <div style={{ width: vertical ? "100%" : `${span}%`, height: vertical ? `${span}%` : "100%" }}>
              <Scene mode="original" gid={`${uid}-o`} />
            </div>
          </div>
        )}

        {(view === "before" || (comparing && split > 18)) && (
          <span style={pill("left", 8)}>Original</span>
        )}
        {(view === "after" || (comparing && 100 - split > 18)) && (
          <span style={pill("right", vertical ? undefined : 8, vertical ? 8 : undefined)}>Enhanced</span>
        )}

        {comparing && (
          <>
            <div
              style={{
                position: "absolute",
                left: vertical ? 0 : `${split}%`,
                top: vertical ? `${split}%` : 0,
                width: vertical ? "100%" : 2,
                height: vertical ? 2 : "100%",
                transform: vertical ? "translateY(-1px)" : "translateX(-1px)",
                background: "#fff",
                pointerEvents: "none",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: vertical ? "50%" : `${split}%`,
                top: vertical ? `${split}%` : "50%",
                width: 32,
                height: 32,
                marginLeft: -16,
                marginTop: -16,
                borderRadius: 16,
                background: "#fff",
                color: "#181818",
                display: "grid",
                placeItems: "center",
                boxShadow: `0 6px 16px rgba(0,0,0,0.35), ${t.accentGlow}`,
                pointerEvents: "none",
              }}
            >
              {vertical ? (
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
                  <path d="M7 2v10M4 5l3-3 3 3M4 9l3 3 3-3" />
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
                  <path d="M2 7h10M5 4 2 7l3 3M9 4l3 3-3 3" />
                </svg>
              )}
            </div>
          </>
        )}
      </div>

      <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <div
          style={{
            display: "flex",
            gap: 1,
            padding: 2,
            borderRadius: 7,
            background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)",
            border: `1px solid ${t.line}`,
          }}
        >
          {VIEWS.map((v) => {
            const on = view === v && !(v === "split" && stacked);
            return (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => {
                  setView(v);
                  if (v !== "split") setStacked(false);
                  else setStacked(false);
                }}
                style={{
                  border: 0,
                  borderRadius: 5,
                  padding: "4px 10px",
                  font: "inherit",
                  fontSize: 11,
                  fontWeight: 600,
                  cursor: "pointer",
                  background: on ? t.raised : "transparent",
                  color: on ? t.ink : t.muted,
                  boxShadow: on ? `0 1px 0 ${t.lineStrong}` : "none",
                  textTransform: "capitalize",
                }}
              >
                {v === "after" ? "After" : v === "split" ? "Split" : "Before"}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          aria-pressed={stacked && comparing}
          onClick={() => {
            setView("split");
            setStacked((s) => !s);
          }}
          style={{
            marginLeft: "auto",
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            borderRadius: 7,
            border: `1px solid ${stacked && comparing ? t.accent : t.line}`,
            background: stacked && comparing ? t.accentSoft : t.raised,
            color: stacked && comparing ? t.accent : t.ink2,
            font: "inherit",
            fontSize: 11,
            fontWeight: 650,
            padding: "5px 8px",
            cursor: "pointer",
          }}
        >
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden>
            <rect x="1" y="1" width="10" height="4" rx="1" />
            <rect x="1" y="7" width="10" height="4" rx="1" />
          </svg>
          Stack
        </button>
      </div>
    </div>
  );
}

function pill(edge: "left" | "right", top?: number, bottom?: number) {
  return {
    position: "absolute" as const,
    top,
    bottom,
    left: edge === "left" ? 8 : undefined,
    right: edge === "right" ? 8 : undefined,
    padding: "3px 7px",
    borderRadius: 7,
    background: "rgba(16,16,16,0.55)",
    color: "#f5f5f4",
    fontSize: 10,
    fontWeight: 650,
    letterSpacing: "-0.01em",
    pointerEvents: "none" as const,
  };
}
