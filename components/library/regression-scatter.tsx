"use client";

// Regression Scatter — single file, no dependencies besides React 18+.
// Copy this file into your app as components/regression-scatter.tsx and render <RegressionScatter />.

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
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

type Pt = { x: number; y: number };

const INITIAL: Pt[] = [
  { x: 3, y: 23 }, { x: 8, y: 23 }, { x: 12, y: 32 }, { x: 16, y: 33 },
  { x: 21, y: 34 }, { x: 25, y: 42 }, { x: 29, y: 47 }, { x: 33, y: 49 },
  { x: 37, y: 64 }, { x: 40, y: 65 }, { x: 47, y: 77 }, { x: 55, y: 89 },
];

const W = 328;
const H = 168;
const PAD = { l: 28, r: 10, t: 10, b: 22 };
const X0 = 0;
const X1 = 60;
const Y0 = 0;
const Y1 = 100;

function fit(pts: Pt[]) {
  const n = pts.length || 1;
  let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0;
  for (const p of pts) {
    sx += p.x; sy += p.y; sxx += p.x * p.x; syy += p.y * p.y; sxy += p.x * p.y;
  }
  const denom = n * sxx - sx * sx || 1;
  const slope = (n * sxy - sx * sy) / denom;
  const intercept = (sy - slope * sx) / (n || 1);
  const ssTot = syy - (sy * sy) / n || 1;
  let ssRes = 0;
  for (const p of pts) {
    const e = p.y - (slope * p.x + intercept);
    ssRes += e * e;
  }
  return { slope, intercept, r2: Math.max(0, Math.min(1, 1 - ssRes / ssTot)) };
}

function xp(x: number) {
  return PAD.l + ((x - X0) / (X1 - X0 || 1)) * (W - PAD.l - PAD.r);
}
function yp(y: number) {
  return PAD.t + (1 - (y - Y0) / (Y1 - Y0 || 1)) * (H - PAD.t - PAD.b);
}

