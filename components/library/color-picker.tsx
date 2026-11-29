"use client";

// Color Picker — single file, no dependencies besides React 18+.
// Copy this file into your app as components/color-picker.tsx and render <ColorPicker />.

import { useState, type PointerEvent as PE, type ReactNode } from "react";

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
const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));

const BASE = ["#FF5A1F", "#FF3B30", "#34C759", "#32ADE6", "#0A84FF", "#8B5CFF", "#FF2D55", "#1C1C1E"];

function hsvToRgb(h: number, s: number, v: number) {
  const c = v * s;
  const hp = ((h % 360) + 360) % 360 / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  let r = 0, g = 0, b = 0;
  if (hp < 1) [r, g, b] = [c, x, 0];
  else if (hp < 2) [r, g, b] = [x, c, 0];
  else if (hp < 3) [r, g, b] = [0, c, x];
  else if (hp < 4) [r, g, b] = [0, x, c];
  else if (hp < 5) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const m = v - c;
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)] as const;
}
function rgbToHex(r: number, g: number, b: number) {
  return `#${[r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}
function rgbToHsv(r: number, g: number, b: number) {
  const R = r / 255, G = g / 255, B = b / 255;
  const max = Math.max(R, G, B), min = Math.min(R, G, B);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === R) h = ((G - B) / d) % 6;
    else if (max === G) h = (B - R) / d + 2;
    else h = (R - G) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: max === 0 ? 0 : d / (max || 1), v: max };
}
function parseHex(s: string) {
  const m = s.trim().replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(m)) return null;
  return [parseInt(m.slice(0, 2), 16), parseInt(m.slice(2, 4), 16), parseInt(m.slice(4, 6), 16)] as const;
}

type Mode = "HEX" | "RGB" | "HSL";
type Eye = { open: () => Promise<{ sRGBHex: string }> };

export default function ColorPicker({
  theme = "dark",
  accent = { h: 9, s: 0.96, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [h, setH] = useState(257.3);
  const [s, setS] = useState(0.639);
  const [v, setV] = useState(1);
  const [a, setA] = useState(1);
  const [mode, setMode] = useState<Mode>("HEX");
  const [hexDraft, setHexDraft] = useState<string | null>(null);
  const [swatches, setSwatches] = useState(BASE);
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState(false);

  const [r, g, b] = hsvToRgb(h, s, v);
  const hex = rgbToHex(r, g, b);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2 / 255;
  const d = max - min;
  const sl = d === 0 ? 0 : d / (255 - Math.abs(2 * ((max + min) / 2) - 255) || 1);
  const solid = `rgb(${r} ${g} ${b})`;
  const hue = `hsl(${h} 100% 50%)`;

  const applyRgb = (rr: number, gg: number, bb: number) => {
    const next = rgbToHsv(clamp(rr, 0, 255), clamp(gg, 0, 255), clamp(bb, 0, 255));
    setH(next.h);
    setS(next.s);
    setV(next.v);
  };

  const copy = () => {
    navigator.clipboard?.writeText(hex).catch(() => undefined);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1000);
  };

  const drop = async () => {
    const Ctor = (window as Window & { EyeDropper?: new () => Eye }).EyeDropper;
    if (!Ctor) {
      setNote("Eyedropper needs Chromium");
      return;
    }
    try {
      const got = parseHex((await new Ctor().open()).sRGBHex);
      if (got) applyRgb(got[0], got[1], got[2]);
      setNote("");
    } catch {
      /* dismissed */
    }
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
        <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(120% 80% at 50% -20%, hsl(${accent.h} ${accent.s * 100}% 66% / 0.08), transparent 60%)` }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={solid} aria-hidden>
          <path d="M12 3s6 6.2 6 10a6 6 0 0 1-12 0c0-3.8 6-10 6-10Z" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Color</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 1, padding: 2, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
          {(["HEX", "RGB", "HSL"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 7px",
                font: "inherit",
                fontSize: 9.5,
                cursor: "pointer",
                background: mode === m ? t.raised : "transparent",
                color: mode === m ? t.ink : t.muted,
                boxShadow: mode === m ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <SvPad s={s} v={v} hue={hue} onChange={(ns, nv) => { setS(ns); setV(nv); }} />

      <div style={{ display: "flex", gap: 10, marginTop: 12, alignItems: "center", position: "relative" }}>
        <div style={{ width: 42, height: 42, borderRadius: 10, flex: "none", background: solid, opacity: a, boxShadow: `inset 0 0 0 1px ${t.lineStrong}` }} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
          <Bar
            label="Hue"
            value={h / 360}
            min={0}
            max={360}
            now={Math.round(h)}
            track={`linear-gradient(90deg, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)`}
            onChange={(f) => setH(f * 360)}
          />
          <Bar
            label="Opacity"
            value={a}
            min={0}
            max={100}
            now={Math.round(a * 100)}
            track={`linear-gradient(90deg, transparent, ${solid}), repeating-conic-gradient(#2a2a2a 0% 25%, #3d3d3d 0% 50%)`}
            size="8px 8px, 8px 8px"
            onChange={setA}
          />
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 12, position: "relative" }}>
        <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.08em", color: t.muted, width: 26 }}>{mode}</span>
        {mode === "HEX" && (
          <input
            aria-label="Hex color"
            value={hexDraft ?? hex}
            onChange={(e) => {
              setHexDraft(e.target.value.toUpperCase());
              const got = parseHex(e.target.value);
              if (got) applyRgb(got[0], got[1], got[2]);
            }}
            onBlur={() => setHexDraft(null)}
            style={field(t, 92)}
          />
        )}
        {mode === "RGB" && (
          <Triple
            t={t}
            labels={["Red", "Green", "Blue"]}
            values={[r, g, b]}
            max={255}
            onChange={(i, n) => {
              const next = [r, g, b];
              next[i] = n;
              applyRgb(next[0], next[1], next[2]);
            }}
          />
        )}
        {mode === "HSL" && (
          <Triple
            t={t}
            labels={["Hue", "Saturation", "Lightness"]}
            values={[Math.round(h), Math.round(sl * 100), Math.round(l * 100)]}
            max={i => (i === 0 ? 360 : 100)}
            onChange={(i, n) => {
              const hh = i === 0 ? n : h;
              const ss = i === 1 ? n / 100 : sl;
              const ll = i === 2 ? n / 100 : l;
              const c = (1 - Math.abs(2 * ll - 1)) * ss;
              const hp = hh / 60;
              const x = c * (1 - Math.abs((hp % 2) - 1));
              let rr = 0, gg = 0, bb = 0;
              if (hp < 1) [rr, gg, bb] = [c, x, 0];
              else if (hp < 2) [rr, gg, bb] = [x, c, 0];
              else if (hp < 3) [rr, gg, bb] = [0, c, x];
              else if (hp < 4) [rr, gg, bb] = [0, x, c];
              else if (hp < 5) [rr, gg, bb] = [x, 0, c];
              else [rr, gg, bb] = [c, 0, x];
              const m = ll - c / 2;
              applyRgb(Math.round((rr + m) * 255), Math.round((gg + m) * 255), Math.round((bb + m) * 255));
            }}
          />
        )}
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 11, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>{Math.round(a * 100)}%</span>
        <IconBtn t={t} label="Eyedropper" onClick={drop}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="m14 6 4 4M4 20l5.5-1.2L19 9.2a2 2 0 0 0-2.8-2.8L6.7 15.8 4 20Z" />
          </svg>
        </IconBtn>
        <IconBtn t={t} label={copied ? "Copied" : "Copy hex"} onClick={copy}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <rect x="8" y="8" width="12" height="12" rx="2" />
            <path d="M4 16V6a2 2 0 0 1 2-2h10" />
          </svg>
        </IconBtn>
      </div>
      {note && <div style={{ marginTop: 6, fontSize: 10, color: t.warn }}>{note}</div>}

      <div style={{ display: "flex", gap: 6, marginTop: 12, alignItems: "center", flexWrap: "wrap", position: "relative" }}>
        {swatches.map((sw) => {
          const on = sw.toUpperCase() === hex;
          return (
            <button
              key={sw}
              type="button"
              aria-label={sw}
              aria-pressed={on}
              onClick={() => {
                const got = parseHex(sw);
                if (got) applyRgb(got[0], got[1], got[2]);
              }}
              style={{
                width: 16,
                height: 16,
                borderRadius: 99,
                border: 0,
                padding: 0,
                background: sw,
                cursor: "pointer",
                boxShadow: on ? `0 0 0 2px ${t.bg}, 0 0 0 3.5px ${t.ink}` : `inset 0 0 0 1px ${t.lineStrong}`,
              }}
            />
          );
        })}
        <button
          type="button"
          aria-label="Save swatch"
          onClick={() => setSwatches((list) => (list.includes(hex) ? list : [...list, hex]))}
          style={{
            width: 16,
            height: 16,
            borderRadius: 99,
            border: `1px dashed ${t.lineStrong}`,
            background: "transparent",
            color: t.ink2,
            fontSize: 12,
            lineHeight: 1,
            cursor: "pointer",
            padding: 0,
          }}
        >
          +
        </button>
      </div>
    </div>
  );
}

