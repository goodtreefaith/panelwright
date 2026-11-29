"use client";

// Crop Tool — single file, no dependencies besides React 18+.
// Copy this file into your app as components/crop-tool.tsx and render <CropTool />.

import { useRef, useState } from "react";
import type { PointerEvent } from "react";

const THEME = {
  light: {
    bg: "#ffffff", panel: "#f2f5f6", ink: "#0d1417", ink2: "#39474d",
    muted: "#5f6d73", line: "#dbe2e5", accent: "#0a6c86", ok: "#1b7f4c",
    warn: "#9a6200", bad: "#b8322a",
  },
  dark: {
    bg: "#111517", panel: "#182023", ink: "#ecf1f3", ink2: "#b6c3c8",
    muted: "#869399", line: "#263136", accent: "#56c3dc", ok: "#4fcf95",
    warn: "#e3ae4c", bad: "#f07a6c",
  },
};

type Box = { x: number; y: number; w: number; h: number };
type Mode = "move" | "nw" | "ne" | "sw" | "se";

const W = 310;
const H = 200;
const MIN = 40;
const SRC_W = 4032; // source image resolution
const SRC_H = 2688;

export default function CropTool({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [box, setBox] = useState<Box>({ x: 46, y: 30, w: 206, h: 138 });
  const drag = useRef<{ mode: Mode; sx: number; sy: number; o: Box } | null>(null);

  const clampBox = (b: Box): Box => {
    const w = Math.min(Math.max(b.w, MIN), W);
    const h = Math.min(Math.max(b.h, MIN), H);
    return { x: Math.min(Math.max(b.x, 0), W - w), y: Math.min(Math.max(b.y, 0), H - h), w, h };
  };

  const onMove = (e: PointerEvent<HTMLElement | SVGElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    const o = d.o;
    let n: Box = o;
    if (d.mode === "move") n = { ...o, x: o.x + dx, y: o.y + dy };
    if (d.mode === "se") n = { ...o, w: o.w + dx, h: o.h + dy };
    if (d.mode === "ne") n = { x: o.x, y: o.y + dy, w: o.w + dx, h: o.h - dy };
    if (d.mode === "sw") n = { x: o.x + dx, y: o.y, w: o.w - dx, h: o.h + dy };
    if (d.mode === "nw") n = { x: o.x + dx, y: o.y + dy, w: o.w - dx, h: o.h - dy };
    if (n.w < MIN) n = { ...n, x: d.mode === "sw" || d.mode === "nw" ? o.x + o.w - MIN : n.x, w: MIN };
    if (n.h < MIN) n = { ...n, y: d.mode === "ne" || d.mode === "nw" ? o.y + o.h - MIN : n.y, h: MIN };
    setBox(clampBox(n));
  };
  const start = (e: PointerEvent<HTMLElement>, mode: Mode) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { mode, sx: e.clientX, sy: e.clientY, o: box };
  };
  const stop = () => {
    drag.current = null;
  };

  const outW = Math.round((box.w / W) * SRC_W);
  const outH = Math.round((box.h / H) * SRC_H);
  const ratio = box.w / (box.h || 1);

  const corner = (mode: Exclude<Mode, "move">, left: number, top: number, cursor: string) => (
    <div
      key={mode}
      onPointerDown={(e) => start(e, mode)}
      onPointerMove={onMove}
      onPointerUp={stop}
      onPointerCancel={stop}
      role="slider"
      aria-label={`Crop handle ${mode}`}
      aria-valuenow={Math.round(box.w)}
      style={{ position: "absolute", left: left - 14, top: top - 14, width: 28, height: 28, cursor, touchAction: "none" }}
    >
      <div
        style={{
          position: "absolute",
          left: 14 - (mode.includes("w") ? 2 : 14),
          top: 14 - (mode.includes("n") ? 2 : 14),
          width: 16,
          height: 16,
          borderTop: mode.includes("n") ? `3px solid #ffffff` : "none",
          borderBottom: mode.includes("s") ? `3px solid #ffffff` : "none",
          borderLeft: mode.includes("w") ? `3px solid #ffffff` : "none",
          borderRight: mode.includes("e") ? `3px solid #ffffff` : "none",
          filter: "drop-shadow(0 0 1px rgba(0,0,0,.6))",
        }}
      />
    </div>
  );

  return (
    <div
      style={{
        width: 344,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>Crop photo</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          harbor-dawn.jpg
        </span>
      </div>

      <div style={{ position: "relative", width: W, height: H, marginTop: 12, borderRadius: 8, overflow: "hidden", userSelect: "none", background: "#13262e" }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, display: "block" }}>
          <defs>
            <linearGradient id="crop-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#2b5466" />
              <stop offset="0.55" stopColor="#e58f7a" />
              <stop offset="1" stopColor="#f6cf9a" />
            </linearGradient>
          </defs>
          <rect width={W} height={H} fill="url(#crop-sky)" />
          <circle cx="206" cy="118" r="22" fill="#fff0c8" opacity="0.95" />
          <rect y="124" width={W} height="76" fill="#1c3a47" />
          <rect x="176" y="126" width="60" height="3" rx="1.5" fill="#fff0c8" opacity="0.5" />
          <rect x="188" y="134" width="40" height="2.5" rx="1.2" fill="#fff0c8" opacity="0.35" />
          <path d="M0 124 L28 106 L60 120 L92 98 L130 122 L160 112 L190 124 Z" fill="#142c36" />
          <path d="M60 150 L96 150 L88 160 L68 160 Z M70 150 V126 M70 128 L88 148 H70" fill="#0b1d24" stroke="#0b1d24" strokeWidth="1.5" />
        </svg>

        {/* dim outside crop */}
        <div style={{ position: "absolute", left: 0, top: 0, width: W, height: box.y, background: "rgba(6,12,14,.55)" }} />
        <div style={{ position: "absolute", left: 0, top: box.y + box.h, width: W, height: H - box.y - box.h, background: "rgba(6,12,14,.55)" }} />
        <div style={{ position: "absolute", left: 0, top: box.y, width: box.x, height: box.h, background: "rgba(6,12,14,.55)" }} />
        <div style={{ position: "absolute", left: box.x + box.w, top: box.y, width: W - box.x - box.w, height: box.h, background: "rgba(6,12,14,.55)" }} />

        {/* crop box */}
        <div
          onPointerDown={(e) => start(e, "move")}
          onPointerMove={onMove}
          onPointerUp={stop}
          onPointerCancel={stop}
          style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, border: "1.5px solid #ffffff", boxSizing: "border-box", cursor: "move", touchAction: "none" }}
        >
          {[1 / 3, 2 / 3].map((f) => (
            <div key={`v${f}`} style={{ position: "absolute", left: `${f * 100}%`, top: 0, bottom: 0, width: 1, background: "rgba(255,255,255,.55)" }} />
          ))}
          {[1 / 3, 2 / 3].map((f) => (
            <div key={`h${f}`} style={{ position: "absolute", top: `${f * 100}%`, left: 0, right: 0, height: 1, background: "rgba(255,255,255,.55)" }} />
          ))}
        </div>
        {corner("nw", box.x, box.y, "nwse-resize")}
        {corner("ne", box.x + box.w, box.y, "nesw-resize")}
        {corner("sw", box.x, box.y + box.h, "nesw-resize")}
        {corner("se", box.x + box.w, box.y + box.h, "nwse-resize")}
      </div>

      <div style={{ display: "flex", alignItems: "center", marginTop: 12, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 10.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
        <span>
          <b style={{ color: t.ink, fontWeight: 550 }}>
            {outW} × {outH}
          </b>{" "}
          px
        </span>
        <span style={{ marginLeft: 12 }}>{ratio.toFixed(2)}:1</span>
        <button
          aria-label="Reset crop"
          onClick={() => setBox({ x: 46, y: 30, w: 206, h: 138 })}
          style={{ marginLeft: "auto", height: 26, padding: "0 10px", borderRadius: 7, border: `1px solid ${t.line}`, background: t.panel, color: t.ink2, fontSize: 11, cursor: "pointer", fontFamily: "inherit" }}
        >
          Reset
        </button>
      </div>
    </div>
  );
}
