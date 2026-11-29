"use client";

// Upload Queue — single file, no dependencies besides React 18+.
// Copy this file into your app as components/upload-queue.tsx and render <UploadQueue />.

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

type Status = "uploading" | "done" | "failed";
type FileRow = { id: string; name: string; ext: string; size: string; pct: number; status: Status; moving?: boolean };

const SEED: FileRow[] = [
  { id: "png", name: "hero-render@2x.png", ext: "PNG", size: "8.9 MB", pct: 93, status: "uploading" },
  { id: "pdf", name: "brand-guidelines.pdf", ext: "PDF", size: "4.2 MB", pct: 100, status: "done" },
  { id: "fig", name: "onboarding-flow.fig", ext: "FIG", size: "6.1 MB", pct: 40, status: "failed" },
];

export default function UploadQueue({
  theme = "dark",
  accent = { h: 188, s: 0.75, v: 0.89 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [files, setFiles] = useState<FileRow[]>(SEED);
  const [over, setOver] = useState(false);
  const uploading = files.filter((f) => f.status === "uploading").length;
  const failed = files.filter((f) => f.status === "failed").length;
  const avg = files.length ? Math.round(files.reduce((a, f) => a + f.pct, 0) / files.length) : 0;

  useEffect(() => {
    const id = window.setInterval(() => {
      setFiles((xs) =>
        xs.map((f) => {
          if (f.status !== "uploading" || !f.moving) return f;
          const next = Math.min(100, f.pct + 2);
          return { ...f, pct: next, status: next >= 100 ? "done" : "uploading", moving: next < 100 };
        }),
      );
    }, 280);
    return () => window.clearInterval(id);
  }, []);

  const add = () => {
    setFiles((xs) => [
      ...xs,
      { id: `n-${xs.length}`, name: "moodboard.png", ext: "PNG", size: "2.4 MB", pct: 6, status: "uploading", moving: true },
    ]);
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
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M12 16V5M8 9l4-4 4 4" /><path d="M5 19h14" /></svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Upload assets</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>{uploading} UPLOADING</span>
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 10 }}>
        <span style={{ fontSize: 28, fontWeight: 680, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{avg}%</span>
        <span style={{ fontSize: 12, color: t.ink2 }}>of 35.5 MB</span>
        {failed > 0 && <span style={{ fontSize: 12, color: t.bad, fontWeight: 650 }}>· {failed} failed</span>}
      </div>
      <Track pct={avg} color={t.accent} track={t.sunken} tick={t.lineStrong} />

      <button
        type="button"
        onClick={add}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); add(); }}
        style={{
          marginTop: 12,
          width: "100%",
          borderRadius: 12,
          border: `1px dashed ${over ? t.accent : t.lineStrong}`,
          background: t.sunken,
          color: t.ink2,
          font: "inherit",
          padding: "16px 10px",
          cursor: "pointer",
          textAlign: "center",
        }}
      >
        <span style={{ width: 28, height: 28, borderRadius: 99, border: `1px solid ${t.line}`, display: "grid", placeItems: "center", margin: "0 auto 6px" }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden><path d="M12 16V6M8 10l4-4 4 4" /></svg>
        </span>
        <span style={{ display: "block", fontSize: 12.5, color: t.ink }}>Drop files here or <span style={{ color: t.accent }}>browse</span></span>
        <span style={{ display: "block", marginTop: 3, fontSize: 10.5, color: t.muted }}>PNG, PDF, FIG or MP4 up to 50 MB</span>
      </button>

      <div style={{ display: "grid", gap: 8, marginTop: 12 }}>
        {files.map((f) => (
          <div key={f.id} style={{ display: "grid", gridTemplateColumns: "34px 1fr auto", gap: 8, alignItems: "center" }}>
            <span style={{ fontFamily: MONO, fontSize: 8, letterSpacing: "0.06em", color: t.accent, border: `1px solid ${t.line}`, borderRadius: 6, padding: "6px 0", textAlign: "center" }}>{f.ext}</span>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: "flex", gap: 8, fontSize: 11.5 }}>
                <span style={{ fontWeight: 620, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{f.name}</span>
                <span style={{ marginLeft: "auto", flex: "none", color: f.status === "failed" ? t.bad : t.muted, fontVariantNumeric: "tabular-nums", fontSize: 10.5 }}>
                  {f.status === "failed" ? "Connection lost" : f.status === "uploading" ? `${f.pct}% · ${f.size}` : f.size}
                </span>
              </div>
              <Track pct={f.status === "failed" ? f.pct : f.pct} color={f.status === "failed" ? t.bad : t.accent} track={t.sunken} tick={t.lineStrong} thin />
            </div>
            <span style={{ display: "flex", gap: 4 }}>
              {f.status === "done" && (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={t.ok} strokeWidth="2.4" aria-hidden><circle cx="12" cy="12" r="9" /><path d="M8 12.5 11 15.5 16 9" /></svg>
              )}
              {f.status === "failed" && (
                <button type="button" aria-label={`Retry ${f.name}`} onClick={() => setFiles((xs) => xs.map((x) => (x.id === f.id ? { ...x, status: "uploading", pct: 8, moving: true } : x)))} style={mini(t.bad)}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M20 12a8 8 0 1 1-2.2-5.5" /><path d="M20 4v5h-5" /></svg>
                </button>
              )}
              {f.status !== "done" && (
                <button type="button" aria-label={`Remove ${f.name}`} onClick={() => setFiles((xs) => xs.filter((x) => x.id !== f.id))} style={mini(t.muted)}>
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
                </button>
              )}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Track({ pct, color, track, tick, thin }: { pct: number; color: string; track: string; tick: string; thin?: boolean }) {
  return (
    <div style={{ position: "relative", height: thin ? 4 : 6, marginTop: thin ? 5 : 8, borderRadius: 99, background: track, overflow: "hidden" }}>
      <div aria-hidden style={{ position: "absolute", inset: 0, backgroundImage: `repeating-linear-gradient(90deg, ${tick} 0 1px, transparent 1px 4px)` }} />
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${Math.min(100, pct)}%`, background: color }} />
    </div>
  );
}

function mini(color: string) {
  return { width: 20, height: 20, borderRadius: 99, border: `1px solid ${color}55`, background: "transparent", color, display: "grid", placeItems: "center", cursor: "pointer", padding: 0 } as const;
}
