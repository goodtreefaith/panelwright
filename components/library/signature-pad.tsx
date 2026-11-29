"use client";

// Signature Pad — single file, no dependencies besides React 18+.
// Copy this file into your app as components/signature-pad.tsx and render <SignaturePad />.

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

type Pt = { x: number; y: number };
type Stroke = { color: string; width: number; points: Pt[] };

export default function SignaturePad({
  theme = "dark",
  accent = { h: 227, s: 0.77, v: 0.71 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const inks = ["#1a1a1a", t.accent, "hsl(262 62% 62%)"];
  const pad = useRef<SVGSVGElement>(null);
  const drawing = useRef(false);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [ink, setInk] = useState(0);
  const [width, setWidth] = useState(2.4);
  const [signed, setSigned] = useState(false);

  const point = (e: PointerEvent<SVGSVGElement>): Pt => {
    const r = pad.current?.getBoundingClientRect();
    if (!r) return { x: 0, y: 0 };
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const down = (e: PointerEvent<SVGSVGElement>) => {
    if (signed) return;
    drawing.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = point(e);
    setStrokes((s) => [...s, { color: inks[ink] ?? "#1a1a1a", width, points: [p] }]);
  };
  const move = (e: PointerEvent<SVGSVGElement>) => {
    if (!drawing.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const p = point(e);
    setStrokes((s) => {
      const next = s.slice();
      const last = next[next.length - 1];
      if (!last) return s;
      next[next.length - 1] = { ...last, points: [...last.points, p] };
      return next;
    });
  };
  const up = () => {
    drawing.current = false;
  };
  const empty = strokes.length === 0;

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
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M4 20h4l10-10-4-4L4 16v4Z" />
          <path d="m13 7 4 4" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Sign to approve</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.08em", color: t.muted }}>CONTRACT #2291</span>
      </div>

      <div style={{ position: "relative", marginTop: 12, borderRadius: 12, background: "#f7f7f6", overflow: "hidden", border: `1px solid ${t.line}` }}>
        <svg
          ref={pad}
          width="100%"
          height="148"
          role="img"
          aria-label="Signature pad"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          style={{ display: "block", touchAction: "none", cursor: signed ? "default" : "crosshair" }}
        >
          {empty && (
            <text x="50%" y="46%" textAnchor="middle" fill="#9a9a96" fontSize="13" fontFamily={SANS}>
              Draw your signature
            </text>
          )}
          <line x1="28" y1="108" x2="300" y2="108" stroke="#c8c8c4" strokeDasharray="4 4" />
          {strokes.map((s, i) => (
            <polyline
              key={i}
              points={s.points.map((p) => `${p.x},${p.y}`).join(" ")}
              fill="none"
              stroke={s.color}
              strokeWidth={s.width}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </svg>
        <button
          type="button"
          aria-label="Clear signature"
          disabled={empty || signed}
          onClick={() => {
            setStrokes([]);
            setSigned(false);
          }}
          style={{
            position: "absolute",
            left: 12,
            bottom: 10,
            border: 0,
            background: "transparent",
            color: "#8a8a86",
            font: "inherit",
            fontSize: 11,
            cursor: empty || signed ? "default" : "pointer",
            padding: 0,
          }}
        >
          × Sign above the line
        </button>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8, marginTop: 10 }}>
        {inks.map((color, i) => (
          <button
            key={color}
            type="button"
            aria-label={`Ink ${i + 1}`}
            aria-pressed={ink === i}
            onClick={() => setInk(i)}
            style={{
              width: 16,
              height: 16,
              borderRadius: "50%",
              padding: 0,
              cursor: "pointer",
              background: i === 0 ? "transparent" : color,
              border: i === 0 ? `2px solid ${t.ink}` : "none",
              boxShadow: ink === i ? `0 0 0 2px ${t.bg}, 0 0 0 3.5px ${t.ink}` : "none",
            }}
          />
        ))}
        <div
          role="slider"
          tabIndex={0}
          aria-label="Stroke width"
          aria-valuemin={1}
          aria-valuemax={6}
          aria-valuenow={Math.round(width)}
          onKeyDown={(e) => {
            const d = e.key === "ArrowRight" ? 0.4 : e.key === "ArrowLeft" ? -0.4 : 0;
            if (!d) return;
            e.preventDefault();
            setWidth((w) => Math.min(6, Math.max(1.2, Math.round((w + d) * 10) / 10)));
          }}
          onPointerDown={(e) => {
            const el = e.currentTarget;
            el.setPointerCapture(e.pointerId);
            const r = el.getBoundingClientRect();
            const f = Math.min(1, Math.max(0, (e.clientX - r.left) / (r.width || 1)));
            setWidth(Math.round((1.2 + f * 4.8) * 10) / 10);
          }}
          onPointerMove={(e) => {
            if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
            const r = e.currentTarget.getBoundingClientRect();
            const f = Math.min(1, Math.max(0, (e.clientX - r.left) / (r.width || 1)));
            setWidth(Math.round((1.2 + f * 4.8) * 10) / 10);
          }}
          style={{ position: "relative", width: 78, height: 18, marginLeft: 4, cursor: "pointer", touchAction: "none", outline: "none" }}
        >
          <span style={{ position: "absolute", left: 0, right: 0, top: 8, height: 3, borderRadius: 2, background: t.lineStrong }} />
          <span style={{ position: "absolute", left: `${((width - 1.2) / 4.8) * 100}%`, top: 2, width: 14, height: 14, marginLeft: -7, borderRadius: "50%", background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,0.45)" }} />
        </div>
        <button
          type="button"
          aria-label="Undo stroke"
          disabled={empty || signed}
          onClick={() => setStrokes((s) => s.slice(0, -1))}
          style={tool(t, empty || signed)}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
            <path d="M8 8 4 12l4 4" />
            <path d="M4 12h9a5 5 0 0 1 0 10h-2" />
          </svg>
        </button>
        <button
          type="button"
          aria-label="Clear"
          disabled={empty || signed}
          onClick={() => setStrokes([])}
          style={{ ...tool(t, empty || signed), width: "auto", padding: "0 8px", fontSize: 11 }}
        >
          Clear
        </button>
      </div>

      <button
        type="button"
        aria-label={signed ? "Signed" : "Adopt and sign"}
        disabled={empty || signed}
        onClick={() => setSigned(true)}
        style={{
          position: "relative",
          width: "100%",
          marginTop: 12,
          height: 36,
          borderRadius: 10,
          border: `1px solid ${empty ? t.line : "transparent"}`,
          background: empty ? t.raised : t.accent,
          color: empty ? t.muted : "#141414",
          font: "inherit",
          fontSize: 13,
          fontWeight: 650,
          cursor: empty || signed ? "default" : "pointer",
          boxShadow: empty ? "none" : t.accentGlow,
        }}
      >
        {signed ? "Signed" : "Adopt and sign"}
      </button>
    </div>
  );
}

function tool(t: ReturnType<typeof kit>, off: boolean) {
  return {
    width: 28,
    height: 26,
    borderRadius: 7,
    border: `1px solid ${t.line}`,
    background: "transparent",
    color: off ? t.muted : t.ink,
    display: "grid",
    placeItems: "center",
    cursor: off ? "default" : "pointer",
    fontFamily: SANS,
    padding: 0,
  } as const;
}
