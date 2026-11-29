"use client";

// Rotary Dial — single file, no dependencies besides React 18+.
// Copy this file into your app as components/rotary-dial.tsx and render <RotaryDial />.

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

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
const ORDER = [4, 3, 2, 1, 0, 9, 8, 7, 6, 5];
const STOP = 126;
const CX = 120;
const CY = 120;
const ORBIT = 74;

function angleOf(digit: number) {
  const i = ORDER.indexOf(digit);
  return (i < 0 ? 0 : i) * 36;
}
function cw(from: number, to: number) {
  return (to - from + 360) % 360;
}
function signed(from: number, to: number) {
  return ((to - from + 540) % 360) - 180;
}

export default function RotaryDial({
  theme = "dark",
  accent = { h: 344, s: 0.72, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const shade = (l: number) => `hsl(${accent.h} ${accent.s * 100}% ${l}%)`;
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<{ digit: number; max: number; prev: number; rot: number; moved: boolean } | null>(null);
  const lock = useRef(false);
  const [digits, setDigits] = useState("");
  const [rot, setRot] = useState(0);
  const [anim, setAnim] = useState(true);
  const [calling, setCalling] = useState(false);

  const commit = (digit: number) => {
    setDigits((s) => (s.length >= 10 ? s : s + String(digit)));
  };

  const pointerAngle = (clientX: number, clientY: number) => {
    const r = svg.current?.getBoundingClientRect();
    if (!r) return 0;
    const dx = clientX - (r.left + r.width / 2);
    const dy = clientY - (r.top + r.height / 2);
    return (Math.atan2(dx, -dy) * 180) / Math.PI;
  };

  const begin = (e: PointerEvent<SVGSVGElement>) => {
    if (lock.current || calling || digits.length >= 10) return;
    const r = svg.current?.getBoundingClientRect();
    if (!r) return;
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    const dist = Math.hypot(dx, dy);
    const scale = r.width / 240 || 1;
    if (Math.abs(dist - ORBIT * scale) > 26 * scale) return;
    const ang = (pointerAngle(e.clientX, e.clientY) + 360) % 360;
    let best = ORDER[0];
    let gap = 999;
    for (const digit of ORDER) {
      const d = Math.abs(signed(angleOf(digit), ang));
      if (d < gap) {
        gap = d;
        best = digit;
      }
    }
    if (gap > 22) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const max = cw(angleOf(best), STOP) || 360;
    drag.current = { digit: best, max, prev: ang, rot: 0, moved: false };
    setAnim(false);
    setRot(0);
  };

  const move = (e: PointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    if (!d || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const ang = (pointerAngle(e.clientX, e.clientY) + 360) % 360;
    const step = signed(d.prev, ang);
    d.prev = ang;
    if (Math.abs(step) > 0.4) d.moved = true;
    d.rot = Math.min(d.max, Math.max(0, d.rot + step));
    setRot(d.rot);
  };

  const end = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const click = !d.moved;
    const reached = d.rot >= d.max * 0.82;
    setAnim(true);
    if (click || reached) {
      setRot(d.max);
      lock.current = true;
      window.setTimeout(() => {
        commit(d.digit);
        setRot(0);
        window.setTimeout(() => {
          lock.current = false;
        }, 280);
      }, click ? 240 : 40);
      return;
    }
    setRot(0);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (calling) return;
    if (e.key >= "0" && e.key <= "9") {
      e.preventDefault();
      commit(Number(e.key));
    } else if (e.key === "Backspace") {
      e.preventDefault();
      setDigits((s) => s.slice(0, -1));
    }
  };

  const stopA = (STOP * Math.PI) / 180;
  const sx1 = CX + Math.sin(stopA) * (ORBIT + 18);
  const sy1 = CY - Math.cos(stopA) * (ORBIT + 18);
  const sx2 = CX + Math.sin(stopA) * (ORBIT + 6);
  const sy2 = CY - Math.cos(stopA) * (ORBIT + 6);

  return (
    <div
      tabIndex={0}
      onKeyDown={onKey}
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
        outline: "none",
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
      }}
    >
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M7 3h6l2 4-3 1a8 8 0 0 0 4 7l1-1 4 2-2 4a2 2 0 0 1-2 .9A15 15 0 0 1 4 8a2 2 0 0 1 1-2l2-3Z" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Dial</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{digits.length}/10</span>
      </div>

      <div style={{ position: "relative", textAlign: "center", marginTop: 10, minHeight: 32 }}>
        {calling ? (
          <div style={{ fontSize: 13, color: t.accent }}>Calling {digits}</div>
        ) : digits ? (
          <div style={{ fontFamily: MONO, fontSize: 16, letterSpacing: "0.08em", fontVariantNumeric: "tabular-nums" }}>{digits}</div>
        ) : (
          <>
            <div style={{ fontSize: 13, color: t.ink2 }}>Drag a hole to the stop</div>
            <div style={{ marginTop: 2, fontSize: 11, color: t.muted }}>or type digits on your keyboard</div>
          </>
        )}
      </div>

      <svg
        ref={svg}
        width="232"
        height="232"
        viewBox="0 0 240 240"
        role="img"
        aria-label="Rotary dial"
        onPointerDown={begin}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        style={{ display: "block", margin: "4px auto 0", cursor: calling ? "default" : "grab", touchAction: "none" }}
      >
        <circle cx={CX} cy={CY} r="104" fill={shade(t.dark ? 36 : 42)} />
        <circle cx={CX} cy={CY} r="98" fill={t.accent} />
        <g style={{ transform: `rotate(${rot}deg)`, transformOrigin: "120px 120px", transition: anim ? "transform .28s cubic-bezier(.2,.8,.2,1)" : "none" }}>
          {ORDER.map((digit) => {
            const a = (angleOf(digit) * Math.PI) / 180;
            const x = CX + Math.sin(a) * ORBIT;
            const y = CY - Math.cos(a) * ORBIT;
            return (
              <g key={digit}>
                <circle cx={x} cy={y} r="16" fill={t.sunken} />
                <text x={x} y={y + 4} textAnchor="middle" fill={t.ink} fontSize="13" fontFamily={SANS} fontWeight="600">
                  {digit}
                </text>
              </g>
            );
          })}
        </g>
        <circle cx={CX} cy={CY} r="46" fill={t.sunken} stroke={t.line} />
        {digits ? (
          <text x={CX} y={CY + 5} textAnchor="middle" fill={t.ink} fontSize={digits.length > 7 ? 11 : 15} fontFamily={MONO}>
            {digits}
          </text>
        ) : (
          <>
            <text x={CX} y={CY - 2} textAnchor="middle" fill={t.ink2} fontSize="8" fontFamily={MONO} letterSpacing="0.18em">
              OVERSIGHT
            </text>
            <text x={CX} y={CY + 14} textAnchor="middle" fill={t.muted} fontSize="10" fontFamily={SANS}>
              dial
            </text>
          </>
        )}
        <line x1={sx1} y1={sy1} x2={sx2} y2={sy2} stroke="#f4f4f2" strokeWidth="4" strokeLinecap="round" />
      </svg>

      <div style={{ position: "relative", display: "flex", gap: 8, marginTop: 6 }}>
        <button
          type="button"
          aria-label="Delete digit"
          disabled={!digits || calling}
          onClick={() => setDigits((s) => s.slice(0, -1))}
          style={foot(t, false, !digits || calling)}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M8 6h12a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H8l-5-6 5-6Z" />
            <path d="m11 10 5 5M16 10l-5 5" />
          </svg>
          Delete
        </button>
        <button
          type="button"
          aria-label={calling ? "End call" : "Call"}
          disabled={!digits}
          onClick={() => digits && setCalling((c) => !c)}
          style={foot(t, Boolean(digits) && !calling, !digits)}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M7 3h4l1 4-2 1a9 9 0 0 0 5 5l1-2 4 1v4a2 2 0 0 1-2 2A15 15 0 0 1 5 7a2 2 0 0 1 2-4Z" />
          </svg>
          {calling ? "End" : "Call"}
        </button>
      </div>
    </div>
  );
}

function foot(
  t: ReturnType<typeof kit>,
  accent: boolean,
  off: boolean,
) {
  return {
    flex: 1,
    height: 36,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 10,
    border: `1px solid ${accent ? t.accent : t.line}`,
    background: accent ? t.accentSoft : t.raised,
    color: off ? t.muted : accent ? t.accent : t.ink,
    fontFamily: SANS,
    fontSize: 12.5,
    fontWeight: 600,
    cursor: off ? "default" : "pointer",
    opacity: off ? 0.55 : 1,
  } as const;
}
