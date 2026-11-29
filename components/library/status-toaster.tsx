"use client";

// Status Toaster — single file, no dependencies besides React 18+.
// Copy this file into your app as components/status-toaster.tsx and render <StatusToaster />.

import { useEffect, useState, type ReactNode } from "react";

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
    info: dark ? "#7b9bff" : "#3a5bd0",
  };
}
type K = ReturnType<typeof kit>;

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

function Ico({ c, size = 13, children }: { c: string; size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flex: "none" }}>
      {children}
    </svg>
  );
}

type Kind = "success" | "warn" | "info" | "error";
type Toast = { id: number; kind: Kind; title: string; body: string; left: number };

const KINDS: Kind[] = ["success", "warn", "info", "error"];
const LABEL: Record<Kind, string> = { success: "Success", warn: "Warning", info: "Info", error: "Error" };
const COPY: Record<Kind, { title: string; body: string }[]> = {
  success: [
    { title: "Payment processed", body: "Transaction #14402 is complete." },
    { title: "Deploy finished", body: "atlas-web is live on production." },
  ],
  warn: [
    { title: "Connection unstable", body: "Changes will sync when it recovers." },
    { title: "Storage at 92%", body: "Free up space to keep uploading." },
  ],
  info: [
    { title: "Update available", body: "Version 2.1.0 is ready to install." },
    { title: "New teammate", body: "Priya Shah joined the workspace." },
  ],
  error: [
    { title: "Sync failed", body: "Could not reach the Postgres source." },
    { title: "Upload rejected", body: "brand-kit.zip is over the 50 MB limit." },
  ],
};
const TTL = 6000;

function colorOf(t: K, k: Kind) {
  return k === "success" ? t.ok : k === "warn" ? t.warn : k === "info" ? t.info : t.bad;
}

function glyph(k: Kind) {
  if (k === "success") return (<><circle cx="12" cy="12" r="9" /><path d="M8 12.5l3 3 5-6" /></>);
  if (k === "warn") return (<><path d="M12 3L2 20h20z" /><path d="M12 10v4M12 17.5v.01" /></>);
  if (k === "info") return (<><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 7.5v.01" /></>);
  return (<><circle cx="12" cy="12" r="9" /><path d="M12 7v6M12 16.5v.01" /></>);
}

export default function StatusToaster({
  theme = "dark",
  accent = { h: 18, s: 0.84, v: 0.86 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [toasts, setToasts] = useState<Toast[]>([
    { id: 1, kind: "info", ...COPY.info[0], left: 40000 },
    { id: 2, kind: "warn", ...COPY.warn[0], left: 40000 },
    { id: 3, kind: "success", ...COPY.success[0], left: 40000 },
  ]);
  const [seq, setSeq] = useState(4);
  const [style, setStyle] = useState<"tinted" | "neutral">("tinted");
  const [paused, setPaused] = useState<number | null>(null);

  useEffect(() => {
    const id = setInterval(() => {
      setToasts((xs) =>
        xs.map((x) => (x.id === paused ? x : { ...x, left: x.left - 100 })).filter((x) => x.left > 0),
      );
    }, 100);
    return () => clearInterval(id);
  }, [paused]);

  const fire = (k: Kind) => {
    const pool = COPY[k];
    const c = pool[seq % pool.length];
    setToasts((xs) => [{ id: seq, kind: k, title: c.title, body: c.body, left: TTL }, ...xs].slice(0, 5));
    setSeq((s) => s + 1);
  };

  const micro = { fontFamily: MONO, fontSize: 9.5, letterSpacing: "0.1em", textTransform: "uppercase" as const, color: t.muted };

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
        <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)` }} />
      )}
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Ico c={t.info}>
            <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
            <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
          </Ico>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Toasts</span>
          <div style={{ marginLeft: "auto", display: "flex", gap: 1, padding: 2, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
            {(["tinted", "neutral"] as const).map((k) => (
              <button
                key={k}
                onClick={() => setStyle(k)}
                aria-pressed={style === k}
                style={{ border: 0, borderRadius: 5, padding: "3px 7px", font: "inherit", fontSize: 9.5, cursor: "pointer", background: style === k ? t.raised : "transparent", color: style === k ? t.ink : t.muted, boxShadow: style === k ? `0 1px 0 ${t.lineStrong}` : "none", textTransform: "capitalize" }}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 12 }}>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontFamily: MONO, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{toasts.length}</span>
          <span style={{ fontSize: 11.5, color: t.ink2 }}>on screen</span>
        </div>

        <div style={{ ...micro, marginTop: 12 }}>Trigger</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginTop: 6 }}>
          {KINDS.map((k) => (
            <button
              key={k}
              onClick={() => fire(k)}
              style={{ display: "flex", alignItems: "center", gap: 7, padding: "7px 9px", borderRadius: 8, border: `1px solid ${t.line}`, background: t.raised, color: t.ink, font: "inherit", fontSize: 11, fontWeight: 600, cursor: "pointer" }}
            >
              <Ico c={colorOf(t, k)} size={12}>{glyph(k)}</Ico>
              {LABEL[k]}
              <span style={{ marginLeft: "auto", color: t.muted, fontWeight: 400 }}>+</span>
            </button>
          ))}
        </div>

        <div style={{ ...micro, marginTop: 12 }}>On screen</div>
        <div style={{ display: "grid", gap: 6, marginTop: 6, minHeight: 54 }}>
          {toasts.length === 0 && (
            <div style={{ padding: "16px 0", textAlign: "center", fontSize: 11, color: t.muted, border: `1px dashed ${t.lineStrong}`, borderRadius: 12 }}>No toasts. Fire one above.</div>
          )}
          {toasts.map((x) => {
            const c = colorOf(t, x.kind);
            const pct = Math.min(100, (x.left / TTL) * 100);
            return (
              <div
                key={x.id}
                onMouseEnter={() => setPaused(x.id)}
                onMouseLeave={() => setPaused(null)}
                style={{
                  position: "relative",
                  overflow: "hidden",
                  display: "flex",
                  gap: 9,
                  alignItems: "flex-start",
                  padding: "9px 10px",
                  borderRadius: 12,
                  border: `1px solid ${style === "tinted" ? `${c}33` : t.line}`,
                  background: style === "tinted" ? `${c}14` : t.dark ? "rgba(255,255,255,0.04)" : t.sunken,
                }}
              >
                <Ico c={c} size={13}>{glyph(x.kind)}</Ico>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: "-0.01em" }}>{x.title}</div>
                  <div style={{ fontSize: 10.5, color: t.ink2, marginTop: 2 }}>{x.body}</div>
                </div>
                <button
                  onClick={() => setToasts((xs) => xs.filter((y) => y.id !== x.id))}
                  aria-label="Dismiss"
                  style={{ border: 0, background: "transparent", color: t.muted, cursor: "pointer", padding: 3 }}
                >
                  <Ico c="currentColor" size={10}><path d="M18 6L6 18M6 6l12 12" /></Ico>
                </button>
                {x.left < 20000 && (
                  <div style={{ position: "absolute", left: 0, bottom: 0, height: 2, width: `${pct}%`, background: c, opacity: paused === x.id ? 0.35 : 0.8 }} />
                )}
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: 10, fontSize: 10, color: t.muted }}>Hover a toast to pause its countdown.</div>
      </div>
    </div>
  );
}
