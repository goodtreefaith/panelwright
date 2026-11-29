"use client";

// Attribution Model — single file, no dependencies besides React 18+.
// Copy this file into your app as components/attribution-model.tsx and render <AttributionModel />.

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

type Model = "first" | "linear" | "last";

// Share of 742 conversions credited to each channel under each model
const CHANNELS: { name: string; color: string; first: number; linear: number; last: number }[] = [
  { name: "Paid search", color: "#0a6c86", first: 31, linear: 26, last: 19 },
  { name: "Organic", color: "#1b7f4c", first: 27, linear: 24, last: 18 },
  { name: "Social", color: "#9a6200", first: 22, linear: 14, last: 6 },
  { name: "Email", color: "#b8322a", first: 4, linear: 17, last: 28 },
  { name: "Direct", color: "#6f7c82", first: 16, linear: 19, last: 29 },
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
