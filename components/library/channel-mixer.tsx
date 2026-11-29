"use client";

// Channel Mixer — single file, no dependencies besides React 18+.
// Copy this file into your app as components/channel-mixer.tsx and render <ChannelMixer />.

import { useEffect, useRef, useState } from "react";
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

type Ch = { name: string; speed: number; phase: number };

const CHANNELS: Ch[] = [
  { name: "Vox", speed: 0.011, phase: 0.2 },
  { name: "Gtr", speed: 0.017, phase: 1.4 },
  { name: "Bass", speed: 0.008, phase: 2.6 },
  { name: "Drums", speed: 0.023, phase: 3.9 },
];

const TRACK = 130;
const SEGS = 16;

const db = (v: number): string => (v <= 0.001 ? "-∞" : `${(20 * Math.log10(v / 0.75)).toFixed(1)}`);

export default function ChannelMixer({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [levels, setLevels] = useState<number[]>([0.78, 0.64, 0.7, 0.55]);
  const [mute, setMute] = useState<boolean[]>([false, false, false, false]);
  const [solo, setSolo] = useState<boolean[]>([false, true, false, false]);
  const [tick, setTick] = useState(0);
  const dragIdx = useRef<number | null>(null);

  useEffect(() => {
    const id = setInterval(() => setTick((n) => n + 1), 90);
    return () => clearInterval(id);
  }, []);

  const anySolo = solo.some(Boolean);
  const audible = (i: number) => !mute[i] && (!anySolo || solo[i]);

  const setFromY = (i: number, el: HTMLDivElement, clientY: number) => {
    const r = el.getBoundingClientRect();
    const v = 1 - (clientY - r.top) / (r.height || 1);
    setLevels((p) => p.map((x, k) => (k === i ? Math.min(1, Math.max(0, v)) : x)));
  };
  const onDown = (e: PointerEvent<HTMLDivElement>, i: number) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragIdx.current = i;
    setFromY(i, e.currentTarget, e.clientY);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>, i: number) => {
    if (dragIdx.current === i) setFromY(i, e.currentTarget, e.clientY);
  };

  const small = (on: boolean, color: string) => ({
    width: 34,
    height: 22,
    borderRadius: 6,
    border: `1px solid ${on ? color : t.line}`,
    background: on ? color : t.panel,
    color: on ? t.bg : t.muted,
    fontSize: 10,
    fontWeight: 600,
    fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
    cursor: "pointer",
    padding: 0,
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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Live mix</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          48 kHz · 24-bit
        </span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginTop: 14 }}>
        {CHANNELS.map((c, i) => {
          const ok = audible(i);
          const raw = 0.5 + 0.5 * Math.sin(tick * c.speed * 9 + c.phase) * Math.cos(tick * c.speed * 3.1 + c.phase);
          const meter = ok ? Math.min(1, Math.max(0.04, raw * levels[i] * 1.15)) : 0;
          const lit = Math.round(meter * SEGS);
          return (
            <div key={c.name} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "10px 0 8px", borderRadius: 10, background: t.panel }}>
              <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', color: ok ? t.ink2 : t.muted }}>
                {c.name}
              </div>
              <div style={{ display: "flex", gap: 5, alignItems: "stretch" }}>
                <div style={{ width: 6, height: TRACK, display: "flex", flexDirection: "column-reverse", gap: 1.5 }}>
                  {Array.from({ length: SEGS }, (_, s) => (
                    <div
                      key={s}
                      style={{
                        flex: 1,
                        borderRadius: 1,
                        background: s < lit ? (s > SEGS - 3 ? t.bad : s > SEGS - 6 ? t.warn : t.ok) : t.line,
                        opacity: s < lit ? 1 : 0.6,
                      }}
                    />
                  ))}
                </div>
                <div
                  role="slider"
                  tabIndex={0}
                  aria-label={`${c.name} level`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(levels[i] * 100)}
                  aria-orientation="vertical"
                  onPointerDown={(e) => onDown(e, i)}
                  onPointerMove={(e) => onMove(e, i)}
                  onPointerUp={() => {
                    dragIdx.current = null;
                  }}
                  onPointerCancel={() => {
                    dragIdx.current = null;
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowUp") setLevels((p) => p.map((x, k) => (k === i ? Math.min(1, x + 0.03) : x)));
                    if (e.key === "ArrowDown") setLevels((p) => p.map((x, k) => (k === i ? Math.max(0, x - 0.03) : x)));
                  }}
                  style={{ position: "relative", width: 22, height: TRACK, cursor: "ns-resize", touchAction: "none", outline: "none" }}
                >
                  <div style={{ position: "absolute", left: 9, width: 4, top: 0, bottom: 0, borderRadius: 999, background: t.line }} />
                  <div style={{ position: "absolute", left: 9, width: 4, bottom: 0, height: `${levels[i] * 100}%`, borderRadius: 999, background: ok ? t.accent : t.muted }} />
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      width: 22,
                      height: 12,
                      bottom: `calc(${levels[i] * 100}% - 6px)`,
                      borderRadius: 3,
                      background: t.bg,
                      border: `1px solid ${t.ink2}`,
                      boxShadow: "0 1px 3px rgba(0,0,0,.2)",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <div style={{ width: 12, height: 1.5, background: t.ink2 }} />
                  </div>
                </div>
              </div>
              <div style={{ fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 10, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>
                {db(levels[i])} dB
              </div>
              <div style={{ display: "flex", gap: 3 }}>
                <button
                  aria-label={`Mute ${c.name}`}
                  aria-pressed={mute[i]}
                  onClick={() => setMute((p) => p.map((x, k) => (k === i ? !x : x)))}
                  style={{ ...small(mute[i], t.bad), width: 26 }}
                >
                  M
                </button>
                <button
                  aria-label={`Solo ${c.name}`}
                  aria-pressed={solo[i]}
                  onClick={() => setSolo((p) => p.map((x, k) => (k === i ? !x : x)))}
                  style={{ ...small(solo[i], t.warn), width: 26 }}
                >
                  S
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