function field(t: ReturnType<typeof kit>, width: number) {
  return {
    width,
    boxSizing: "border-box" as const,
    border: `1px solid ${t.line}`,
    borderRadius: 7,
    background: t.sunken,
    color: t.ink,
    fontFamily: MONO,
    fontSize: 12,
    padding: "4px 6px",
    outline: "none",
  };
}

function IconBtn({ t, label, onClick, children }: { t: ReturnType<typeof kit>; label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} style={{ width: 26, height: 26, borderRadius: 7, border: `1px solid ${t.line}`, background: t.raised, color: t.ink2, display: "grid", placeItems: "center", cursor: "pointer", padding: 0 }}>
      {children}
    </button>
  );
}

function SvPad({ s, v, hue, onChange }: { s: number; v: number; hue: string; onChange: (s: number, v: number) => void }) {
  const move = (e: PE<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    onChange(clamp((e.clientX - r.left) / (r.width || 1)), 1 - clamp((e.clientY - r.top) / (r.height || 1)));
  };
  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label="Saturation and brightness"
      aria-valuetext={`saturation ${Math.round(s * 100)}%, brightness ${Math.round(v * 100)}%`}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e);
      }}
      onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && move(e)}
      onKeyDown={(e) => {
        const d = e.shiftKey ? 0.05 : 0.01;
        if (e.key === "ArrowRight") onChange(clamp(s + d), v);
        else if (e.key === "ArrowLeft") onChange(clamp(s - d), v);
        else if (e.key === "ArrowUp") { e.preventDefault(); onChange(s, clamp(v + d)); }
        else if (e.key === "ArrowDown") { e.preventDefault(); onChange(s, clamp(v - d)); }
        else return;
        e.preventDefault();
      }}
      style={{
        position: "relative",
        marginTop: 12,
        height: 132,
        borderRadius: 12,
        cursor: "crosshair",
        touchAction: "none",
        background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, ${hue})`,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: `calc(${s * 100}% - 7px)`,
          top: `calc(${(1 - v) * 100}% - 7px)`,
          width: 14,
          height: 14,
          borderRadius: 99,
          border: "2px solid #fff",
          boxShadow: "0 0 0 1px rgba(0,0,0,0.4), 0 1px 4px rgba(0,0,0,0.4)",
          background: hue,
        }}
      />
    </div>
  );
}

function Bar({
  label,
  value,
  min,
  max,
  now,
  track,
  size,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  now: number;
  track: string;
  size?: string;
  onChange: (f: number) => void;
}) {
  const move = (e: PE<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    onChange(clamp((e.clientX - r.left) / (r.width || 1)));
  };
  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={now}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e);
      }}
      onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && move(e)}
      onKeyDown={(e) => {
        const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? 0.01 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -0.01 : 0;
        if (!d) return;
        e.preventDefault();
        onChange(clamp(value + d * (e.shiftKey ? 5 : 1)));
      }}
      style={{ position: "relative", height: 16, cursor: "pointer", touchAction: "none" }}
    >
      <div style={{ position: "absolute", left: 0, right: 0, top: 3, height: 10, borderRadius: 5, background: track, backgroundSize: size }} />
      <div style={{ position: "absolute", top: 1, left: `calc(${value * 100}% - 7px)`, width: 14, height: 14, borderRadius: 99, background: "#fff", boxShadow: "0 1px 4px rgba(0,0,0,0.45)" }} />
    </div>
  );
}

function Triple({
  t,
  labels,
  values,
  max,
  onChange,
}: {
  t: ReturnType<typeof kit>;
  labels: string[];
  values: number[];
  max: number | ((i: number) => number);
  onChange: (i: number, n: number) => void;
}) {
  return (
    <div style={{ display: "flex", gap: 4 }}>
      {values.map((n, i) => (
        <input
          key={labels[i]}
          aria-label={labels[i]}
          value={String(n)}
          onChange={(e) => {
            const cap = typeof max === "function" ? max(i) : max;
            const v = Number(e.target.value.replace(/[^\d.-]/g, ""));
            if (Number.isFinite(v)) onChange(i, clamp(v, 0, cap));
          }}
          style={field(t, 46)}
        />
      ))}
    </div>
  );
}
