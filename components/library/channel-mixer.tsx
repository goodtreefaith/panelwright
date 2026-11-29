"use client";

// Channel Mixer — single file, no dependencies besides React 18+.
// Copy this file into your app as components/channel-mixer.tsx and render <ChannelMixer />.

import { useEffect, useState, type KeyboardEvent as KE, type PointerEvent as PE } from "react";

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
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

type Chan = { id: string; name: string; gain: number; pan: number; mute: boolean; solo: boolean; master?: boolean };

const SEED: Chan[] = [
  { id: "kick", name: "Kick", gain: 0, pan: 0, mute: false, solo: false },
  { id: "bass", name: "Bass", gain: -1.7, pan: -20, mute: false, solo: false },
  { id: "keys", name: "Keys", gain: -3.7, pan: 30, mute: false, solo: false },
  { id: "vox", name: "Vox", gain: -0.9, pan: 0, mute: false, solo: false },
  { id: "master", name: "Master", gain: 0, pan: 0, mute: false, solo: false, master: true },
];

function dbText(n: number) {
  const v = Math.abs(n).toFixed(1);
  if (n > 0.04) return `+${v} dB`;
  if (n < -0.04) return `\u2212${v} dB`;
  return "+0.0 dB";
}
function panText(p: number) {
  const n = Math.abs(Math.round(p));
  if (n < 3) return "C";
  return p < 0 ? `L${n}` : `R${n}`;
}

