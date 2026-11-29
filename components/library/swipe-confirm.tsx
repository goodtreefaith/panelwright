"use client";

// Swipe Confirm — single file, no dependencies besides React 18+.
// Copy this file into your app as components/swipe-confirm.tsx and render <SwipeConfirm />.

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
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export default function SwipeConfirm({
  theme = "dark",
  accent = { h: 343, s: 0.72, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const track = useRef<HTMLDivElement>(null);
  const [x, setX] = useState(0);
  const [sent, setSent] = useState(false);
  const [spring, setSpring] = useState(true);

  const at = (clientX: number) => {
    const r = track.current?.getBoundingClientRect();
    if (!r) return 0;
    const travel = Math.max(1, r.width - 48);
    return clamp((clientX - r.left - 24) / travel, 0, 1);
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (sent) return;
    setSpring(false);
    e.currentTarget.setPointerCapture(e.pointerId);
    setX(at(e.clientX));
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (sent || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    setX(at(e.clientX));
  };
  const up = () => {
    if (sent) return;
    setSpring(true);
    if (x > 0.92) {
      setX(1);
      setSent(true);
    } else setX(0);
  };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    if (sent) return;
    const dir = e.key === "ArrowRight" ? 0.08 : e.key === "ArrowLeft" ? -0.08 : 0;
    if (!dir && e.key !== "Enter") return;
    e.preventDefault();
    setSpring(true);
    if (e.key === "Enter") {
      if (x > 0.92) {
        setX(1);
        setSent(true);
      }
      return;
    }
    setX((v) => {
      const next = clamp(v + dir * (e.shiftKey ? 3 : 1), 0, 1);
      if (next > 0.92) {
        setSent(true);
        return 1;
      }
      return next;
    });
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
        position: "relative",
        overflow: "hidden",
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
      }}
    >
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(90% 80% at 50% 120%, ${t.accent}28, transparent 62%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
          <path d="M6 4h10l4 8-4 8H6l4-8-4-8Z" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Send money</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, letterSpacing: "0.08em", color: t.muted }}>VISA ·· 4821</span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 10, marginTop: 14 }}>
        <span style={{ width: 36, height: 36, borderRadius: "50%", background: t.accent, color: "#fff", display: "grid", placeItems: "center", fontWeight: 700, flex: "none" }}>M</span>
        <span style={{ flex: 1, minWidth: 0 }}>
          <span style={{ display: "block", fontSize: 13.5, fontWeight: 640 }}>Maya Chen</span>
          <span style={{ display: "block", marginTop: 1, fontSize: 11, color: t.muted }}>Dinner split · Oct 24</span>
        </span>
        <span style={{ fontSize: 26, fontWeight: 650, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>$240</span>
      </div>

      {sent ? (
        <div style={{ position: "relative", marginTop: 14 }}>
          <div style={{ height: 48, borderRadius: 999, background: t.accent, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, color: "#141414", fontWeight: 700, boxShadow: t.accentGlow }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="2.4" aria-hidden>
              <path d="m5 12 5 5L20 7" />
            </svg>
            Sent · $240
          </div>
          <button
            type="button"
            aria-label="Send another transfer"
            onClick={() => {
              setSent(false);
              setX(0);
            }}
            style={{ marginTop: 8, width: "100%", border: 0, background: "transparent", color: t.muted, font: "inherit", fontSize: 11, cursor: "pointer" }}
          >
            Send another
          </button>
        </div>
      ) : (
        <>
          <div
            ref={track}
            role="slider"
            tabIndex={0}
            aria-label="Slide to send"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(x * 100)}
            onKeyDown={key}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            style={{
              position: "relative",
              marginTop: 14,
              height: 48,
              borderRadius: 999,
              background: t.sunken,
              border: `1px solid ${t.line}`,
              touchAction: "none",
              cursor: "grab",
              outline: "none",
              overflow: "hidden",
            }}
          >
            <div aria-hidden style={{ position: "absolute", inset: "0 56px 0 56px", backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 7px)`, opacity: 0.8, maskImage: "linear-gradient(90deg, transparent, #000 20%, #000 80%, transparent)" }} />
            <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: t.ink2, fontSize: 13, fontWeight: 600, opacity: 1 - x, pointerEvents: "none" }}>
              Slide to send
            </div>
            <div
              style={{
                position: "absolute",
                top: 4,
                left: `calc(${x} * (100% - 48px))`,
                width: 40,
                height: 40,
                borderRadius: "50%",
                background: t.accent,
                boxShadow: t.accentGlow,
                display: "grid",
                placeItems: "center",
                transition: spring ? "left .22s ease" : "none",
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </div>
          </div>
          <div style={{ position: "relative", marginTop: 8, textAlign: "center", fontSize: 11, color: t.muted }}>Drag all the way to confirm</div>
        </>
      )}
    </div>
  );
}
