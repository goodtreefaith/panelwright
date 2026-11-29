"use client";

// Sales Pipeline — single file, no dependencies besides React 18+.
// Copy this file into your app as components/sales-pipeline.tsx and render <SalesPipeline />.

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

type Deal = { id: string; company: string; amount: number; owner: string; age: number };
type Stage = { key: string; label: string; prob: number; deals: Deal[] };

const STAGES: Stage[] = [
  {
    key: "qualified",
    label: "Qualified",
    prob: 0.2,
    deals: [
      { id: "d1", company: "Arbor Labs", amount: 18400, owner: "MK", age: 3 },
      { id: "d2", company: "Tidewater", amount: 9200, owner: "JR", age: 6 },
      { id: "d3", company: "Quill", amount: 6800, owner: "MK", age: 9 },
    ],
  },
  {
    key: "demo",
    label: "Demo",
    prob: 0.4,
    deals: [
      { id: "d4", company: "Kestrel", amount: 32000, owner: "AS", age: 11 },
      { id: "d5", company: "Mosaic", amount: 21500, owner: "JR", age: 8 },
    ],
  },
  {
    key: "proposal",
    label: "Proposal",
    prob: 0.65,
    deals: [
      { id: "d6", company: "Foundry 9", amount: 48000, owner: "AS", age: 14 },
      { id: "d7", company: "Redwood", amount: 12600, owner: "MK", age: 5 },
    ],
  },
  {
    key: "negotiation",
    label: "Negotiate",
    prob: 0.85,
    deals: [{ id: "d8", company: "Vertex Labs", amount: 54000, owner: "AS", age: 19 }],
  },
];

export default function SalesPipeline({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [sel, setSel] = useState<string | null>("d6");

  const k = (n: number) => (n >= 1000 ? `$${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k` : `$${n}`);
  const totals = STAGES.map((s) => s.deals.reduce((a, d) => a + d.amount, 0));
  const totalAll = totals.reduce((a, b) => a + b, 0);
  const weighted = STAGES.reduce((a, s, i) => a + totals[i] * s.prob, 0);
  const maxTotal = Math.max(...totals, 1);
  const dealCount = STAGES.reduce((a, s) => a + s.deals.length, 0);
  const selected = STAGES.flatMap((s) => s.deals.map((d) => ({ ...d, stage: s.label }))).find((d) => d.id === sel);

  return (
    <div
      style={{
        width: 380,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Open pipeline</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 7, marginTop: 4 }}>
            <span style={{ fontSize: 27, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{k(totalAll)}</span>
            <span style={{ fontSize: 11.5, color: t.muted }}>{dealCount} deals</span>
          </div>
        </div>
        <div style={{ marginLeft: "auto", textAlign: "right" }}>
          <div style={{ fontSize: 9.5, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Weighted</div>
          <div style={{ fontSize: 15, fontWeight: 600, marginTop: 3, color: t.accent, fontVariantNumeric: "tabular-nums" }}>{k(Math.round(weighted))}</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6, marginTop: 14, alignItems: "start" }}>
        {STAGES.map((s, i) => (
          <div key={s.key} style={{ minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 3, marginBottom: 4 }}>
              <span style={{ fontSize: 9.5, fontFamily: MONO, letterSpacing: "0.06em", textTransform: "uppercase", color: t.muted, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {s.label}
              </span>
              <span style={{ fontSize: 9, fontFamily: MONO, color: t.muted, opacity: 0.7 }}>{s.deals.length}</span>
            </div>
            <div style={{ height: 3, borderRadius: 999, background: t.panel, marginBottom: 6, overflow: "hidden" }}>
              <div style={{ width: `${(totals[i] / maxTotal) * 100}%`, height: "100%", background: t.accent, opacity: 0.4 + s.prob * 0.6 }} />
            </div>
            <div style={{ display: "grid", gap: 5, background: t.panel, borderRadius: 9, padding: 5, minHeight: 142 }}>
              {s.deals.map((d) => {
                const isSel = sel === d.id;
                return (
                  <button
                    key={d.id}
                    aria-label={`${d.company}, ${k(d.amount)}, ${s.label}`}
                    aria-pressed={isSel}
                    onClick={() => setSel(isSel ? null : d.id)}
                    style={{
                      all: "unset",
                      boxSizing: "border-box",
                      cursor: "pointer",
                      background: t.bg,
                      border: `1px solid ${isSel ? t.accent : t.line}`,
                      borderRadius: 7,
                      padding: "6px 6px 5px",
                      boxShadow: isSel ? `0 0 0 2px ${t.accent}22` : "none",
                      transition: "border-color .12s ease",
                      display: "block",
                      minWidth: 0,
                    }}
                  >
                    <div style={{ fontSize: 10.5, fontWeight: 550, color: t.ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{d.company}</div>
                    <div style={{ fontFamily: MONO, fontSize: 11, fontWeight: 600, color: t.ink, marginTop: 3, fontVariantNumeric: "tabular-nums" }}>{k(d.amount)}</div>
                    <div style={{ display: "flex", alignItems: "center", marginTop: 4, fontFamily: MONO, fontSize: 8.5, color: t.muted }}>
                      <span
                        style={{
                          width: 14,
                          height: 14,
                          borderRadius: 999,
                          background: t.line,
                          display: "grid",
                          placeItems: "center",
                          color: t.ink2,
                          fontSize: 7.5,
                          fontWeight: 600,
                        }}
                      >
                        {d.owner}
                      </span>
                      <span style={{ marginLeft: "auto", color: d.age > 14 ? t.warn : t.muted }}>{d.age}d</span>
                    </div>
                  </button>
                );
              })}
            </div>
            <div style={{ marginTop: 6, fontFamily: MONO, fontSize: 10.5, fontWeight: 600, color: t.ink, fontVariantNumeric: "tabular-nums" }}>{k(totals[i])}</div>
            <div style={{ fontFamily: MONO, fontSize: 9, color: t.muted }}>{Math.round(s.prob * 100)}% win</div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "center", marginTop: 13, paddingTop: 11, borderTop: `1px solid ${t.line}`, fontSize: 10.5, color: t.muted, minHeight: 16 }}>
        {selected ? (
          <>
            <b style={{ color: t.ink2, fontWeight: 550 }}>{selected.company}</b>
            <span style={{ marginLeft: 6 }}>· {selected.stage}</span>
            <span style={{ marginLeft: "auto", fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
              {k(selected.amount)} · {selected.age}d in stage
            </span>
          </>
        ) : (
          <span>Select a deal card for details</span>
        )}
      </div>
    </div>
  );
}
