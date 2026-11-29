"use client";

// Notification Prefs — single file, no dependencies besides React 18+.
// Copy this file into your app as components/notification-prefs.tsx and render <NotificationPrefs />.

import { useState } from "react";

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

type Chan = "email" | "push" | "app" | "sms";
type RowKey = "mentions" | "comments" | "assigned" | "digest" | "security";
type Preset = "all" | "important" | "minimal";

const CHANS: Chan[] = ["email", "push", "app", "sms"];
const CHAN_LABEL: Record<Chan, string> = { email: "Email", push: "Push", app: "In app", sms: "SMS" };
const ROWS: { key: RowKey; label: string; lock?: boolean }[] = [
  { key: "mentions", label: "Mentions" },
  { key: "comments", label: "Comments" },
  { key: "assigned", label: "Assigned to me" },
  { key: "digest", label: "Weekly digest" },
  { key: "security", label: "Security alerts", lock: true },
];

const PRESETS: Record<Preset, Record<RowKey, Chan[]>> = {
  all: {
    mentions: ["email", "push", "app", "sms"],
    comments: ["email", "push", "app"],
    assigned: ["email", "push", "app", "sms"],
    digest: ["email", "app"],
    security: ["email", "push", "app", "sms"],
  },
  important: {
    mentions: ["email", "push", "app"],
    comments: ["app"],
    assigned: ["email", "push", "app"],
    digest: ["app"],
    security: ["email", "push", "app", "sms"],
  },
  minimal: {
    mentions: ["app"],
    comments: [],
    assigned: ["app"],
    digest: [],
    security: ["email", "push", "app"],
  },
};

const WEEKLY: Record<Preset, number> = { all: 64, important: 27, minimal: 8 };
const BARS = [8, 6, 5, 4, 7, 10, 14, 18, 16, 12, 20, 28, 22, 17, 15, 19, 24, 18, 14, 11, 16, 13, 9, 7];

function hourLabel(h: number) {
  const suffix = h < 12 ? "am" : "pm";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return { hour, suffix };
}

