"use client";

// Aspect Ratio Picker — single file, no dependencies besides React 18+.
// Copy this file into your app as components/aspect-ratio-picker.tsx and render <AspectRatioPicker />.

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
    A,
  };
}

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

type Ratio = { id: string; label: string; w: number; h: number; name: string };
const RATIOS: Ratio[] = [
  { id: "sq", label: "1:1", w: 1, h: 1, name: "Square" },
  { id: "ls", label: "16:9", w: 16, h: 9, name: "Landscape" },
  { id: "pt", label: "9:16", w: 9, h: 16, name: "Portrait" },
  { id: "ph", label: "4:3", w: 4, h: 3, name: "Classic" },
  { id: "ul", label: "21:9", w: 21, h: 9, name: "Ultrawide" },
];

export default function AspectRatioPicker({
  theme = "dark",
  accent = { h: 194, s: 0.76, v: 0.95 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [sel, setSel] = useState("ls");
  const [more, setMore] = useState(false);

  const visible = more ? RATIOS : RATIOS.slice(0, 3);
  const cur = RATIOS.find((r) => r.id === sel) ?? RATIOS[1];

  // image stage 304 x 128, crop box fits inside with padding
  const SW = 312;
  const SH = 132;
  const pad = 12;
  const ar = cur.w / (cur.h || 1);
  let bw = SW - pad * 2;
  let bh = bw / ar;
  if (bh > SH - pad * 2) {
    bh = SH - pad * 2;
    bw = bh * ar;
  }
  const out = Math.round(1080 * ar);
  const bx = (SW - bw) / 2;
  const by = (SH - bh) / 2;
  const corner = 9;

  return (
    <div
      style={{
        width: 352,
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

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <rect x="3" y="4" width="18" height="16" rx="3" />
          <circle cx="9" cy="10" r="1.6" />
          <path d="M21 16l-5-5-8 8" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Aspect ratio</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9.5, letterSpacing: "0.04em", color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          {out} × 1080
        </span>
      </div>

      <div style={{ position: "relative", marginTop: 12, borderRadius: 12, overflow: "hidden", border: `1px solid ${t.line}`, height: SH, background: t.sunken }}>
        <svg width="100%" height={SH} viewBox={`0 0 ${SW} ${SH}`} preserveAspectRatio="none" style={{ display: "block" }} role="img" aria-label={`Crop preview ${cur.label}`}>
          <defs>
            <linearGradient id="arp-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={t.A(34, 30)} />
              <stop offset="1" stopColor={t.A(22, 24)} />
            </linearGradient>
            <mask id="arp-mask">
              <rect width={SW} height={SH} fill="#fff" />
              <rect x={bx} y={by} width={bw} height={bh} fill="#000" style={{ transition: "all .22s ease" }} />
            </mask>
          </defs>
          <rect width={SW} height={SH} fill="url(#arp-sky)" />
          <circle cx={SW * 0.31} cy={SH * 0.42} r="12" fill="#fbe9c8" />
          <path d={`M0 ${SH * 0.7} Q ${SW * 0.25} ${SH * 0.5} ${SW * 0.5} ${SH * 0.64} T ${SW} ${SH * 0.58} V ${SH} H0Z`} fill={t.A(30, 24)} opacity="0.9" />
          <path d={`M0 ${SH * 0.85} Q ${SW * 0.3} ${SH * 0.72} ${SW * 0.6} ${SH * 0.82} T ${SW} ${SH * 0.78} V ${SH} H0Z`} fill={t.A(18, 22)} />
          <rect width={SW} height={SH} fill="#000" opacity="0.5" mask="url(#arp-mask)" />
          {/* grid */}
          <g stroke="#fff" strokeOpacity="0.4" strokeWidth="1" style={{ transition: "all .22s ease" }}>
            <line x1={bx + bw / 3} y1={by} x2={bx + bw / 3} y2={by + bh} />
            <line x1={bx + (bw * 2) / 3} y1={by} x2={bx + (bw * 2) / 3} y2={by + bh} />
            <line x1={bx} y1={by + bh / 3} x2={bx + bw} y2={by + bh / 3} />
            <line x1={bx} y1={by + (bh * 2) / 3} x2={bx + bw} y2={by + (bh * 2) / 3} />
          </g>
          <rect x={bx} y={by} width={bw} height={bh} fill="none" stroke="#fff" strokeOpacity="0.55" style={{ transition: "all .22s ease" }} />
          {/* corner brackets */}
          {(
            [
              [bx, by, 1, 1],
              [bx + bw, by, -1, 1],
              [bx, by + bh, 1, -1],
              [bx + bw, by + bh, -1, -1],
            ] as const
          ).map(([x, y, dx, dy], i) => (
            <path key={i} d={`M${x + dx * corner} ${y} H${x} V${y + dy * corner}`} fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ transition: "all .22s ease" }} />
          ))}
        </svg>
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 12, position: "relative" }}>
        <span style={{ fontSize: 26, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{cur.label}</span>
        <span style={{ fontSize: 10.5, color: t.muted }}>{cur.name}</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9.5, color: t.accent }}>{(ar).toFixed(2)}</span>
      </div>

      <div
        role="radiogroup"
        aria-label="Aspect ratio"
        style={{ display: "flex", gap: 1, padding: 2, marginTop: 10, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}`, position: "relative" }}
      >
        {visible.map((r) => {
          const on = r.id === sel;
          const rr = r.w / (r.h || 1);
          const iw = rr >= 1 ? 16 : 16 * rr;
          const ih = rr >= 1 ? 16 / rr : 16;
          return (
            <button
              key={r.id}
              role="radio"
              aria-checked={on}
              aria-label={`${r.label} ${r.name}`}
              onClick={() => setSel(r.id)}
              style={{
                flex: 1,
                height: 34,
                border: 0,
                borderRadius: 5,
                cursor: "pointer",
                display: "grid",
                placeItems: "center",
                background: on ? t.raised : "transparent",
                boxShadow: on ? `0 1px 0 ${t.lineStrong}` : "none",
                transition: "background .14s ease",
              }}
            >
              <span style={{ width: iw, height: ih, borderRadius: 2.5, border: `1.5px solid ${on ? t.accent : t.muted}`, boxSizing: "border-box" }} />
            </button>
          );
        })}
        <button
          aria-label={more ? "Show fewer ratios" : "Show more ratios"}
          aria-pressed={more}
          onClick={() => setMore((m) => !m)}
          style={{ flex: 1, height: 34, border: 0, borderRadius: 5, background: "transparent", color: t.muted, cursor: "pointer", fontFamily: MONO, fontSize: 12, letterSpacing: "0.1em" }}
        >
          {more ? "–" : "···"}
        </button>
      </div>
    </div>
  );
}
