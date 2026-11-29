"use client";

// Crop Tool — single file, no dependencies besides React 18+.
// Copy this file into your app as components/crop-tool.tsx and render <CropTool />.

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

const IMG_W = 2419;
const IMG_H = 2117;
type Rect = { x: number; y: number; w: number; h: number };
const INITIAL: Rect = { x: 605, y: 363, w: 1450, h: 1480 };
type Aspect = "Free" | "1:1" | "4:5" | "16:9";
type Handle = "move" | "n" | "s" | "e" | "w" | "nw" | "ne" | "sw" | "se";
const ASPECTS: Aspect[] = ["Free", "1:1", "4:5", "16:9"];

function clamp(n: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, n));
}
function ratioOf(a: Aspect) {
  if (a === "1:1") return 1;
  if (a === "4:5") return 4 / 5;
  if (a === "16:9") return 16 / 9;
  return null;
}

function fit(rect: Rect, ratio: number | null): Rect {
  if (!ratio) return rect;
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  let w = rect.w;
  let h = w / (ratio || 1);
  if (h > IMG_H) {
    h = IMG_H;
    w = h * ratio;
  }
  if (w > IMG_W) {
    w = IMG_W;
    h = w / (ratio || 1);
  }
  const x = clamp(cx - w / 2, 0, IMG_W - w);
  const y = clamp(cy - h / 2, 0, IMG_H - h);
  return { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) };
}

function resize(rect: Rect, handle: Handle, dx: number, dy: number, ratio: number | null): Rect {
  const min = 160;
  if (handle === "move") {
    return {
      x: Math.round(clamp(rect.x + dx, 0, IMG_W - rect.w)),
      y: Math.round(clamp(rect.y + dy, 0, IMG_H - rect.h)),
      w: rect.w,
      h: rect.h,
    };
  }
  let { x, y, w, h } = rect;
  const left = handle === "w" || handle === "nw" || handle === "sw";
  const right = handle === "e" || handle === "ne" || handle === "se";
  const up = handle === "n" || handle === "nw" || handle === "ne";
  const down = handle === "s" || handle === "sw" || handle === "se";
  if (right) w += dx;
  if (left) {
    x += dx;
    w -= dx;
  }
  if (down) h += dy;
  if (up) {
    y += dy;
    h -= dy;
  }
  if (ratio) {
    if (left || right) {
      const nh = w / (ratio || 1);
      if (up && !down) y -= nh - h;
      h = nh;
    } else {
      const nw = h * ratio;
      if (left && !right) x -= nw - w;
      w = nw;
    }
  }
  if (w < min) {
    if (left) x -= min - w;
    w = min;
  }
  if (h < min) {
    if (up) y -= min - h;
    h = min;
  }
  if (x < 0) {
    w += x;
    x = 0;
  }
  if (y < 0) {
    h += y;
    y = 0;
  }
  if (x + w > IMG_W) w = IMG_W - x;
  if (y + h > IMG_H) h = IMG_H - y;
  w = clamp(w, min, IMG_W);
  h = clamp(h, min, IMG_H);
  x = clamp(x, 0, IMG_W - w);
  y = clamp(y, 0, IMG_H - h);
  return { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) };
}

const HANDLES: { id: Handle; x: string; y: string; w: number; h: number; cursor: string }[] = [
  { id: "nw", x: "0%", y: "0%", w: 10, h: 10, cursor: "nwse-resize" },
  { id: "ne", x: "100%", y: "0%", w: 10, h: 10, cursor: "nesw-resize" },
  { id: "sw", x: "0%", y: "100%", w: 10, h: 10, cursor: "nesw-resize" },
  { id: "se", x: "100%", y: "100%", w: 10, h: 10, cursor: "nwse-resize" },
  { id: "n", x: "50%", y: "0%", w: 18, h: 8, cursor: "ns-resize" },
  { id: "s", x: "50%", y: "100%", w: 18, h: 8, cursor: "ns-resize" },
  { id: "w", x: "0%", y: "50%", w: 8, h: 18, cursor: "ew-resize" },
  { id: "e", x: "100%", y: "50%", w: 8, h: 18, cursor: "ew-resize" },
];

