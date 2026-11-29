"use client";

// Update Installer — single file, no dependencies besides React 18+.
// Copy this file into your app as components/update-installer.tsx and render <UpdateInstaller />.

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

type Phase = "ready" | "downloading" | "done" | "skipped";

const NOTES = [
  { icon: "bolt", text: "Starts 40% faster" },
  { icon: "moon", text: "A new dark theme" },
  { icon: "wrench", text: "28 bug fixes" },
];

export default function UpdateInstaller({
  theme = "dark",
  accent = { h: 222, s: 0.68, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [phase, setPhase] = useState<Phase>("ready");
  const [pct, setPct] = useState(0);
  const onInk = t.dark ? "#141414" : "#ffffff";
  const c = 2 * Math.PI * 16;
  const dash = phase === "ready" || phase === "skipped" ? "3 3" : `${(pct / 100) * c} ${c}`;

  useEffect(() => {
    if (phase !== "downloading") return;
    const id = window.setInterval(() => setPct((p) => Math.min(100, p + 2)), 40);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase === "downloading" && pct >= 100) setPhase("done");
  }, [phase, pct]);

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
      <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 48, pointerEvents: "none", background: `linear-gradient(180deg, transparent, hsl(${accent.h} ${accent.s * 100}% 50% / 0.16))` }} />
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden>
            <circle cx="20" cy="20" r="16" fill="none" stroke={t.lineStrong} strokeWidth="2" />
            <circle cx="20" cy="20" r="16" fill="none" stroke={t.accent} strokeWidth="2" strokeDasharray={dash} strokeLinecap="round" transform="rotate(-90 20 20)" />
            <path d="M20 13v10M16 19l4 4 4-4" fill="none" stroke={t.accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div>
            <div style={{ fontSize: 14, fontWeight: 680, letterSpacing: "-0.02em" }}>
              {phase === "done" ? "Version 4.2.0 installed" : phase === "skipped" ? "Update skipped" : "Version 4.2.0 is ready"}
            </div>
            <div style={{ marginTop: 2, fontSize: 11.5, color: t.ink2 }}>
              {phase === "skipped" ? "We'll ask again tomorrow" : "84 MB · released today"}
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gap: 6, marginTop: 12 }}>
          {NOTES.map((n) => (
            <div key={n.text} style={{ display: "flex", alignItems: "center", gap: 8, borderRadius: 10, border: `1px solid ${t.line}`, background: t.dark ? "rgba(255,255,255,0.03)" : t.sunken, padding: "8px 10px", fontSize: 12.5 }}>
              <NoteIcon name={n.icon} color={t.accent} />
              {n.text}
            </div>
          ))}
        </div>

        {phase !== "skipped" && (
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            {phase === "ready" && (
              <button type="button" onClick={() => setPhase("skipped")} style={{ borderRadius: 10, border: `1px solid ${t.line}`, background: t.raised, color: t.ink, font: "inherit", fontSize: 12.5, fontWeight: 620, padding: "10px 12px", cursor: "pointer" }}>
                Skip
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (phase === "ready") {
                  setPct(0);
                  setPhase("downloading");
                }
                if (phase === "done") setPhase("ready");
              }}
              style={{
                flex: 1,
                border: 0,
                borderRadius: 10,
                background: t.accent,
                color: onInk,
                font: "inherit",
                fontSize: 13,
                fontWeight: 700,
                padding: "10px 12px",
                cursor: phase === "downloading" ? "default" : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
              }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={onInk} strokeWidth="2.2" aria-hidden><path d="M12 4v11M7 11l5 5 5-5M5 20h14" /></svg>
              {phase === "downloading" ? `Downloading ${pct}%` : phase === "done" ? "Restart" : "Download & install"}
            </button>
          </div>
        )}
        {phase === "skipped" && (
          <button type="button" onClick={() => setPhase("ready")} style={{ marginTop: 12, border: 0, background: "transparent", color: t.accent, font: "inherit", fontSize: 12, cursor: "pointer", padding: 0 }}>
            Install anyway
          </button>
        )}
      </div>
    </div>
  );
}

function NoteIcon({ name, color }: { name: string; color: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {name === "bolt" && <path d="M13 3 5 14h7l-1 7 8-11h-7l1-7z" />}
      {name === "moon" && <path d="M20 14.5A8 8 0 1 1 9.5 4 6.2 6.2 0 0 0 20 14.5z" />}
      {name === "wrench" && <path d="M14 7a4 4 0 0 0-5.7 4.5L4 16l4 4 4.5-4.3A4 4 0 0 0 17 10l-3 3-2-2 2-4z" />}
    </svg>
  );
}
