"use client";

// Color Picker — single file, no dependencies besides React 18+.
// Copy this file into your app as components/color-picker.tsx and render <ColorPicker />.

import { useRef, useState } from "react";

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

const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

type Hsv = { h: number; s: number; v: number };

function hsvToRgb({ h, s, v }: Hsv): [number, number, number] {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return [Math.round(f(5) * 255), Math.round(f(3) * 255), Math.round(f(1) * 255)];
}
function toHex(c: Hsv): string {
  return "#" + hsvToRgb(c).map((n) => n.toString(16).padStart(2, "0")).join("").toUpperCase();
}
function fromHex(hex: string): Hsv {
  const m = hex.replace("#", "");
  const r = parseInt(m.slice(0, 2), 16) / 255;
  const g = parseInt(m.slice(2, 4), 16) / 255;
  const b = parseInt(m.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
  }
  return { h: (h * 60 + 360) % 360, s: max ? d / max : 0, v: max };
}

const SWATCHES: string[] = ["#0a6c86", "#1b7f4c", "#9a6200", "#b8322a", "#c2611f", "#3F9AA8", "#0d1417", "#F4F2ED"];

export default function ColorPicker({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hsv, setHsv] = useState<Hsv>(() => fromHex("#0a6c86"));
  const svRef = useRef<HTMLDivElement>(null);
  const hueRef = useRef<HTMLDivElement>(null);
  const mode = useRef<"sv" | "hue" | null>(null);

  const hex = toHex(hsv);
  const [r, g, b] = hsvToRgb(hsv);
  const pureHue = toHex({ h: hsv.h, s: 1, v: 1 });

  const upd = (clientX: number, clientY: number) => {
    if (mode.current === "sv" && svRef.current) {
      const rc = svRef.current.getBoundingClientRect();
      const s = Math.max(0, Math.min(1, (clientX - rc.left) / (rc.width || 1)));
      const v = 1 - Math.max(0, Math.min(1, (clientY - rc.top) / (rc.height || 1)));
      setHsv((p) => ({ ...p, s, v }));
    } else if (mode.current === "hue" && hueRef.current) {
      const rc = hueRef.current.getBoundingClientRect();
      const h = Math.max(0, Math.min(1, (clientX - rc.left) / (rc.width || 1))) * 360;
      setHsv((p) => ({ ...p, h }));
    }
  };

  const start = (m: "sv" | "hue") => (e: React.PointerEvent<HTMLDivElement>) => {
    mode.current = m;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    upd(e.clientX, e.clientY);
  };
  const stop = () => (mode.current = null);

  return (
    <div
      style={{
        width: 300,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div
        ref={svRef}
        role="slider"
        aria-label="Saturation and brightness"
        aria-valuetext={`Saturation ${Math.round(hsv.s * 100)}%, brightness ${Math.round(hsv.v * 100)}%`}
        aria-valuenow={Math.round(hsv.s * 100)}
        tabIndex={0}
        onKeyDown={(e) => {
          const d = 0.02;
          if (e.key === "ArrowRight") setHsv((p) => ({ ...p, s: Math.min(1, p.s + d) }));
          if (e.key === "ArrowLeft") setHsv((p) => ({ ...p, s: Math.max(0, p.s - d) }));
          if (e.key === "ArrowUp") setHsv((p) => ({ ...p, v: Math.min(1, p.v + d) }));
          if (e.key === "ArrowDown") setHsv((p) => ({ ...p, v: Math.max(0, p.v - d) }));
        }}
        onPointerDown={start("sv")}
        onPointerMove={(e) => mode.current === "sv" && upd(e.clientX, e.clientY)}
        onPointerUp={stop}
        onPointerCancel={stop}
        style={{
          position: "relative",
          height: 150,
          borderRadius: 10,
          background: `linear-gradient(to top, #000, rgba(0,0,0,0)), linear-gradient(to right, #fff, ${pureHue})`,
          cursor: "crosshair",
          touchAction: "none",
          outline: "none",
          border: `1px solid ${t.line}`,
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: `calc(${hsv.s * 100}% - 8px)`,
            top: `calc(${(1 - hsv.v) * 100}% - 8px)`,
            width: 16,
            height: 16,
            borderRadius: 999,
            border: "2.5px solid #fff",
            background: hex,
            boxShadow: "0 0 0 1px rgba(0,0,0,.35), 0 2px 5px rgba(0,0,0,.3)",
            pointerEvents: "none",
          }}
        />
      </div>

      <div
        ref={hueRef}
        role="slider"
        aria-label="Hue"
        aria-valuemin={0}
        aria-valuemax={360}
        aria-valuenow={Math.round(hsv.h)}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") setHsv((p) => ({ ...p, h: (p.h + 3) % 360 }));
          if (e.key === "ArrowLeft") setHsv((p) => ({ ...p, h: (p.h + 357) % 360 }));
        }}
        onPointerDown={start("hue")}
        onPointerMove={(e) => mode.current === "hue" && upd(e.clientX, e.clientY)}
        onPointerUp={stop}
        onPointerCancel={stop}
        style={{
          position: "relative",
          height: 12,
          marginTop: 12,
          borderRadius: 999,
          background: "linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)",
          cursor: "pointer",
          touchAction: "none",
          outline: "none",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: `calc(${(hsv.h / 360) * 100}% - 8px)`,
            top: -2,
            width: 16,
            height: 16,
            borderRadius: 999,
            background: pureHue,
            border: "2.5px solid #fff",
            boxShadow: "0 0 0 1px rgba(0,0,0,.35), 0 2px 4px rgba(0,0,0,.25)",
            pointerEvents: "none",
          }}
        />
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 14 }}>
        <div style={{ width: 38, height: 38, borderRadius: 9, background: hex, border: `1px solid ${t.line}`, flexShrink: 0 }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Hex</div>
          <div style={{ fontSize: 16, fontWeight: 600, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{hex}</div>
        </div>
        <div style={{ textAlign: "right", fontFamily: MONO, fontSize: 10.5, color: t.muted, fontVariantNumeric: "tabular-nums", lineHeight: 1.5 }}>
          <div>rgb {r} {g} {b}</div>
          <div>hsv {Math.round(hsv.h)}° {Math.round(hsv.s * 100)} {Math.round(hsv.v * 100)}</div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 6, marginTop: 14 }}>
        {SWATCHES.map((s) => (
          <button
            key={s}
            aria-label={`Use ${s}`}
            onClick={() => setHsv(fromHex(s))}
            style={{
              flex: 1,
              aspectRatio: "1 / 1",
              padding: 0,
              borderRadius: 7,
              background: s,
              cursor: "pointer",
              border: hex === s ? `2px solid ${t.ink}` : `1px solid ${t.line}`,
              boxSizing: "border-box",
              outline: hex === s ? `2px solid ${t.bg}` : "none",
              outlineOffset: -4,
            }}
          />
        ))}
      </div>
    </div>
  );
}