export default function CropTool({
  theme = "dark",
  accent = { h: 339, s: 0.65, v: 0.9 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const uid = useId().replace(/:/g, "");
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<{ handle: Handle; x: number; y: number; rect: Rect } | null>(null);
  const [crop, setCrop] = useState<Rect>(INITIAL);
  const [aspect, setAspect] = useState<Aspect>("Free");

  const pct = Math.round((crop.w * crop.h * 100) / (IMG_W * IMG_H || 1));

  const begin = (e: PointerEvent<HTMLElement>, handle: Handle) => {
    e.stopPropagation();
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { handle, x: e.clientX, y: e.clientY, rect: crop };
  };

  const move = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    const box = frame.current?.getBoundingClientRect();
    if (!d || !box || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const dx = ((e.clientX - d.x) / (box.width || 1)) * IMG_W;
    const dy = ((e.clientY - d.y) / (box.height || 1)) * IMG_H;
    setCrop(resize(d.rect, d.handle, dx, dy, ratioOf(aspect)));
  };

  const end = () => {
    drag.current = null;
  };

  const choose = (next: Aspect) => {
    setAspect(next);
    setCrop((r) => fit(r, ratioOf(next)));
  };

  const nudge = (key: string, alt: boolean, shift: boolean) => {
    const step = shift ? 48 : 12;
    const map: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const d = map[key];
    if (!d) return false;
    setCrop((r) => {
      if (alt) return resize(r, "se", d[0], d[1], ratioOf(aspect));
      return resize(r, "move", d[0], d[1], null);
    });
    return true;
  };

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
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M6 3v3H3M18 3v3h3M6 21v-3H3M18 21v-3h3" />
          <path d="M8 8h8v8H8z" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Crop</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          {IMG_W.toLocaleString()} × {IMG_H.toLocaleString()}
        </span>
      </div>

      <div
        ref={frame}
        tabIndex={0}
        role="application"
        aria-label="Crop rectangle. Arrow keys move it. Alt and arrow keys resize it."
        onKeyDown={(e) => {
          if (nudge(e.key, e.altKey, e.shiftKey)) e.preventDefault();
        }}
        style={{
          position: "relative",
          marginTop: 12,
          borderRadius: 12,
          overflow: "hidden",
          aspectRatio: `${IMG_W} / ${IMG_H}`,
          background: "#120c18",
          outline: "none",
          touchAction: "none",
        }}
      >
        <svg viewBox={`0 0 ${IMG_W} ${IMG_H}`} width="100%" height="100%" aria-hidden>
          <defs>
            <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#24143f" />
              <stop offset="0.38" stopColor="#c4547a" />
              <stop offset="0.58" stopColor="#ffb07a" />
              <stop offset="0.78" stopColor="#5a3270" />
              <stop offset="1" stopColor="#140e22" />
            </linearGradient>
          </defs>
          <rect width={IMG_W} height={IMG_H} fill={`url(#${uid}-sky)`} />
          <circle cx="1500" cy="780" r="220" fill="#ffe1b0" opacity="0.9" />
          <circle cx="1500" cy="780" r="340" fill="#ffb07a" opacity="0.25" />
          <path d="M0 1500 L520 980 L980 1420 L1500 860 L2100 1380 L2419 1040 L2419 2117 L0 2117 Z" fill="#2a1848" />
          <path d="M0 1760 L420 1320 L900 1700 L1320 1240 L1900 1760 L2419 1400 L2419 2117 L0 2117 Z" fill="#140c22" />
        </svg>

        <div
          onPointerDown={(e) => begin(e, "move")}
          onPointerMove={move}
          onPointerUp={end}
          style={{
            position: "absolute",
            left: `${(crop.x / IMG_W) * 100}%`,
            top: `${(crop.y / IMG_H) * 100}%`,
            width: `${(crop.w / IMG_W) * 100}%`,
            height: `${(crop.h / IMG_H) * 100}%`,
            border: "1.5px solid rgba(255,255,255,0.92)",
            boxShadow: "0 0 0 999px rgba(0,0,0,0.55)",
            cursor: "move",
            boxSizing: "border-box",
          }}
        >
          {HANDLES.map((h) => (
            <span
              key={h.id}
              onPointerDown={(e) => begin(e, h.id)}
              onPointerMove={move}
              onPointerUp={end}
              style={{
                position: "absolute",
                left: h.x,
                top: h.y,
                width: h.w,
                height: h.h,
                transform: "translate(-50%, -50%)",
                borderRadius: 2,
                background: t.accent,
                boxShadow: t.accentGlow,
                cursor: h.cursor,
                touchAction: "none",
              }}
            />
          ))}
        </div>
      </div>

      <div
        style={{
          marginTop: 12,
          display: "flex",
          justifyContent: "center",
          gap: 2,
          padding: 2,
          borderRadius: 8,
          background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)",
          border: `1px solid ${t.line}`,
          position: "relative",
        }}
      >
        {ASPECTS.map((a) => (
          <button
            key={a}
            type="button"
            aria-pressed={aspect === a}
            onClick={() => choose(a)}
            style={{
              flex: 1,
              border: 0,
              borderRadius: 6,
              padding: "5px 0",
              font: "inherit",
              fontSize: 11,
              fontWeight: 600,
              cursor: "pointer",
              background: aspect === a ? t.raised : "transparent",
              color: aspect === a ? t.ink : t.muted,
              boxShadow: aspect === a ? `0 1px 0 ${t.lineStrong}` : "none",
            }}
          >
            {a}
          </button>
        ))}
      </div>

      <div style={{ marginTop: 12, display: "flex", alignItems: "flex-end", gap: 10, position: "relative" }}>
        <div>
          <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
            {pct}%
          </div>
          <div style={{ marginTop: 3, fontSize: 10.5, color: t.muted }}>
            of the image · starts at {crop.x.toLocaleString()}, {crop.y.toLocaleString()}
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setCrop(INITIAL);
            setAspect("Free");
          }}
          style={{
            marginLeft: "auto",
            display: "flex",
            alignItems: "center",
            gap: 6,
            borderRadius: 8,
            border: `1px solid ${t.line}`,
            background: t.raised,
            color: t.ink,
            font: "inherit",
            fontSize: 11.5,
            fontWeight: 600,
            padding: "6px 10px",
            cursor: "pointer",
          }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M3 12a9 9 0 1 0 3-6.7" />
            <path d="M3 4v5h5" />
          </svg>
          Reset
        </button>
      </div>
    </div>
  );
}