export default function NotificationPrefs({
  theme = "dark",
  accent = { h: 193, s: 0.8, v: 0.94 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [preset, setPreset] = useState<Preset | null>("important");
  const [matrix, setMatrix] = useState<Record<RowKey, Chan[]>>(PRESETS.important);
  const [quiet, setQuiet] = useState(true);
  const [fromH, setFromH] = useState(22);
  const [toH, setToH] = useState(7);
  const wash = `hsl(${accent.h} ${accent.s * 100}% ${t.dark ? 66 : 46}% / 0.08)`;
  const onInk = t.dark ? "#141414" : "#ffffff";
  const weekly = preset ? WEEKLY[preset] : 27;

  const apply = (p: Preset) => {
    setPreset(p);
    setMatrix(PRESETS[p]);
  };

  const toggle = (row: RowKey, chan: Chan) => {
    if (row === "security") return;
    setMatrix((m) => {
      const has = m[row].includes(chan);
      const nextRow = has ? m[row].filter((c) => c !== chan) : [...m[row], chan];
      const next = { ...m, [row]: nextRow };
      const match = (Object.keys(PRESETS) as Preset[]).find((p) =>
        (Object.keys(PRESETS[p]) as RowKey[]).every((k) => {
          const a = [...PRESETS[p][k]].sort().join();
          const b = [...next[k]].sort().join();
          return a === b;
        }),
      );
      setPreset(match ?? null);
      return next;
    });
  };

  const from = hourLabel(fromH);
  const to = hourLabel(toH);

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
      {t.dark && <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(120% 70% at 50% -10%, ${wash}, transparent 58%)` }} />}
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
            <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Notifications</span>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 12 }}>
          <span style={{ fontSize: 28, fontWeight: 650, letterSpacing: "-0.03em", color: t.warn, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{weekly}</span>
          <span style={{ fontSize: 12.5, color: t.ink2 }}>notifications a week</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12 }}>
          <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>PRESET</span>
          <div style={{ marginLeft: "auto", display: "flex", gap: 2, padding: 2, borderRadius: 8, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
            {(["all", "important", "minimal"] as const).map((p) => {
              const on = preset === p;
              return (
                <button
                  key={p}
                  type="button"
                  aria-pressed={on}
                  onClick={() => apply(p)}
                  style={{
                    border: 0,
                    borderRadius: 6,
                    padding: "4px 8px",
                    font: "inherit",
                    fontSize: 10.5,
                    cursor: "pointer",
                    textTransform: "capitalize",
                    background: on ? t.raised : "transparent",
                    color: on ? t.ink : t.muted,
                    boxShadow: on ? `0 1px 0 ${t.lineStrong}` : "none",
                  }}
                >
                  {p === "all" ? "All" : p === "important" ? "Important" : "Minimal"}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ marginTop: 10, border: `1px solid ${t.line}`, borderRadius: 14, background: t.dark ? "rgba(255,255,255,0.02)" : t.sunken, padding: "8px 8px 6px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1.35fr repeat(4, 1fr)", alignItems: "center", padding: "2px 4px 8px" }}>
            <span style={{ fontSize: 10, color: t.muted }}>Event</span>
            {CHANS.map((c) => (
              <span key={c} style={{ textAlign: "center", fontSize: 9, color: t.muted }}>{CHAN_LABEL[c]}</span>
            ))}
          </div>
          {ROWS.map((row) => (
            <div key={row.key} style={{ display: "grid", gridTemplateColumns: "1.35fr repeat(4, 1fr)", alignItems: "center", padding: "5px 4px" }}>
              <span style={{ fontSize: 12, fontWeight: 560, display: "flex", alignItems: "center", gap: 5 }}>
                {row.label}
                {row.lock && (
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke={t.muted} strokeWidth="2" aria-hidden>
                    <rect x="5" y="11" width="14" height="9" rx="2" />
                    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                  </svg>
                )}
              </span>
              {CHANS.map((c) => {
                const on = matrix[row.key].includes(c);
                return (
                  <span key={c} style={{ display: "grid", placeItems: "center" }}>
                    <button
                      type="button"
                      aria-pressed={on}
                      aria-label={`${row.label} ${CHAN_LABEL[c]}`}
                      disabled={row.lock}
                      onClick={() => toggle(row.key, c)}
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: 4,
                        border: on ? "none" : `1px solid ${t.lineStrong}`,
                        background: on ? t.accent : "transparent",
                        display: "grid",
                        placeItems: "center",
                        cursor: row.lock ? "default" : "pointer",
                        padding: 0,
                        opacity: row.lock && on ? 0.85 : 1,
                      }}
                    >
                      {on && (
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke={onInk} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                          <path d="M5 12.5 10 17.5 19 7" />
                        </svg>
                      )}
                    </button>
                  </span>
                );
              })}
            </div>
          ))}
        </div>

        <div style={{ marginTop: 10, border: `1px solid ${t.line}`, borderRadius: 14, padding: 12, background: `linear-gradient(180deg, transparent, hsl(${accent.h} ${accent.s * 100}% 50% / 0.1))` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M20 14.5A8 8 0 1 1 9.5 4 6.2 6.2 0 0 0 20 14.5z" />
            </svg>
            <span style={{ fontSize: 12.5, fontWeight: 600 }}>Quiet hours</span>
            <button
              type="button"
              aria-pressed={quiet}
              aria-label="Quiet hours"
              onClick={() => setQuiet((v) => !v)}
              style={{
                marginLeft: "auto",
                width: 34,
                height: 20,
                borderRadius: 99,
                border: 0,
                padding: 2,
                background: quiet ? t.accent : t.raised,
                cursor: "pointer",
                boxShadow: quiet ? `0 0 12px hsl(${accent.h} ${accent.s * 100}% 62% / 0.35)` : `inset 0 0 0 1px ${t.line}`,
              }}
            >
              <span style={{ display: "block", width: 16, height: 16, borderRadius: 99, background: "#fff", transform: quiet ? "translateX(14px)" : "translateX(0)", transition: "transform .16s ease" }} />
            </button>
          </div>

          <div style={{ marginTop: 12, display: "flex", alignItems: "flex-end", gap: 2, height: 36, opacity: quiet ? 1 : 0.35 }}>
            {BARS.map((h, i) => (
              <span key={i} style={{ flex: 1, height: `${h}px`, borderRadius: 1, background: t.accent, opacity: i >= 22 || i < 7 ? 1 : 0.45 }} />
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4, fontFamily: MONO, fontSize: 8, color: t.muted }}>
            <span>12 am</span><span>6 am</span><span>12 pm</span><span>6 pm</span><span>12 am</span>
          </div>

          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            {[
              { k: "From", hour: from, set: setFromH, v: fromH },
              { k: "To", hour: to, set: setToH, v: toH },
            ].map((side) => (
              <div key={side.k} style={{ flex: 1, display: "flex", alignItems: "center", gap: 6, background: t.sunken, border: `1px solid ${t.line}`, borderRadius: 10, padding: "6px 8px" }}>
                <span style={{ fontSize: 10, color: t.muted }}>{side.k}</span>
                <span style={{ fontWeight: 700, fontSize: 13, fontVariantNumeric: "tabular-nums" }}>{side.hour.hour}</span>
                <span style={{ fontSize: 11, color: t.ink2 }}>{side.hour.suffix}</span>
                <span style={{ marginLeft: "auto", display: "flex", gap: 2 }}>
                  <button type="button" aria-label={`${side.k} earlier`} onClick={() => side.set((n) => (n + 23) % 24)} style={stepBtn(t.line, t.ink2)}>-</button>
                  <button type="button" aria-label={`${side.k} later`} onClick={() => side.set((n) => (n + 1) % 24)} style={stepBtn(t.line, t.ink2)}>+</button>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ marginTop: 10, textAlign: "center", fontSize: 10, color: t.muted }}>Changes save automatically</div>
      </div>
    </div>
  );
}

function stepBtn(line: string, color: string) {
  return {
    width: 16,
    height: 16,
    borderRadius: 4,
    border: `1px solid ${line}`,
    background: "transparent",
    color,
    fontSize: 12,
    lineHeight: 1,
    cursor: "pointer",
    padding: 0,
  } as const;
}
