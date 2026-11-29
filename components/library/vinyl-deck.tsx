"use client";

// Vinyl Deck — single file, no dependencies besides React 18+.
// Copy this file into your app as components/vinyl-deck.tsx and render <VinylDeck />.

import { useEffect, useRef, useState, type PointerEvent } from "react";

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
const CX = 158;
const CY = 108;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export default function VinylDeck({
  theme = "dark",
  accent = { h: 20, s: 0.86, v: 0.99 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<33 | 45>(33);
  const [pitch, setPitch] = useState(0);
  const discRef = useRef<SVGGElement>(null);
  const deg = useRef(0);
  const pitchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = discRef.current;
    if (!node || !playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const rpm = speed * (1 + pitch / 100) * (32.4 / 33);
      deg.current = (deg.current + (rpm / 60) * 360 * dt) % 360;
      node.setAttribute("transform", `rotate(${deg.current} ${CX} ${CY})`);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed, pitch]);

  const rpm = playing ? speed * (1 + pitch / 100) * (32.4 / 33) : 0;
  const fromX = (clientX: number) => {
    const r = pitchRef.current?.getBoundingClientRect();
    if (!r) return;
    const f = clamp((clientX - r.left) / (r.width || 1), 0, 1);
    const raw = -8 + f * 16;
    setPitch(clamp(Math.round(raw * 10) / 10, -8, 8));
  };
  const drag = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    fromX(e.clientX);
  };
  const pitchPct = ((pitch + 8) / 16) * 100;
  const inkOn = t.dark ? "#141414" : "#ffffff";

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
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 88, background: `radial-gradient(80% 100% at 50% 120%, ${t.accent}28, transparent 70%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" aria-hidden>
          <circle cx="12" cy="12" r="8" fill="none" stroke={t.accent} strokeWidth="2" />
          <circle cx="12" cy="12" r="2" fill={t.accent} />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Turntable</span>
        <button
          aria-pressed={playing}
          onClick={() => setPlaying((v) => !v)}
          style={{
            marginLeft: "auto",
            borderRadius: 999,
            border: `1px solid ${playing ? t.accent : t.line}`,
            background: playing ? t.accentSoft : "transparent",
            color: playing ? t.accent : t.muted,
            font: "inherit",
            fontSize: 10.5,
            fontWeight: 650,
            padding: "3px 9px",
            cursor: "pointer",
          }}
        >
          {playing ? "Playing" : "Paused"}
        </button>
      </div>

      <div
        style={{
          position: "relative",
          marginTop: 12,
          borderRadius: 16,
          background: t.sunken,
          border: `1px solid ${t.line}`,
          overflow: "hidden",
          boxSizing: "border-box",
        }}
      >
        <svg
          width="100%"
          height="216"
          viewBox="0 0 328 216"
          role="button"
          aria-label={playing ? "Pause record" : "Play record"}
          onClick={() => setPlaying((v) => !v)}
          style={{ display: "block", cursor: "pointer" }}
        >
          <g ref={discRef}>
            <circle cx={CX} cy={CY} r="88" fill="#0e0e0e" />
            {[78, 70, 62, 54, 46, 38].map((r) => (
              <circle key={r} cx={CX} cy={CY} r={r} fill="none" stroke="#fff" strokeOpacity={r % 16 === 0 ? 0.09 : 0.05} />
            ))}
            <path d={`M ${CX} ${CY} L ${CX + 88} ${CY} A 88 88 0 0 0 ${CX} ${CY - 88} Z`} fill="#fff" opacity="0.035" />
            <circle cx={CX} cy={CY} r="30" fill={t.accent} />
            <text x={CX} y={CY - 2} textAnchor="middle" fill={inkOn} fontFamily={MONO} fontSize="7" letterSpacing="1">
              {speed === 33 ? "SIDE A" : "SIDE B"}
            </text>
            <text x={CX} y={CY + 9} textAnchor="middle" fill={inkOn} fontFamily={MONO} fontSize="7" opacity="0.8">
              {speed}
            </text>
            <circle cx={CX} cy={CY} r="3.2" fill="#141414" />
          </g>
          <g
            style={{
              transformBox: "view-box",
              transformOrigin: "246px 36px",
              transform: playing ? "rotate(0deg)" : "rotate(-32deg)",
              transition: "transform .55s cubic-bezier(.4,.1,.2,1)",
            }}
          >
            <line x1="246" y1="36" x2="188" y2="132" stroke="#f4f4f2" strokeWidth="3" strokeLinecap="round" />
            <circle cx="246" cy="36" r="5" fill={t.accent} />
            <rect x="176" y="128" width="18" height="12" rx="3" fill="#f7f7f5" transform="rotate(28 185 134)" />
          </g>
        </svg>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "flex-end", marginTop: 12 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
          <span style={{ fontSize: 32, fontWeight: 600, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
            {rpm.toFixed(1)}
          </span>
          <span style={{ fontSize: 13, color: t.muted }}>rpm</span>
        </div>
        <div
          style={{
            marginLeft: "auto",
            display: "flex",
            padding: 2,
            borderRadius: 8,
            background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)",
            border: `1px solid ${t.line}`,
          }}
        >
          {([33, 45] as const).map((n) => (
            <button
              key={n}
              aria-pressed={speed === n}
              onClick={() => setSpeed(n)}
              style={{
                border: 0,
                borderRadius: 6,
                minWidth: 32,
                padding: "4px 8px",
                font: "inherit",
                fontFamily: MONO,
                fontSize: 11,
                cursor: "pointer",
                background: speed === n ? t.raised : "transparent",
                color: speed === n ? t.ink : t.muted,
                boxShadow: speed === n ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "baseline", marginTop: 12 }}>
        <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>PITCH</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 11, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>
          {pitch > 0 ? "+" : ""}
          {pitch.toFixed(1)}%
        </span>
      </div>
      <div
        ref={pitchRef}
        role="slider"
        aria-label="Pitch"
        aria-valuemin={-8}
        aria-valuemax={8}
        aria-valuenow={pitch}
        tabIndex={0}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          fromX(e.clientX);
        }}
        onPointerMove={drag}
        onKeyDown={(e) => {
          const dir = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
          if (!dir) return;
          e.preventDefault();
          setPitch((p) => clamp(Math.round((p + dir * (e.shiftKey ? 1 : 0.1)) * 10) / 10, -8, 8));
        }}
        style={{ position: "relative", height: 28, marginTop: 4, cursor: "pointer", touchAction: "none", outline: "none" }}
      >
        <div style={{ position: "absolute", left: 0, right: 0, top: 16, height: 8, backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 7px)`, opacity: 0.8 }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 8, height: 3, borderRadius: 999, background: t.raised }} />
        <div
          style={{
            position: "absolute",
            left: `calc(${pitchPct}% - 5px)`,
            top: 1,
            width: 10,
            height: 18,
            borderRadius: 5,
            background: "#fff",
            boxShadow: "0 1px 4px rgba(0,0,0,.45)",
          }}
        />
      </div>
    </div>
  );
}
