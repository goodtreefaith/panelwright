"use client";

// Toast Playground — single file, no dependencies besides React 18+.
// Copy this file into your app as components/toast-playground.tsx and render <ToastPlayground />.

import { useEffect, useState } from "react";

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

type Kind = "success" | "error" | "info" | "loading";
type Zone = "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right";

const ZONES: Zone[] = ["top-left", "top-center", "top-right", "bottom-left", "bottom-center", "bottom-right"];
const COPY: Record<Kind, string> = {
  success: "Changes saved",
  error: "Couldn't save changes",
  info: "New comment on the spec",
  loading: "Saving changes",
};

export default function ToastPlayground({
  theme = "dark",
  accent = { h: 258, s: 0.61, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [kind, setKind] = useState<Kind>("success");
  const [zone, setZone] = useState<Zone>("bottom-right");
  const [seconds, setSeconds] = useState(4);
  const [fired, setFired] = useState(false);
  const [copied, setCopied] = useState(false);
  const onInk = t.dark ? "#141414" : "#ffffff";
  const snippet = `toast.${kind}('${COPY[kind]}', { position: '${zone}', duration: ${seconds * 1000} })`;

  useEffect(() => {
    if (!fired) return;
    const id = window.setTimeout(() => setFired(false), seconds * 1000);
    return () => window.clearTimeout(id);
  }, [fired, seconds]);

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 1200);
    return () => window.clearTimeout(id);
  }, [copied]);

  const dot = (k: Kind) => (k === "success" ? t.ok : k === "error" ? t.bad : k === "info" ? t.accent : t.ink2);

  const slide = (clientX: number, left: number, width: number) => {
    const x = Math.min(1, Math.max(0, (clientX - left) / (width || 1)));
    setSeconds(1 + Math.round(x * 7));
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
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden><path d="M12 3l1.4 5.2L18 9.5l-4.6 1.6L12 16l-1.4-4.9L6 9.5l4.6-1.3z" /></svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Toast playground</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>{fired ? "1" : "0"} ON SCREEN</span>
      </div>

      <div style={{ position: "relative", marginTop: 10, height: 132, borderRadius: 12, background: t.sunken, border: `1px solid ${t.line}` }}>
        <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontSize: 11, color: t.muted, pointerEvents: "none" }}>
          Pick a zone, then fire a toast
        </div>
        <div style={{ position: "absolute", inset: 8, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gridTemplateRows: "1fr 1fr", gap: 4 }}>
          {ZONES.map((z) => (
            <button
              key={z}
              type="button"
              aria-label={z}
              aria-pressed={zone === z}
              onClick={() => setZone(z)}
              style={{
                border: zone === z ? `1.5px solid ${t.accent}` : "1px solid transparent",
                borderRadius: 10,
                background: zone === z ? `hsl(${accent.h} ${accent.s * 100}% ${t.dark ? 30 : 90}% / 0.35)` : "transparent",
                cursor: "pointer",
                position: "relative",
                padding: 0,
              }}
            >
              {fired && zone === z && (
                <span style={{ position: "absolute", left: 6, right: 6, bottom: 6, display: "flex", alignItems: "center", gap: 5, borderRadius: 8, background: t.bg, border: `1px solid ${t.line}`, padding: "5px 6px", color: t.ink, fontSize: 10, fontFamily: SANS }}>
                  <span style={{ width: 6, height: 6, borderRadius: 99, background: dot(kind) }} />
                  {COPY[kind]}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", gap: 4, marginTop: 10, padding: 4, borderRadius: 12, background: t.sunken, border: `1px solid ${t.line}` }}>
        {(["success", "error", "info", "loading"] as const).map((k) => {
          const on = kind === k;
          return (
            <button
              key={k}
              type="button"
              aria-pressed={on}
              onClick={() => setKind(k)}
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 5,
                borderRadius: 8,
                border: on ? `1px solid ${t.lineStrong}` : "1px solid transparent",
                background: on ? t.raised : "transparent",
                color: on ? t.ink : t.muted,
                font: "inherit",
                fontSize: 11,
                fontWeight: 600,
                padding: "6px 4px",
                cursor: "pointer",
                textTransform: "capitalize",
              }}
            >
              <span style={{ width: 7, height: 7, borderRadius: 99, background: on ? dot(k) : t.muted }} />
              {k === "success" ? "Success" : k === "error" ? "Error" : k === "info" ? "Info" : "Loading"}
            </button>
          );
        })}
      </div>

      <div style={{ display: "flex", alignItems: "flex-end", gap: 8, marginTop: 10 }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
            <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>DURATION</span>
            <span style={{ fontFamily: MONO, fontSize: 11, color: t.ink }}>{seconds} s</span>
          </div>
          <div
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              const r = e.currentTarget.getBoundingClientRect();
              slide(e.clientX, r.left, r.width);
            }}
            onPointerMove={(e) => {
              if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
              const r = e.currentTarget.getBoundingClientRect();
              slide(e.clientX, r.left, r.width);
            }}
            style={{ position: "relative", height: 18, cursor: "pointer" }}
          >
            <div style={{ position: "absolute", left: 0, right: 0, top: 7, height: 4, borderRadius: 99, background: t.sunken }}>
              <div aria-hidden style={{ position: "absolute", inset: 0, backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 4px)` }} />
              <div style={{ width: `${((seconds - 1) / 7) * 100}%`, height: "100%", borderRadius: 99, background: t.accent }} />
            </div>
            <div style={{ position: "absolute", top: 2, left: `calc(${((seconds - 1) / 7) * 100}% - 7px)`, width: 14, height: 14, borderRadius: 99, background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,.4)" }} />
          </div>
        </div>
        <button
          type="button"
          onClick={() => setFired(true)}
          style={{ border: 0, borderRadius: 10, background: t.accent, color: onInk, font: "inherit", fontSize: 12.5, fontWeight: 700, padding: "8px 12px", cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={onInk} strokeWidth="2" strokeLinejoin="round" aria-hidden><path d="M22 2 11 13" /><path d="m22 2-7 20-4-9-9-4z" /></svg>
          Fire toast
        </button>
      </div>

      <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 8, borderRadius: 10, background: t.sunken, border: `1px solid ${t.line}`, padding: "7px 8px" }}>
        <span style={{ flex: 1, minWidth: 0, fontFamily: MONO, fontSize: 10, color: t.ink2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{snippet}</span>
        <button
          type="button"
          onClick={() => {
            const clip = navigator.clipboard;
            if (clip) void clip.writeText(snippet);
            setCopied(true);
          }}
          style={{ flex: "none", display: "flex", alignItems: "center", gap: 4, borderRadius: 7, border: `1px solid ${t.line}`, background: t.raised, color: t.ink, font: "inherit", fontSize: 10.5, padding: "4px 7px", cursor: "pointer" }}
        >
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M4 16V4h12" /></svg>
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}
