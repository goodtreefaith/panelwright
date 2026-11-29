"use client";

// Inline Alerts — single file, no dependencies besides React 18+.
// Copy this file into your app as components/inline-alerts.tsx and render <InlineAlerts />.

import { useState, type ReactNode } from "react";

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

type Tone = "info" | "ok" | "warn" | "bad";
type Style = "soft" | "outline" | "solid";

const SEED = [
  { id: "dash", tone: "info" as const, title: "New dashboard layout", body: "Widgets now snap to a 12-column grid.", action: "Learn more", detail: "Columns are 72px with a 16px gutter. Existing boards keep their order." },
  { id: "export", tone: "ok" as const, title: "Export complete", body: "3 reports were sent to your inbox.", action: "Open inbox", detail: "Revenue, pipeline, and cohort CSVs · 2.4 MB total." },
  { id: "card", tone: "warn" as const, title: "Card expires soon", body: "Your Visa ending 4242 expires Dec 1.", action: "Update card", detail: "Billing keeps running until the card fails a charge." },
  { id: "sync", tone: "bad" as const, title: "Sync failed", body: "We couldn't reach your Postgres source.", action: "Retry sync", detail: "db-primary.internal:5432 timed out after 8s." },
];

function Ico({ c, size = 14, children }: { c: string; size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flex: "none" }}>
      {children}
    </svg>
  );
}

function mark(tone: Tone, c: string) {
  if (tone === "ok") return <Ico c={c} size={13}><path d="M20 6 9 17l-5-5" /></Ico>;
  if (tone === "warn") return <Ico c={c} size={13}><path d="M12 4 2.8 20h18.4L12 4z" /><path d="M12 10v4M12 17h.01" /></Ico>;
  if (tone === "bad") return <Ico c={c} size={13}><circle cx="12" cy="12" r="8" /><path d="M12 8v5M12 16h.01" /></Ico>;
  return <Ico c={c} size={13}><circle cx="12" cy="12" r="8" /><path d="M12 11v5M12 8h.01" /></Ico>;
}

function paint(c: string, a: number) {
  if (c.startsWith("#")) {
    const n = Math.round(a * 255).toString(16).padStart(2, "0");
    return `${c}${n}`;
  }
  return c.replace(/\)$/, ` / ${a})`);
}

export default function InlineAlerts({
  theme = "dark",
  accent = { h: 15, s: 0.8, v: 0.94 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [style, setStyle] = useState<Style>("soft");
  const [ids, setIds] = useState(SEED.map((a) => a.id));
  const [open, setOpen] = useState<string | null>(null);
  const [acted, setActed] = useState<string | null>(null);
  const info = `hsl(${(accent.h + 206) % 360} ${Math.max(accent.s, 0.55) * 100}% ${t.dark ? 68 : 40}%)`;

  const color = (tone: Tone) => (tone === "ok" ? t.ok : tone === "warn" ? t.warn : tone === "bad" ? t.bad : info);
  const items = SEED.filter((a) => ids.includes(a.id));

  const box = (c: string): { background: string; border: string } => {
    if (style === "outline") return { background: "transparent", border: `1px solid ${c}` };
    if (style === "solid") return { background: paint(c, t.dark ? 0.28 : 0.16), border: `1px solid ${paint(c, 0.45)}` };
    return { background: paint(c, t.dark ? 0.14 : 0.1), border: `1px solid ${paint(c, 0.28)}` };
  };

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
        boxShadow: t.dark
          ? "inset 0 1px 0 rgba(255,255,255,0.05), 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "inset 0 1px 0 rgba(255,255,255,0.9), 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>STYLE</span>
          <div style={{ marginLeft: "auto", display: "flex", gap: 1, padding: 2, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
            {(["soft", "outline", "solid"] as const).map((k) => (
              <button
                key={k}
                onClick={() => setStyle(k)}
                aria-pressed={style === k}
                style={{ border: 0, borderRadius: 5, padding: "3px 8px", font: "inherit", fontSize: 10, cursor: "pointer", background: style === k ? t.raised : "transparent", color: style === k ? t.ink : t.muted, boxShadow: style === k ? `0 1px 0 ${t.lineStrong}` : "none", textTransform: "capitalize" }}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        {items.length === 0 && (
          <div style={{ marginTop: 18, textAlign: "center" }}>
            <div style={{ fontSize: 13, color: t.ink2 }}>No alerts</div>
            <button onClick={() => { setIds(SEED.map((a) => a.id)); setOpen(null); setActed(null); }} style={{ marginTop: 8, border: 0, background: "transparent", color: t.accent, font: "inherit", fontSize: 12, fontWeight: 650, cursor: "pointer" }}>
              Restore
            </button>
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
          {items.map((a) => {
            const c = color(a.tone);
            const skin = box(c);
            return (
              <div key={a.id} style={{ borderRadius: 14, padding: "10px 10px 10px 12px", background: skin.background, border: skin.border }}>
                <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                  <span style={{ marginTop: 1 }}>{mark(a.tone, c)}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 700 }}>{a.title}</div>
                    <div style={{ marginTop: 2, fontSize: 12, color: t.ink2, lineHeight: 1.4 }}>{a.body}</div>
                  </div>
                  <button aria-label={`Dismiss ${a.title}`} onClick={() => setIds((xs) => xs.filter((id) => id !== a.id))} style={{ border: 0, background: "transparent", color: t.muted, cursor: "pointer", padding: 2 }}>
                    <Ico c="currentColor" size={12}><path d="M6 6l12 12M18 6 6 18" /></Ico>
                  </button>
                </div>
                <div style={{ display: "flex", gap: 12, marginTop: 8, paddingLeft: 22 }}>
                  <button onClick={() => setActed(a.id)} style={{ border: 0, background: "transparent", color: c, font: "inherit", fontSize: 12, fontWeight: 680, cursor: "pointer", padding: 0 }}>
                    {acted === a.id ? "Done" : a.action} →
                  </button>
                  <button onClick={() => setOpen(open === a.id ? null : a.id)} style={{ border: 0, background: "transparent", color: t.ink2, font: "inherit", fontSize: 12, cursor: "pointer", padding: 0, display: "inline-flex", alignItems: "center", gap: 3 }}>
                    Details
                    <Ico c="currentColor" size={11}><path d={open === a.id ? "m6 14 6-6 6 6" : "m6 10 6 6 6-6"} /></Ico>
                  </button>
                </div>
                {open === a.id && <div style={{ marginTop: 6, paddingLeft: 22, fontSize: 11.5, color: t.ink2, lineHeight: 1.4 }}>{a.detail}</div>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
