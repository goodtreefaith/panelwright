"use client";

// Typography Controls — single file, no dependencies besides React 18+.
// Copy this file into your app as components/typography-controls.tsx and render <TypographyControls />.

import { useRef, useState, type PointerEvent, type ReactNode } from "react";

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

const FAMILIES = {
  sans: { label: "Sans", stack: "'Funnel Sans', Inter, system-ui, sans-serif" },
  serif: { label: "Serif", stack: "Georgia, 'Times New Roman', serif" },
  mono: { label: "Mono", stack: "'Geist Mono', ui-monospace, Menlo, monospace" },
} as const;

type Family = keyof typeof FAMILIES;
const WEIGHTS = [300, 400, 500, 600, 700, 800] as const;

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const pretty = (n: number) => String(Math.round(n * 100) / 100);

export default function TypographyControls({
  theme = "dark",
  accent = { h: 340, s: 0.66, v: 0.96 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [family, setFamily] = useState<Family>("sans");
  const [size, setSize] = useState(28);
  const [weight, setWeight] = useState(600);
  const [line, setLine] = useState(1.15);
  const [tracking, setTracking] = useState(-0.02);
  const [mark, setMark] = useState(false);
  const [strike, setStrike] = useState(false);
  const [under, setUnder] = useState(false);
  const [upper, setUpper] = useState(false);
  const [italic, setItalic] = useState(false);
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  const stack = FAMILIES[family].stack;
  const deco = [under ? "underline" : "", strike ? "line-through" : ""].filter(Boolean).join(" ");
  const css = [
    `font-family: ${stack};`,
    `font-size: ${size}px;`,
    `font-weight: ${weight};`,
    `line-height: ${pretty(line)};`,
    `letter-spacing: ${pretty(tracking)}em;`,
    italic ? "font-style: italic;" : "",
    upper ? "text-transform: uppercase;" : "",
    deco ? `text-decoration: ${deco};` : "",
    mark ? `background: ${t.accentSoft};` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const copy = () => {
    const clip = navigator.clipboard;
    if (!clip) return;
    void clip.writeText(css).then(
      () => {
        setCopied(true);
        if (timer.current) window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), 1200);
      },
      () => setCopied(false),
    );
  };

  const label = {
    fontFamily: MONO,
    fontSize: 9,
    letterSpacing: "0.1em",
    textTransform: "uppercase" as const,
    color: t.muted,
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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M5 19 12 5l7 14" />
          <path d="M8 14h8" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Text style</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          {size} / {weight}
        </span>
      </div>

      <div
        style={{
          position: "relative",
          marginTop: 12,
          minHeight: 92,
          borderRadius: 14,
          background: t.raised,
          border: `1px solid ${t.line}`,
          display: "flex",
          alignItems: "center",
          padding: "14px 16px",
          boxSizing: "border-box",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            fontFamily: stack,
            fontSize: size,
            fontWeight: weight,
            lineHeight: line,
            letterSpacing: `${tracking}em`,
            fontStyle: italic ? "italic" : "normal",
            textTransform: upper ? "uppercase" : "none",
            textDecoration: deco || "none",
            background: mark ? t.accentSoft : "transparent",
            borderRadius: 4,
            color: t.ink,
          }}
        >
          Make every number feel alive.
        </div>
      </div>

      <div
        style={{
          position: "relative",
          marginTop: 12,
          display: "flex",
          gap: 2,
          padding: 2,
          width: "fit-content",
          borderRadius: 8,
          background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)",
        }}
      >
        {(Object.keys(FAMILIES) as Family[]).map((k) => (
          <button
            key={k}
            aria-pressed={family === k}
            onClick={() => setFamily(k)}
            style={{
              border: 0,
              borderRadius: 6,
              padding: "4px 10px",
              font: "inherit",
              fontSize: 11.5,
              cursor: "pointer",
              background: family === k ? t.raised : "transparent",
              color: family === k ? t.ink : t.muted,
              boxShadow: family === k ? `0 1px 0 ${t.lineStrong}` : "none",
            }}
          >
            {FAMILIES[k].label}
          </button>
        ))}
      </div>

      <div style={{ position: "relative", display: "flex", gap: 12, marginTop: 14, alignItems: "flex-end" }}>
        <div style={{ flex: "0 0 auto" }}>
          <div style={label}>Size</div>
          <div style={{ marginTop: 6, display: "flex", alignItems: "center", height: 32, borderRadius: 8, border: `1px solid ${t.line}`, background: t.sunken }}>
            <Step glyph="−" label="Decrease size" disabled={size <= 12} onClick={() => setSize((s) => Math.max(12, s - 1))} color={t.ink2} />
            <span style={{ minWidth: 28, textAlign: "center", fontFamily: MONO, fontSize: 13, fontVariantNumeric: "tabular-nums" }}>{size}</span>
            <span style={{ fontSize: 10, color: t.muted, marginRight: 2 }}>px</span>
            <Step glyph="+" label="Increase size" disabled={size >= 48} onClick={() => setSize((s) => Math.min(48, s + 1))} color={t.ink2} />
          </div>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={label}>Weight</div>
          <div style={{ marginTop: 6, display: "flex", gap: 2 }}>
            {WEIGHTS.map((w) => (
              <button
                key={w}
                aria-label={`Weight ${w}`}
                aria-pressed={weight === w}
                onClick={() => setWeight(w)}
                style={{
                  flex: 1,
                  height: 32,
                  border: 0,
                  borderRadius: 7,
                  background: weight === w ? t.accentSoft : "transparent",
                  color: weight === w ? t.accent : t.muted,
                  fontFamily: SANS,
                  fontWeight: w,
                  fontSize: 15,
                  cursor: "pointer",
                }}
              >
                A
              </button>
            ))}
          </div>
        </div>
      </div>

      <Slider t={t} label="Line height" value={line} min={0.9} max={1.8} step={0.05} display={pretty(line)} onChange={setLine} />
      <Slider t={t} label="Tracking" value={tracking} min={-0.08} max={0.12} step={0.01} display={`${pretty(tracking)} em`} onChange={setTracking} />

      <div style={{ position: "relative", display: "flex", gap: 6, marginTop: 12 }}>
        <Tool label="Highlight" active={mark} onClick={() => setMark((v) => !v)} t={t}>
          <span style={{ width: 12, height: 12, borderRadius: 3, background: t.accent, display: "block" }} />
        </Tool>
        <Tool label="Strikethrough" active={strike} onClick={() => setStrike((v) => !v)} t={t}>
          <span style={{ fontSize: 13, textDecoration: "line-through", fontWeight: 650 }}>S</span>
        </Tool>
        <Tool label="Underline" active={under} onClick={() => setUnder((v) => !v)} t={t}>
          <span style={{ fontSize: 13, textDecoration: "underline", fontWeight: 650 }}>U</span>
        </Tool>
        <Tool label="Uppercase" active={upper} onClick={() => setUpper((v) => !v)} t={t}>
          <span style={{ fontSize: 13, fontWeight: 650 }}>T</span>
        </Tool>
        <Tool label="Italic" active={italic} onClick={() => setItalic((v) => !v)} t={t}>
          <span style={{ fontSize: 14, fontStyle: "italic", fontFamily: "Georgia, serif", fontWeight: 650 }}>I</span>
        </Tool>
      </div>

      <div style={{ position: "relative", marginTop: 12, borderRadius: 12, background: t.sunken, border: `1px solid ${t.line}`, padding: "10px 12px 12px" }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          <span style={label}>CSS</span>
          <button
            onClick={copy}
            style={{
              marginLeft: "auto",
              display: "flex",
              alignItems: "center",
              gap: 5,
              border: 0,
              background: "transparent",
              color: copied ? t.accent : t.ink2,
              font: "inherit",
              fontSize: 11,
              cursor: "pointer",
              padding: 0,
            }}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden>
              <rect x="4" y="4" width="6.5" height="6.5" rx="1.2" />
              <path d="M8 4V2.2A1.2 1.2 0 0 0 6.8 1H2.2A1.2 1.2 0 0 0 1 2.2v4.6A1.2 1.2 0 0 0 2.2 8H4" />
            </svg>
            {copied ? "Copied" : "Copy CSS"}
          </button>
        </div>
        <pre
          style={{
            margin: "8px 0 0",
            fontFamily: MONO,
            fontSize: 11,
            lineHeight: 1.55,
            color: t.ink2,
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
          }}
        >
          {css}
        </pre>
      </div>
    </div>
  );
}

function Slider({
  t,
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  t: ReturnType<typeof kit>;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (n: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const pct = ((value - min) / (max - min || 1)) * 100;
  const fromX = (clientX: number) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const f = clamp((clientX - r.left) / (r.width || 1), 0, 1);
    const raw = min + f * (max - min);
    const snapped = Math.round(raw / (step || 1)) * step;
    onChange(clamp(Math.round(snapped * 1000) / 1000, min, max));
  };
  const drag = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    fromX(e.clientX);
  };
  return (
    <div style={{ position: "relative", marginTop: 12 }}>
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase", color: t.muted }}>{label}</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 11, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>{display}</span>
      </div>
      <div
        ref={ref}
        role="slider"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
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
          onChange(clamp(Math.round((value + dir * step * (e.shiftKey ? 5 : 1)) * 1000) / 1000, min, max));
        }}
        style={{ position: "relative", height: 22, marginTop: 4, cursor: "pointer", touchAction: "none", outline: "none" }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 6,
            height: 10,
            backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 8px)`,
            opacity: 0.7,
          }}
        />
        <div style={{ position: "absolute", left: 0, right: 0, top: 9, height: 4, borderRadius: 999, background: t.raised }} />
        <div style={{ position: "absolute", left: 0, top: 9, width: `${pct}%`, height: 4, borderRadius: 999, background: t.accent }} />
        <div
          style={{
            position: "absolute",
            left: `calc(${pct}% - 7px)`,
            top: 4,
            width: 14,
            height: 14,
            borderRadius: 999,
            background: "#fff",
            boxShadow: "0 1px 3px rgba(0,0,0,.4)",
          }}
        />
      </div>
    </div>
  );
}

function Step({ glyph, label, disabled, onClick, color }: { glyph: string; label: string; disabled: boolean; onClick: () => void; color: string }) {
  return (
    <button
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      style={{
        width: 26,
        height: 32,
        border: 0,
        background: "transparent",
        color: disabled ? color : color,
        opacity: disabled ? 0.35 : 1,
        cursor: disabled ? "default" : "pointer",
        fontSize: 15,
        fontFamily: "inherit",
      }}
    >
      {glyph}
    </button>
  );
}

function Tool({
  label,
  active,
  onClick,
  t,
  children,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  t: ReturnType<typeof kit>;
  children: ReactNode;
}) {
  return (
    <button
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      style={{
        width: 36,
        height: 32,
        borderRadius: 8,
        border: `1px solid ${active ? t.accent : t.line}`,
        background: active ? t.accentSoft : t.raised,
        color: active ? t.accent : t.ink2,
        cursor: "pointer",
        display: "grid",
        placeItems: "center",
        padding: 0,
      }}
    >
      {children}
    </button>
  );
}
