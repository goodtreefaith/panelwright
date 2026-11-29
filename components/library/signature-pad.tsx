"use client";

// Signature Pad — single file, no dependencies besides React 18+.
// Copy this file into your app as components/signature-pad.tsx and render <SignaturePad />.

import { useState } from "react";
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

type P = [number, number];

const W = 310;
const H = 150;
const SAMPLE =
  "M30 96 C38 52 52 34 58 44 C64 56 44 98 46 100 C60 84 74 62 84 70 C92 78 76 98 90 94 C104 88 112 70 122 72 C132 76 120 96 134 92 C150 86 158 66 168 70 C176 74 164 96 178 94 C196 90 208 58 214 48 C218 42 214 80 220 92 C226 98 240 70 252 66 C262 63 262 80 250 92 L284 84";

const toPath = (pts: P[]): string => {
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M ${pts[0][0]} ${pts[0][1]} l 0.1 0.1`;
  return pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
};

export default function SignaturePad({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [strokes, setStrokes] = useState<P[][]>([]);
  const [sample, setSample] = useState(true);
  const [live, setLive] = useState<P[] | null>(null);
  const [saved, setSaved] = useState(false);

  const pos = (e: PointerEvent<SVGSVGElement>): P => {
    const r = e.currentTarget.getBoundingClientRect();
    return [((e.clientX - r.left) / (r.width || 1)) * W, ((e.clientY - r.top) / (r.height || 1)) * H];
  };
  const onDown = (e: PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setSample(false);
    setSaved(false);
    setLive([pos(e)]);
  };
  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    if (live) setLive([...live, pos(e)]);
  };
  const onUp = () => {
    if (live) setStrokes((s) => [...s, live]);
    setLive(null);
  };

  const empty = !sample && strokes.length === 0 && !live;

  const btn = (primary: boolean, disabled: boolean) => ({
    flex: 1,
    height: 34,
    borderRadius: 8,
    border: `1px solid ${primary ? t.accent : t.line}`,
    background: primary ? t.accent : t.panel,
    color: primary ? t.bg : t.ink,
    fontSize: 12,
    fontWeight: 550,
    fontFamily: "inherit",
    cursor: disabled ? "default" : "pointer",
    opacity: disabled ? 0.45 : 1,
  });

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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Sign to approve</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: saved ? t.ok : t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          {saved ? "saved · Nov 29, 08:31" : "Contract #2048"}
        </span>
      </div>

      <div style={{ position: "relative", marginTop: 12, borderRadius: 10, background: t.panel, border: `1px solid ${t.line}`, overflow: "hidden", boxSizing: "border-box" }}>
        <svg
          width="100%"
          viewBox={`0 0 ${W} ${H}`}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          role="img"
          aria-label="Signature drawing area"
          style={{ display: "block", cursor: "crosshair", touchAction: "none" }}
        >
          {[40, 70, 100].map((y) => (
            <line key={y} x1="14" x2={W - 14} y1={y} y2={y} stroke={t.line} strokeWidth="0.8" strokeDasharray={y === 100 ? "0" : "2 4"} />
          ))}
          <line x1="14" x2={W - 14} y1="108" y2="108" stroke={t.ink2} strokeWidth="1" opacity="0.6" />
          <path d="M15 119 L21 125 M21 119 L15 125" stroke={t.muted} strokeWidth="1.3" strokeLinecap="round" />
          <text x="27" y="125.5" fontSize="10" fill={t.muted} fontFamily='ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif'>
            Sign above the line
          </text>
          {sample && <path d={SAMPLE} fill="none" stroke={t.ink} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />}
          {strokes.map((s, i) => (
            <path key={i} d={toPath(s)} fill="none" stroke={t.ink} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          ))}
          {live && <path d={toPath(live)} fill="none" stroke={t.ink} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />}
        </svg>
        {empty && (
          <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", pointerEvents: "none", fontSize: 11.5, color: t.muted }}>
            Draw your signature here
          </div>
        )}
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        <button
          aria-label="Clear signature"
          onClick={() => {
            setSample(false);
            setStrokes([]);
            setSaved(false);
          }}
          style={btn(false, false)}
        >
          Clear
        </button>
        <button aria-label="Save signature" disabled={empty} onClick={() => setSaved(true)} style={btn(true, empty)}>
          {saved ? (
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 8.5 L6.5 12 L13 4.5" />
              </svg>
              Saved
            </span>
          ) : (
            "Save signature"
          )}
        </button>
      </div>
    </div>
  );
}
