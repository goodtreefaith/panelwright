"use client";

// Live Cursors — single file, no dependencies besides React 18+.
// Copy this file into your app as components/live-cursors.tsx and render <LiveCursors />.

import { useState } from "react";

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

const FACES = [
  { id: "M", shift: 0 },
  { id: "L", shift: 18 },
  { id: "N", shift: 320 },
];

const REACTIONS = ["thumb", "flame", "spark", "eyes"] as const;
type Reaction = (typeof REACTIONS)[number];

type Float = { id: number; x: number; y: number; kind: Reaction };

function ReactGlyph({ kind, color }: { kind: Reaction; color: string }) {
  const p = { width: 13, height: 13, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  if (kind === "thumb") return <svg {...p}><path d="M8 11v8H5a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h3Z" /><path d="M8 11l3-7a2 2 0 0 1 2 2v3h5.2a2 2 0 0 1 2 2.3l-1 6.2a2 2 0 0 1-2 1.5H8" /></svg>;
  if (kind === "flame") return <svg {...p}><path d="M12 3s4.5 3.2 4.5 7.2A4.5 4.5 0 1 1 8 11c0-1.6 1.2-2.6 1.6-4.2C10.4 8 12 8.2 12 3Z" /></svg>;
  if (kind === "spark") return <svg {...p}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" /></svg>;
  return <svg {...p}><circle cx="8" cy="10" r="1.2" fill={color} /><circle cx="16" cy="10" r="1.2" fill={color} /><path d="M5 15c1.6 2 3.6 3 7 3s5.4-1 7-3" /></svg>;
}

export default function LiveCursors({
  theme = "dark",
  accent = { h: 17, s: 0.85, v: 0.99 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100, alpha?: number) =>
    alpha === undefined ? `hsl(${accent.h} ${s}% ${l}%)` : `hsl(${accent.h} ${s}% ${l}% / ${alpha})`;
  const onAccent = t.dark ? "#0a0a0a" : "#ffffff";
  const [tool, setTool] = useState<Reaction>("thumb");
  const [floats, setFloats] = useState<Float[]>([]);
  const [here, setHere] = useState(4);
  const face = (shift: number) => `hsl(${(accent.h + shift) % 360} ${Math.round(accent.s * 100)}% ${t.dark ? 62 : 48}%)`;

  function drop(kind: Reaction, x: number, y: number) {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setFloats((list) => [...list.slice(-12), { id, x, y, kind }]);
    setHere((n) => n + 1);
  }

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
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "2px 4px 8px" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" aria-hidden><path d="M5 3l12 8-5 .8L10 19 5 3Z" fill={t.accent} /></svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Q1 planning board</span>
        <div style={{ marginLeft: "auto", display: "flex" }}>
          {FACES.map((f, i) => (
            <span key={f.id} style={{ width: 20, height: 20, borderRadius: "50%", marginLeft: i ? -5 : 0, background: face(f.shift), color: onAccent, border: `2px solid ${t.bg}`, boxSizing: "border-box", display: "grid", placeItems: "center", fontSize: 8, fontWeight: 750 }}>{f.id}</span>
          ))}
        </div>
      </div>

      <div
        role="application"
        aria-label="Planning board"
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const x = ((e.clientX - rect.left) / rect.width) * 100;
          const y = ((e.clientY - rect.top) / rect.height) * 100;
          drop(tool, x, y);
        }}
        style={{
          position: "relative",
          height: 196,
          borderRadius: 12,
          background: t.sunken,
          border: `1px solid ${t.line}`,
          overflow: "hidden",
          cursor: "crosshair",
          backgroundImage: `radial-gradient(${t.lineStrong} 1px, transparent 1px)`,
          backgroundSize: "14px 14px",
        }}
      >
        <div style={{ position: "absolute", left: "6%", top: "16%", width: "42%", padding: "7px 8px", borderRadius: 8, background: t.bg, border: `1px solid ${t.line}`, borderTop: `2px solid ${t.accent}`, fontSize: 11, fontWeight: 620 }}>Onboarding revamp</div>
        <div style={{ position: "absolute", right: "6%", top: "12%", width: "34%", padding: "7px 8px", borderRadius: 8, background: t.bg, border: `1px solid ${t.line}`, fontSize: 11, fontWeight: 620 }}>Live cursors</div>
        <div style={{ position: "absolute", left: "16%", top: "52%", width: "48%", padding: "7px 8px", borderRadius: 8, background: t.bg, border: `1px solid ${A(66, accent.s * 100, 0.7)}`, fontSize: 11, fontWeight: 620, boxShadow: `0 0 12px ${A(62, accent.s * 100, 0.2)}` }}>Ship leaderboard v2</div>

        <div style={{ position: "absolute", left: "38%", top: "40%", pointerEvents: "none" }}>
          <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden><path d="M5 3l12 8-5 .8L10 19 5 3Z" fill={t.accent} /></svg>
          <span style={{ marginLeft: 12, marginTop: -4, display: "inline-block", background: t.accent, color: onAccent, fontSize: 9, fontWeight: 700, borderRadius: 4, padding: "1px 4px" }}>Maya</span>
        </div>
        <div style={{ position: "absolute", right: "10%", top: "28%", pointerEvents: "none" }}>
          <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden><path d="M5 3l12 8-5 .8L10 19 5 3Z" fill={face(320)} /></svg>
          <span style={{ display: "inline-block", background: face(320), color: onAccent, fontSize: 9, fontWeight: 700, borderRadius: 4, padding: "1px 4px" }}>Noor</span>
        </div>
        <div style={{ position: "absolute", right: "14%", top: "44%", pointerEvents: "none" }}>
          <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden><path d="M5 3l12 8-5 .8L10 19 5 3Z" fill={face(18)} /></svg>
          <span style={{ display: "inline-block", background: face(18), color: onAccent, fontSize: 9, fontWeight: 700, borderRadius: 4, padding: "1px 4px" }}>Leo</span>
        </div>

        {floats.map((f) => (
          <span key={f.id} style={{ position: "absolute", left: `${f.x}%`, top: `${f.y}%`, transform: "translate(-50%, -50%)", pointerEvents: "none" }}>
            <ReactGlyph kind={f.kind} color={t.accent} />
          </span>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8, padding: "6px 6px", borderRadius: 12, background: t.dark ? "rgba(0,0,0,0.25)" : t.sunken, border: `1px solid ${t.line}` }}>
        {REACTIONS.map((kind) => {
          const on = tool === kind;
          return (
            <button key={kind} type="button" aria-label={kind} aria-pressed={on} onClick={() => setTool(kind)} style={{ width: 26, height: 26, borderRadius: "50%", border: 0, background: on ? t.accent : A(t.dark ? 30 : 90), cursor: "pointer", display: "grid", placeItems: "center", padding: 0 }}>
              <ReactGlyph kind={kind} color={on ? onAccent : t.accent} />
            </button>
          );
        })}
        <span style={{ marginLeft: 4, fontSize: 10.5, color: t.muted }}>Click the board to react</span>
        <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 4, fontSize: 10.5, color: t.ink2 }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: t.accent }} />
          {here} here
        </span>
      </div>
    </div>
  );
}
