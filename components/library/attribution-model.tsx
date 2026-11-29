"use client";

// Attribution Model — single file, no dependencies besides React 18+.
// Copy this file into your app as components/attribution-model.tsx and render <AttributionModel />.

import { useState } from "react";

const THEME = {
  light: {
    bg: "#ffffff", panel: "#f7f6f3", ink: "#141312", ink2: "#4a4741",
    muted: "#8a857c", line: "#e4e0d8", accent: "#4b5bd6", ok: "#1f8a5b",
    warn: "#b8791a", bad: "#c0453a",
  },
  dark: {
    bg: "#171716", panel: "#201f1e", ink: "#f4f2ed", ink2: "#c4c0b8",
    muted: "#8a857c", line: "#2e2c29", accent: "#8b95ff", ok: "#4ecf9a",
    warn: "#e0ac54", bad: "#f07d70",
  },
};

const MONO = "ui-monospace, monospace";

type Model = "first" | "linear" | "last";

// Share of 742 conversions credited to each channel under each model
const CHANNELS: { name: string; color: string; first: number; linear: number; last: number }[] = [
  { name: "Paid search", color: "#4b5bd6", first: 31, linear: 26, last: 19 },
  { name: "Organic", color: "#1f8a5b", first: 27, linear: 24, last: 18 },
  { name: "Social", color: "#b8791a", first: 22, linear: 14, last: 6 },
  { name: "Email", color: "#c0453a", first: 4, linear: 17, last: 28 },
  { name: "Direct", color: "#8a857c", first: 16, linear: 19, last: 29 },
];

const MODELS: { key: Model; label: string; hint: string }[] = [
  { key: "first", label: "First touch", hint: "100% credit to the first interaction" },
  { key: "linear", label: "Linear", hint: "Credit split equally across every touch" },
  { key: "last", label: "Last touch", hint: "100% credit to the final interaction" },
];

export default function AttributionModel({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [model, setModel] = useState<Model>("linear");
  const [hover, setHover] = useState<string | null>(null);

  const conversions = 742;
  const m = MODELS.find((x) => x.key === model) ?? MODELS[1];
  const max = Math.max(...CHANNELS.flatMap((c) => [c.first, c.linear, c.last]), 1);
  const top = CHANNELS.reduce((a, b) => (b[model] > a[model] ? b : a), CHANNELS[0]);

  return (
    <div
      style={{
        width: 356,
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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Attribution model</div>
        <div style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
          {conversions} conversions · 30d
        </div>
      </div>

      <div style={{ display: "flex", gap: 2, background: t.panel, padding: 2, borderRadius: 7, marginTop: 12 }}>
        {MODELS.map((x) => (
          <button
            key={x.key}
            aria-label={`Use ${x.label} model`}
            aria-pressed={model === x.key}
            onClick={() => setModel(x.key)}
            style={{
              flex: 1,
              border: 0,
              borderRadius: 5,
              padding: "4px 0",
              fontSize: 10.5,
              cursor: "pointer",
              background: model === x.key ? t.bg : "transparent",
              color: model === x.key ? t.ink : t.muted,
              fontWeight: model === x.key ? 600 : 450,
              boxShadow: model === x.key ? "0 1px 2px rgba(0,0,0,.08)" : "none",
            }}
          >
            {x.label}
          </button>
        ))}
      </div>
      <div style={{ fontSize: 10.5, color: t.muted, marginTop: 7 }}>{m.hint}</div>

      <div style={{ display: "grid", gap: 11, marginTop: 14 }}>
        {CHANNELS.map((c) => {
          const active = hover === c.name;
          const rows: { key: Model; v: number }[] = [
            { key: "first", v: c.first },
            { key: "linear", v: c.linear },
            { key: "last", v: c.last },
          ];
          return (
            <div key={c.name} onMouseEnter={() => setHover(c.name)} onMouseLeave={() => setHover(null)}>
              <div style={{ display: "flex", alignItems: "baseline", fontSize: 11.5, marginBottom: 5 }}>
                <span style={{ width: 7, height: 7, borderRadius: 2, background: c.color, alignSelf: "center", marginRight: 6 }} />
                <span style={{ color: active ? t.ink : t.ink2, fontWeight: active ? 600 : 450 }}>{c.name}</span>
                <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 11, fontWeight: 600, color: t.ink, fontVariantNumeric: "tabular-nums" }}>
                  {c[model]}%
                </span>
                <span style={{ width: 54, textAlign: "right", fontFamily: MONO, fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
                  ≈ {Math.round((c[model] / 100) * conversions)}
                </span>
              </div>
              <div style={{ display: "grid", gap: 2 }}>
                {rows.map((r) => (
                  <div key={r.key} style={{ height: r.key === model ? 6 : 3, borderRadius: 999, background: t.panel, overflow: "hidden", transition: "height .15s ease" }}>
                    <div
                      style={{
                        width: `${(r.v / max) * 100}%`,
                        height: "100%",
                        borderRadius: 999,
                        background: c.color,
                        opacity: r.key === model ? 1 : 0.28,
                        transition: "width .3s ease, opacity .15s ease",
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 14, paddingTop: 11, borderTop: `1px solid ${t.line}`, fontSize: 10.5, color: t.muted }}>
        <span>
          Top channel: <b style={{ color: t.ink2, fontWeight: 550 }}>{top.name}</b>
        </span>
        <span style={{ marginLeft: "auto", fontFamily: MONO }}>bars: first · linear · last</span>
      </div>
    </div>
  );
}
