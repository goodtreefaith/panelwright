"use client";

// Token Usage — single file, no dependencies besides React 18+.
// Copy this file into your app as components/token-usage.tsx and render <TokenUsage />.

import { useMemo, useState } from "react";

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

type ModelId = "sonnet" | "haiku" | "gpt4o" | "embed";

const MODELS: { id: ModelId; label: string; color: string }[] = [
  { id: "sonnet", label: "Claude Sonnet", color: "#0a6c86" },
  { id: "haiku", label: "Claude Haiku", color: "#1b7f4c" },
  { id: "gpt4o", label: "GPT-4o", color: "#9a6200" },
  { id: "embed", label: "Embeddings", color: "#6f7c82" },
];

// Fourteen days of token counts, in millions.
const DAYS: { day: string; values: Record<ModelId, number> }[] = [
  { day: "Mon 16", values: { sonnet: 1.9, haiku: 0.8, gpt4o: 0.5, embed: 1.1 } },
  { day: "Tue 17", values: { sonnet: 2.3, haiku: 0.9, gpt4o: 0.6, embed: 1.2 } },
  { day: "Wed 18", values: { sonnet: 2.1, haiku: 1.0, gpt4o: 0.4, embed: 1.0 } },
  { day: "Thu 19", values: { sonnet: 2.8, haiku: 1.1, gpt4o: 0.7, embed: 1.3 } },
  { day: "Fri 20", values: { sonnet: 3.1, haiku: 1.2, gpt4o: 0.8, embed: 1.4 } },
  { day: "Sat 21", values: { sonnet: 1.4, haiku: 0.6, gpt4o: 0.3, embed: 0.7 } },
  { day: "Sun 22", values: { sonnet: 1.2, haiku: 0.5, gpt4o: 0.2, embed: 0.6 } },
  { day: "Mon 23", values: { sonnet: 3.4, haiku: 1.3, gpt4o: 0.9, embed: 1.5 } },
  { day: "Tue 24", values: { sonnet: 3.8, haiku: 1.4, gpt4o: 1.0, embed: 1.6 } },
  { day: "Wed 25", values: { sonnet: 3.5, haiku: 1.5, gpt4o: 0.8, embed: 1.5 } },
  { day: "Thu 26", values: { sonnet: 4.2, haiku: 1.6, gpt4o: 1.1, embed: 1.7 } },
  { day: "Fri 27", values: { sonnet: 4.6, haiku: 1.7, gpt4o: 1.2, embed: 1.8 } },
  { day: "Sat 28", values: { sonnet: 2.0, haiku: 0.8, gpt4o: 0.4, embed: 0.9 } },
  { day: "Sun 29", values: { sonnet: 2.4, haiku: 0.9, gpt4o: 0.5, embed: 1.0 } },
];

const BUDGET = 700;
const RATE_PER_TOKEN = 0.0000038; // blended $/token