export default function ChannelMixer({
  theme = "dark",
  accent = { h: 14, s: 0.74, v: 0.7 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [chs, setChs] = useState<Chan[]>(SEED);
  const [meters, setMeters] = useState<number[]>([0.4, 0.35, 0.28, 0.38, 0.42]);
  const [peaks, setPeaks] = useState<number[]>([0.5, 0.4, 0.32, 0.45, 0.5]);

  const soloOn = chs.some((c) => c.solo && !c.master);

  useEffect(() => {
    const id = window.setInterval(() => {
      setMeters(() =>
        chs.map((c) => {
          const cut = c.mute || (soloOn && !c.solo && !c.master);
          if (cut) return 0.04;
          const base = (c.gain + 12) / 18;
          return clamp(base * (0.45 + Math.random() * 0.55), 0.05, 1);
        }),
      );
      setPeaks((prev) =>
        prev.map((p, i) => {
          const m = chs[i];
          const cut = m.mute || (soloOn && !m.solo && !m.master);
          const target = cut ? 0.04 : (m.gain + 12) / 18;
          return Math.max(target * 0.7, p * 0.94);
        }),
      );
    }, 160);
    return () => window.clearInterval(id);
  }, [chs, soloOn]);

  const patch = (id: string, next: Partial<Chan>) => setChs((rows) => rows.map((c) => (c.id === id ? { ...c, ...next } : c)));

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
        position: "relative",
        overflow: "hidden",
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
      }}
    >
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(120% 80% at 50% -20%, hsl(${accent.h} ${accent.s * 100}% 66% / 0.1), transparent 55%)` }} />
      )}
      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M6 4v16M12 8v12M18 6v14" />
          <circle cx="6" cy="8" r="2" fill={t.bg} />
          <circle cx="12" cy="14" r="2" fill={t.bg} />
          <circle cx="18" cy="10" r="2" fill={t.bg} />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Mixer</span>
        <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 5, fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.ok }}>
          <span style={{ width: 6, height: 6, borderRadius: 99, background: t.ok, boxShadow: `0 0 8px ${t.ok}` }} />
          LIVE
        </span>
      </div>

      <div style={{ display: "flex", gap: 5, marginTop: 12, position: "relative" }}>
        {chs.map((c, i) => {
          const cut = c.mute || (soloOn && !c.solo && !c.master);
          return (
            <div
              key={c.id}
              style={{
                flex: 1,
                minWidth: 0,
                background: t.sunken,
                border: `1px solid ${c.master ? t.accent : t.line}`,
                borderRadius: 12,
                padding: "8px 3px 7px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                boxShadow: c.master ? t.accentGlow : "none",
                opacity: cut ? 0.55 : 1,
              }}
            >
              {c.master ? (
                <div style={{ height: 36, display: "grid", placeItems: "center", fontFamily: MONO, fontSize: 9, letterSpacing: "0.14em", color: t.accent, fontWeight: 700 }}>OUT</div>
              ) : (
                <Pan t={t} value={c.pan} label={`${c.name} pan`} onChange={(pan) => patch(c.id, { pan })} />
              )}
              <div style={{ fontFamily: MONO, fontSize: 9, color: t.muted, height: 12 }}>{c.master ? "" : panText(c.pan)}</div>
              <Fader
                t={t}
                gain={c.gain}
                meter={meters[i] ?? 0}
                peak={peaks[i] ?? 0}
                label={`${c.name} level`}
                onChange={(gain) => patch(c.id, { gain })}
              />
              <div style={{ fontFamily: MONO, fontSize: 9, marginTop: 6, fontVariantNumeric: "tabular-nums", color: t.ink2 }}>{dbText(c.gain)}</div>
              {c.master ? (
                <div style={{ marginTop: 6, fontFamily: MONO, fontSize: 8, letterSpacing: "0.12em", color: t.muted }}>STEREO</div>
              ) : (
                <div style={{ display: "flex", gap: 3, marginTop: 6 }}>
                  <Mini t={t} on={c.mute} label={`Mute ${c.name}`} bad onClick={() => patch(c.id, { mute: !c.mute })}>M</Mini>
                  <Mini t={t} on={c.solo} label={`Solo ${c.name}`} onClick={() => patch(c.id, { solo: !c.solo })}>S</Mini>
                </div>
              )}
              <div style={{ marginTop: 6, fontSize: 10, fontWeight: 650, color: c.master ? t.accent : t.ink }}>{c.name}</div>
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 10, textAlign: "center", fontSize: 9.5, color: t.muted, position: "relative" }}>
        Drag faders · double-click resets to 0 dB · M mutes, S solos
      </div>
    </div>
  );
}

function Mini({
  t,
  on,
  bad,
  label,
  onClick,
  children,
}: {
  t: ReturnType<typeof kit>;
  on: boolean;
  bad?: boolean;
  label: string;
  onClick: () => void;
  children: string;
}) {
  const bg = on ? (bad ? t.bad : t.accent) : "transparent";
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={on}
      onClick={onClick}
      style={{
        width: 16,
        height: 16,
        borderRadius: 4,
        border: `1px solid ${on ? bg : t.lineStrong}`,
        background: bg,
        color: on ? "#0a0a0a" : t.muted,
        font: "inherit",
        fontSize: 8,
        fontWeight: 800,
        padding: 0,
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  );
}

function Pan({ t, value, label, onChange }: { t: ReturnType<typeof kit>; value: number; label: string; onChange: (n: number) => void }) {
  const ang = (value / 100) * 140;
  const setFrom = (e: PE<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    let deg = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI + 90;
    if (deg > 180) deg -= 360;
    deg = clamp(deg, -140, 140);
    onChange(Math.round((deg / 140) * 100));
  };
  const key = (e: KE<HTMLDivElement>) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? 5 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -5 : 0;
    if (!d) return;
    e.preventDefault();
    onChange(clamp(value + d, -100, 100));
  };
  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={-100}
      aria-valuemax={100}
      aria-valuenow={Math.round(value)}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        setFrom(e);
      }}
      onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && setFrom(e)}
      onDoubleClick={() => onChange(0)}
      onKeyDown={key}
      style={{ width: 28, height: 28, position: "relative", cursor: "grab", touchAction: "none" }}
    >
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
        <circle cx="14" cy="14" r="11" fill={t.raised} stroke={t.lineStrong} />
        <line x1="14" y1="14" x2="14" y2="5" stroke={t.accent} strokeWidth="2" strokeLinecap="round" transform={`rotate(${ang} 14 14)`} />
      </svg>
    </div>
  );
}

function Fader({
  t,
  gain,
  meter,
  peak,
  label,
  onChange,
}: {
  t: ReturnType<typeof kit>;
  gain: number;
  meter: number;
  peak: number;
  label: string;
  onChange: (n: number) => void;
}) {
  const f = (gain + 12) / 18;
  const fromY = (e: PE<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const p = 1 - (e.clientY - r.top) / (r.height || 1);
    onChange(Math.round((-12 + clamp(p, 0, 1) * 18) * 10) / 10);
  };
  const lit = Math.round(clamp(meter, 0, 1) * 14);
  const peakI = Math.round(clamp(peak, 0, 1) * 13);
  return (
    <div style={{ display: "flex", gap: 3, height: 108, marginTop: 4 }}>
      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={-12}
        aria-valuemax={6}
        aria-valuenow={gain}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          fromY(e);
        }}
        onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && fromY(e)}
        onDoubleClick={() => onChange(0)}
        onKeyDown={(e) => {
          const d = e.key === "ArrowUp" ? 0.5 : e.key === "ArrowDown" ? -0.5 : 0;
          if (!d) return;
          e.preventDefault();
          onChange(clamp(Math.round((gain + d) * 10) / 10, -12, 6));
        }}
        style={{ position: "relative", width: 18, height: "100%", cursor: "ns-resize", touchAction: "none" }}
      >
        <div style={{ position: "absolute", left: 7, top: 4, bottom: 4, width: 4, borderRadius: 2, background: t.lineStrong }} />
        <div style={{ position: "absolute", left: 7, bottom: 4, width: 4, height: `${f * 100}%`, maxHeight: "calc(100% - 8px)", borderRadius: 2, background: t.accent, boxShadow: t.accentGlow }} />
        <div
          style={{
            position: "absolute",
            left: 0,
            width: 18,
            height: 10,
            borderRadius: 3,
            background: "#f4f4f2",
            boxShadow: "0 1px 3px rgba(0,0,0,0.45)",
            top: `calc(${(1 - f) * 100}% - 5px)`,
          }}
        >
          <div style={{ position: "absolute", left: 3, right: 3, top: 4, height: 1, background: "rgba(0,0,0,0.35)" }} />
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column-reverse", gap: 2, width: 6, padding: "4px 0" }}>
        {Array.from({ length: 14 }).map((_, i) => {
          const hot = i < lit;
          const color = i > 11 ? t.bad : i > 8 ? t.warn : t.accent;
          return <span key={i} style={{ flex: 1, borderRadius: 1, background: hot ? color : t.line, boxShadow: i === peakI ? `0 0 4px ${color}` : "none", outline: i === peakI ? `1px solid ${color}` : "none" }} />;
        })}
      </div>
    </div>
  );
}