export default function RegressionScatter({
  theme = "dark",
  accent = { h: 223, s: 0.64, v: 0.94 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [pts, setPts] = useState<Pt[]>(INITIAL);
  const [predict, setPredict] = useState(40);
  const [residuals, setResiduals] = useState(false);
  const { slope, intercept, r2 } = fit(pts);
  const predY = Math.round(slope * predict + intercept);
  const word = r2 >= 0.9 ? "strong" : r2 >= 0.75 ? "fair" : "weak";
  const nearest = pts.reduce((best, p, i) => (Math.abs(p.x - predict) < Math.abs(pts[best].x - predict) ? i : best), 0);

  const seek = (clientX: number, el: HTMLDivElement) => {
    const r = el.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (clientX - r.left) / (r.width || 1)));
    setPredict(Math.round(p * 60));
  };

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
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <rect x="4" y="13" width="4" height="4" rx="0.5" />
          <rect x="10" y="8" width="4" height="4" rx="0.5" />
          <rect x="16" y="5" width="4" height="4" rx="0.5" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Ad spend vs signups</span>
        <span
          style={{
            marginLeft: "auto",
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            padding: "3px 8px",
            borderRadius: 999,
            border: `1px solid ${r2 >= 0.9 ? t.accent : t.line}`,
            background: r2 >= 0.9 ? t.accentSoft : "transparent",
            color: r2 >= 0.9 ? t.accent : t.muted,
            fontSize: 10,
            fontWeight: 600,
          }}
        >
          <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden>
            <path d="M2 5.2 4.1 7.3 8 3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          {word[0].toUpperCase() + word.slice(1)} fit
        </span>
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{predY}</span>
        <span style={{ fontSize: 12, color: t.ink2 }}>signups predicted at ${predict}k</span>
      </div>

      <svg
        width="100%"
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        style={{ display: "block", marginTop: 6, cursor: "crosshair" }}
        role="img"
        aria-label="Scatter of ad spend against signups. Click the plot to add a point."
        onClick={(e) => {
          const rec = e.currentTarget.getBoundingClientRect();
          const px = ((e.clientX - rec.left) / (rec.width || 1)) * W;
          const py = ((e.clientY - rec.top) / (rec.height || 1)) * H;
          if (px < PAD.l || px > W - PAD.r || py < PAD.t || py > H - PAD.b) return;
          const x = X0 + ((px - PAD.l) / (W - PAD.l - PAD.r || 1)) * (X1 - X0);
          const y = Y1 - ((py - PAD.t) / (H - PAD.t - PAD.b || 1)) * (Y1 - Y0);
          if (pts.length >= 30) return;
          setPts((prev) => [...prev, { x: Math.round(x), y: Math.round(Math.min(100, Math.max(0, y))) }]);
        }}
      >
        {[25, 50, 75, 100].map((g) => (
          <g key={g}>
            <line x1={PAD.l} x2={W - PAD.r} y1={yp(g)} y2={yp(g)} stroke={t.line} strokeDasharray="2 3" />
            <text x={PAD.l - 6} y={yp(g) + 3} textAnchor="end" fontSize="8" fontFamily={MONO} fill={t.muted}>{g}</text>
          </g>
        ))}
        {[0, 20, 40, 60].map((g) => (
          <text key={g} x={xp(g)} y={H - 6} textAnchor="middle" fontSize="8" fontFamily={MONO} fill={t.muted}>${g}k</text>
        ))}
        {residuals && pts.map((p, i) => {
          const yhat = slope * p.x + intercept;
          return <line key={`r${i}`} x1={xp(p.x)} x2={xp(p.x)} y1={yp(p.y)} y2={yp(yhat)} stroke={t.accent} strokeWidth="1" opacity="0.45" />;
        })}
        <line
          x1={xp(0)}
          y1={yp(intercept)}
          x2={xp(60)}
          y2={yp(slope * 60 + intercept)}
          stroke={t.accent}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <line x1={xp(predict)} x2={xp(predict)} y1={yp(slope * predict + intercept)} y2={yp(0)} stroke={t.ink2} strokeDasharray="2 3" opacity="0.7" />
        {pts.map((p, i) => {
          const hot = i === nearest;
          return (
            <g key={`${p.x}-${p.y}-${i}`}>
              {hot && <circle cx={xp(p.x)} cy={yp(p.y)} r="7" fill="none" stroke={t.ink} strokeWidth="1.4" />}
              <circle cx={xp(p.x)} cy={yp(p.y)} r={hot ? 3.6 : 3.1} fill={t.accent} opacity={hot ? 1 : 0.72} style={{ filter: hot ? `drop-shadow(0 0 5px ${t.accent})` : undefined }} />
            </g>
          );
        })}
      </svg>

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 4 }}>
        {[
          { k: "SLOPE", v: `${slope >= 0 ? "+" : ""}${slope.toFixed(2)}`, s: "per $1k" },
          { k: "R²", v: r2.toFixed(2), s: word },
          { k: "POINTS", v: String(pts.length), s: "click to add" },
        ].map((c) => (
          <div key={c.k}>
            <div style={{ fontFamily: MONO, fontSize: 8.5, letterSpacing: "0.1em", color: t.muted }}>{c.k}</div>
            <div style={{ fontSize: 18, fontWeight: 650, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", marginTop: 2 }}>{c.v}</div>
            <div style={{ fontSize: 10, color: t.muted }}>{c.s}</div>
          </div>
        ))}
      </div>

      <div style={{ position: "relative", marginTop: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: t.ink2, marginBottom: 6 }}>
          <span>Predict at ${predict}k</span>
        </div>
        <div
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); seek(e.clientX, e.currentTarget); }}
          onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) seek(e.clientX, e.currentTarget); }}
          style={{ position: "relative", height: 22, cursor: "pointer", touchAction: "none" }}
          role="slider"
          aria-valuemin={0}
          aria-valuemax={60}
          aria-valuenow={predict}
          aria-label="Predict at spend"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") setPredict((v) => Math.min(60, v + 1));
            if (e.key === "ArrowLeft") setPredict((v) => Math.max(0, v - 1));
          }}
        >
          <div style={{ position: "absolute", left: 0, right: 0, top: 9, height: 4, borderRadius: 2, background: t.raised }} />
          <div style={{ position: "absolute", left: 0, top: 9, height: 4, width: `${(predict / 60) * 100}%`, borderRadius: 2, background: t.accent, boxShadow: t.accentGlow }} />
          <div style={{ position: "absolute", top: 6, bottom: 6, left: `${(predict / 60) * 100}%`, right: 0, backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 4px)`, opacity: 0.8 }} />
          <div style={{ position: "absolute", top: 4, left: `calc(${(predict / 60) * 100}% - 7px)`, width: 14, height: 14, borderRadius: 99, background: t.dark ? "#f5f5f4" : "#ffffff", boxShadow: `0 0 0 3px ${t.bg}, 0 1px 4px rgba(0,0,0,0.4)` }} />
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", gap: 8, marginTop: 12 }}>
        <button
          type="button"
          onClick={() => setResiduals((v) => !v)}
          aria-pressed={residuals}
          style={{
            flex: 1,
            height: 34,
            borderRadius: 8,
            border: `1px solid ${residuals ? t.accent : t.line}`,
            background: residuals ? t.accentSoft : t.raised,
            color: t.ink,
            font: "inherit",
            fontSize: 12,
            cursor: "pointer",
          }}
        >
          {residuals ? "Hide residuals" : "Show residuals"}
        </button>
        <button
          type="button"
          aria-label="Reset points"
          onClick={() => { setPts(INITIAL); setPredict(40); setResiduals(false); }}
          style={{
            width: 34,
            height: 34,
            borderRadius: 8,
            border: `1px solid ${t.line}`,
            background: t.raised,
            color: t.ink2,
            cursor: "pointer",
            display: "grid",
            placeItems: "center",
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M3 12a9 9 0 1 0 3-6.7" />
            <path d="M3 4v6h6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