export default function TokenUsage({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [off, setOff] = useState<ModelId[]>(["embed"]);
  const [hover, setHover] = useState<number | null>(null);

  const active = MODELS.filter((m) => !off.includes(m.id));

  const max = useMemo(
    () =>
      Math.max(
        ...DAYS.map((d) => active.reduce((a, m) => a + d.values[m.id], 0)),
      ),
    [active],
  );

  const total = useMemo(
    () => DAYS.reduce((a, d) => a + active.reduce((s, m) => s + d.values[m.id], 0), 0),
    [active],
  );

  const projected =
    Math.round((total / DAYS.length) * 30 * 1_000_000 * RATE_PER_TOKEN * 100) / 100;
  const pct = Math.min(100, (projected / BUDGET) * 100);
  const over = projected > BUDGET;

  const toggle = (id: ModelId) =>
    setOff((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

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
        fontSize: 13,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600 }}>
            Token usage
          </div>
          <div style={{ fontSize: 24, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 2, fontVariantNumeric: "tabular-nums" }}>
            {total.toFixed(1)}M
          </div>
        </div>
        <div style={{ marginLeft: "auto", textAlign: "right" }}>
          <div style={{ fontSize: 11, color: t.muted }}>last 14 days</div>
          <div style={{ fontSize: 12, color: t.ok, fontWeight: 550, marginTop: 2, display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 4 }}>
            <svg width="8" height="8" viewBox="0 0 10 10" aria-hidden="true"><path d="M5 1.5 9 8.5H1z" fill="currentColor" /></svg>
            12.4%
          </div>
        </div>
      </div>

      <div
        style={{
          marginTop: 14,
          height: 124,
          display: "flex",
          alignItems: "flex-end",
          gap: 3,
          position: "relative",
        }}
        onMouseLeave={() => setHover(null)}
      >
        {[0.25, 0.5, 0.75, 1].map((g) => (
          <div
            key={g}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: `${g * 100}%`,
              borderTop: `1px dashed ${t.line}`,
            }}
          />
        ))}

        {DAYS.map((d, i) => {
          const sum = active.reduce((a, m) => a + d.values[m.id], 0);
          const isHover = hover === i;
          return (
            <div
              key={d.day}
              onMouseEnter={() => setHover(i)}
              style={{
                flex: 1,
                height: "100%",
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                position: "relative",
                opacity: hover === null || isHover ? 1 : 0.45,
                transition: "opacity 0.12s ease",
              }}
            >
              {active.map((m) => (
                <div
                  key={m.id}
                  style={{
                    height: `${(d.values[m.id] / (max || 1)) * 100}%`,
                    background: m.color,
                    borderRadius: 2,
                    marginTop: 1,
                  }}
                />
              ))}
              {isHover && (
                <div
                  style={{
                    position: "absolute",
                    bottom: `${(sum / (max || 1)) * 100}%`,
                    left: "50%",
                    transform: "translate(-50%, -6px)",
                    background: t.ink,
                    color: t.bg,
                    padding: "4px 7px",
                    borderRadius: 5,
                    fontSize: 10.5,
                    whiteSpace: "nowrap",
                    fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
                    zIndex: 2,
                  }}
                >
                  {sum.toFixed(1)}M · {d.day}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 9.5, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
        <span>{DAYS[0].day}</span>
        <span>{DAYS[DAYS.length - 1].day}</span>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 12 }}>
        {MODELS.map((m) => {
          const isOff = off.includes(m.id);
          return (
            <button
              key={m.id}
              onClick={() => toggle(m.id)}
              aria-pressed={!isOff}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                padding: "3px 8px",
                borderRadius: 6,
                border: `1px solid ${t.line}`,
                background: isOff ? "transparent" : t.panel,
                color: isOff ? t.muted : t.ink2,
                fontSize: 10.5,
                cursor: "pointer",
                font: "inherit",
                textDecoration: isOff ? "line-through" : "none",
              }}
            >
              <span style={{ width: 6, height: 6, borderRadius: 2, background: isOff ? t.muted : m.color }} />
              {m.label}
            </button>
          );
        })}
      </div>

      <div style={{ marginTop: 14, paddingTop: 12, borderTop: `1px solid ${t.line}` }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5 }}>
          <span style={{ color: t.muted }}>Projected month</span>
          <span style={{ fontVariantNumeric: "tabular-nums", color: over ? t.bad : t.ink, fontWeight: 550 }}>
            ${projected.toFixed(2)} / ${BUDGET}
          </span>
        </div>
        <div style={{ height: 5, borderRadius: 999, background: t.panel, marginTop: 7, overflow: "hidden" }}>
          <div
            style={{
              width: `${pct}%`,
              height: "100%",
              borderRadius: 999,
              background: over ? t.bad : pct > 80 ? t.warn : t.ok,
              transition: "width 0.35s ease",
            }}
          />
        </div>
      </div>
    </div>
  );
}
