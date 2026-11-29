"use client";

// Price Sensitivity — single file, no dependencies besides React 18+.
// Copy this file into your app as components/price-sensitivity.tsx and render <PriceSensitivity />.

import { useMemo, useState } from "react";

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

const SEGMENTS = {
  Startup: { mid: 18, k: 6, price0: 12 },
  "Mid-market": { mid: 39, k: 9, price0: 24 },
  Enterprise: { mid: 72, k: 16, price0: 58 },
} as const;

type Segment = keyof typeof SEGMENTS;

const PRICES = Array.from({ length: 48 }, (_, i) => 5 + (i * 95) / 47);

function wouldBuy(price: number, mid: number, k: number) {
  return 1 / (1 + Math.exp((price - mid) / (k || 1)));
}

export default function PriceSensitivity({
  theme = "dark",
  accent = { h: 149, s: 0.77, v: 0.85 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [segment, setSegment] = useState<Segment>("Mid-market");
  const [price, setPrice] = useState(24);
  const spec = SEGMENTS[segment];

  const model = useMemo(() => {
    let bestPrice = PRICES[0];
    let bestRev = -1;
    const rows = PRICES.map((p) => {
      const buy = wouldBuy(p, spec.mid, spec.k);
      const rev = p * buy;
      if (rev > bestRev) {
        bestRev = rev;
        bestPrice = p;
      }
      return { p, buy, rev };
    });
    const band = rows.filter((r) => r.rev >= bestRev * 0.85);
    return {
      rows,
      bestPrice,
      bestRev: bestRev || 1,
      bandLo: band[0]?.p ?? 5,
      bandHi: band[band.length - 1]?.p ?? 100,
    };
  }, [spec.mid, spec.k]);

  const buy = wouldBuy(price, spec.mid, spec.k);
  const rev = price * buy;
  const index = Math.round((rev / (model.bestRev || 1)) * 100);
  const gap = Math.round(model.bestPrice) - Math.round(price);
  const w = 328;
  const h = 132;
  const xOf = (p: number) => ((p - 5) / 95) * w;
  const maxBuy = Math.max(...model.rows.map((r) => r.buy), 0.01);
  const yBuy = (v: number) => h - 16 - (v / maxBuy) * (h - 28);
  const yRev = (v: number) => h - 16 - (v / (model.bestRev || 1)) * (h - 28);

  const buyPath = model.rows
    .map((r, i) => `${i === 0 ? "M" : "L"}${xOf(r.p).toFixed(1)},${yBuy(r.buy).toFixed(1)}`)
    .join(" ");
  const revLine = model.rows
    .map((r, i) => `${i === 0 ? "M" : "L"}${xOf(r.p).toFixed(1)},${yRev(r.rev).toFixed(1)}`)
    .join(" ");
  const revArea = `${revLine} L${w},${h - 16} L0,${h - 16} Z`;
  const px = xOf(price);
  const py = yRev(rev);

  function setFromEvent(clientX: number, rect: DOMRect) {
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / (rect.width || 1)));
    setPrice(Math.round(5 + ratio * 95));
  }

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
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M20 12H4" />
          <path d="M12 4l4 8-4 8" />
          <circle cx="7" cy="12" r="2" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Price sensitivity</span>
      </div>

      <div
        style={{
          position: "relative",
          display: "flex",
          gap: 1,
          padding: 2,
          marginTop: 12,
          borderRadius: 7,
          background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)",
          border: `1px solid ${t.line}`,
        }}
      >
        {(Object.keys(SEGMENTS) as Segment[]).map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={segment === name}
            onClick={() => {
              setSegment(name);
              setPrice(SEGMENTS[name].price0);
            }}
            style={{
              flex: 1,
              border: 0,
              borderRadius: 5,
              padding: "4px 0",
              font: "inherit",
              fontSize: 10.5,
              cursor: "pointer",
              background: segment === name ? t.raised : "transparent",
              color: segment === name ? t.ink : t.muted,
              boxShadow: segment === name ? `0 1px 0 ${t.lineStrong}` : "none",
            }}
          >
            {name}
          </button>
        ))}
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 6, marginTop: 14 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          ${Math.round(price)}
        </span>
        <span style={{ fontSize: 12, color: t.ink2 }}>per seat / mo</span>
      </div>
      <div style={{ position: "relative", marginTop: 4, fontSize: 12, fontWeight: 600, color: gap === 0 ? t.ok : t.warn }}>
        {gap === 0
          ? "At the best price"
          : `About $${Math.abs(gap)} ${gap > 0 ? "below" : "above"} the best price`}
      </div>

      <div style={{ position: "relative", display: "flex", gap: 28, marginTop: 12 }}>
        <div>
          <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>WOULD BUY</div>
          <div style={{ marginTop: 2, fontSize: 16, fontWeight: 620, fontVariantNumeric: "tabular-nums" }}>
            {Math.round(buy * 100)}%
          </div>
        </div>
        <div>
          <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>REVENUE INDEX</div>
          <div style={{ marginTop: 2, fontSize: 16, fontWeight: 620, fontVariantNumeric: "tabular-nums" }}>
            {index} / 100
          </div>
        </div>
      </div>

      <svg
        width="100%"
        viewBox={`0 0 ${w} ${h}`}
        style={{ display: "block", marginTop: 8, cursor: "ew-resize", position: "relative", touchAction: "none" }}
        role="img"
        aria-label="Demand and revenue by price. Drag to set a price."
        onPointerDown={(e) => {
          (e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId);
          setFromEvent(e.clientX, (e.currentTarget as SVGSVGElement).getBoundingClientRect());
        }}
        onPointerMove={(e) => {
          if (!(e.currentTarget as SVGSVGElement).hasPointerCapture(e.pointerId)) return;
          setFromEvent(e.clientX, (e.currentTarget as SVGSVGElement).getBoundingClientRect());
        }}
      >
        <defs>
          <linearGradient id="price-rev-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={t.accent} stopOpacity="0.35" />
            <stop offset="100%" stopColor={t.accent} stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect
          x={xOf(model.bandLo)}
          y={18}
          width={Math.max(2, xOf(model.bandHi) - xOf(model.bandLo))}
          height={h - 34}
          fill={t.accent}
          opacity="0.08"
        />
        <text
          x={(xOf(model.bandLo) + xOf(model.bandHi)) / 2}
          y={14}
          textAnchor="middle"
          fontFamily={MONO}
          fontSize="8"
          letterSpacing="0.12em"
          fill={t.muted}
        >
          ACCEPTABLE
        </text>
        <path d={revArea} fill="url(#price-rev-fill)" />
        <path d={buyPath} fill="none" stroke={t.ink2} strokeWidth="1.4" strokeDasharray="3 3" />
        <path d={revLine} fill="none" stroke={t.accent} strokeWidth="2" />
        <line x1={px} x2={px} y1={20} y2={h - 16} stroke={t.ink} strokeWidth="1.4" />
        <circle cx={px} cy={py} r="5" fill={t.bg} stroke={t.accent} strokeWidth="2" style={{ filter: `drop-shadow(0 0 6px ${t.accent})` }} />
      </svg>
      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 9, color: t.muted }}>
        {["$5", "$25", "$50", "$75", "$100"].map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
      <div style={{ position: "relative", display: "flex", gap: 14, marginTop: 8, fontSize: 10.5, color: t.ink2 }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <span style={{ width: 12, borderTop: `1.5px dashed ${t.ink2}` }} />
          Would buy
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <span style={{ width: 12, height: 2, borderRadius: 1, background: t.accent }} />
          Revenue
        </span>
      </div>

      <button
        type="button"
        onClick={() => setPrice(Math.round(model.bestPrice))}
        style={{
          position: "relative",
          marginTop: 14,
          width: "100%",
          border: 0,
          borderRadius: 8,
          padding: "10px 12px",
          background: t.accent,
          color: "#101010",
          font: "inherit",
          fontSize: 13,
          fontWeight: 650,
          cursor: "pointer",
          boxShadow: t.accentGlow,
        }}
      >
        Use the best price, ${Math.round(model.bestPrice)}
      </button>
    </div>
  );
}
