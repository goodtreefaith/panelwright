"use client";

// Unit Economics — single file, no dependencies besides React 18+.
// Copy this file into your app as components/unit-economics.tsx and render <UnitEconomics />.

import { useState } from "react";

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

const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

const SEGMENTS: Record<string, { label: string; arpa: number; margin: number; churn: number; cac: number }> = {
  smb: { label: "SMB", arpa: 84, margin: 0.78, churn: 0.031, cac: 420 },
  mid: { label: "Mid-market", arpa: 312, margin: 0.81, churn: 0.016, cac: 2150 },
  ent: { label: "Enterprise", arpa: 1480, margin: 0.84, churn: 0.008, cac: 14800 },
};

export default function UnitEconomics({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [seg, setSeg] = useState<"smb" | "mid" | "ent">("mid");
  const s = SEGMENTS[seg];

  const ltv = (s.arpa * s.margin) / (s.churn || 1);
  const ratio = ltv / (s.cac || 1);
  const payback = s.cac / ((s.arpa * s.margin) || 1);
  const ratioColor = ratio >= 3 ? t.ok : ratio >= 1.5 ? t.warn : t.bad;
  const paybackColor = payback <= 12 ? t.ok : payback <= 18 ? t.warn : t.bad;

  const money = (n: number) => (n >= 10000 ? `$${(n / 1000).toFixed(1)}k` : `$${Math.round(n).toLocaleString()}`);

  // ratio bar: 0 → 6×, with a tick at 3×
  const barMax = 6;
  const barPct = Math.min((ratio / barMax) * 100, 100);

  return (
    <div
      style={{
        width: 348,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center" }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>Unit economics</div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 2, background: t.panel, padding: 2, borderRadius: 7 }}>
          {(Object.keys(SEGMENTS) as ("smb" | "mid" | "ent")[]).map((k) => (
            <button
              key={k}
              aria-label={`Show ${SEGMENTS[k].label} segment`}
              onClick={() => setSeg(k)}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 8px",
                fontSize: 10,
                fontFamily: MONO,
                cursor: "pointer",
                background: seg === k ? t.bg : "transparent",
                color: seg === k ? t.ink : t.muted,
                boxShadow: seg === k ? "0 1px 2px rgba(0,0,0,.08)" : "none",
              }}
            >
              {SEGMENTS[k].label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 14 }}>
        <span style={{ fontSize: 34, fontWeight: 600, letterSpacing: "-0.03em", color: ratioColor, fontVariantNumeric: "tabular-nums" }}>
          {ratio.toFixed(1)}×
        </span>
        <span style={{ fontSize: 11.5, color: t.muted }}>LTV : CAC</span>
        <span
          style={{
            marginLeft: "auto",
            fontSize: 10.5,
            fontWeight: 550,
            color: ratioColor,
            background: `${ratioColor}14`,
            padding: "1px 6px",
            borderRadius: 5,
          }}
        >
          {ratio >= 3 ? "healthy" : ratio >= 1.5 ? "watch" : "unsustainable"}
        </span>
      </div>

      <div style={{ position: "relative", marginTop: 12, height: 8, borderRadius: 999, background: t.panel }}>
        <div style={{ width: `${barPct}%`, height: "100%", borderRadius: 999, background: ratioColor, transition: "width .3s ease" }} />
        <div style={{ position: "absolute", left: `${(3 / barMax) * 100}%`, top: -3, bottom: -3, width: 1.5, background: t.ink2, opacity: 0.7 }} />
      </div>
      <div style={{ display: "flex", fontSize: 9.5, fontFamily: MONO, color: t.muted, marginTop: 5 }}>
        <span>0×</span>
        <span style={{ marginLeft: `${(3 / barMax) * 100 - 6}%` }}>3× target</span>
        <span style={{ marginLeft: "auto" }}>{barMax}×</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 14 }}>
        <Block t={t} label="LTV" value={money(ltv)} sub={`${(s.margin * 100).toFixed(0)}% margin`} />
        <Block t={t} label="CAC" value={money(s.cac)} sub="blended paid" />
        <Block t={t} label="Payback" value={`${payback.toFixed(1)} mo`} sub={payback <= 12 ? "< 12 mo goal" : "> 12 mo goal"} color={paybackColor} />
      </div>

      <div style={{ display: "flex", gap: 12, marginTop: 13, paddingTop: 11, borderTop: `1px solid ${t.line}`, fontSize: 10.5, color: t.muted }}>
        <span>
          ARPA <b style={{ color: t.ink2, fontWeight: 550, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>${s.arpa}/mo</b>
        </span>
        <span style={{ marginLeft: "auto" }}>
          churn <b style={{ color: t.ink2, fontWeight: 550, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{(s.churn * 100).toFixed(1)}%/mo</b>
        </span>
      </div>
    </div>
  );
}

function Block({ t, label, value, sub, color }: { t: (typeof THEME)["light"]; label: string; value: string; sub: string; color?: string }) {
  return (
    <div style={{ background: t.panel, borderRadius: 10, padding: "9px 10px" }}>
      <div style={{ fontSize: 9.5, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>{label}</div>
      <div style={{ fontSize: 16, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 4, color: color ?? t.ink, fontVariantNumeric: "tabular-nums" }}>{value}</div>
      <div style={{ fontSize: 9.5, color: t.muted, marginTop: 2 }}>{sub}</div>
    </div>
  );
}
