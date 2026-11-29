"use client";

// Empty Inbox — single file, no dependencies besides React 18+.
// Copy this file into your app as components/empty-inbox.tsx and render <EmptyInbox />.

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
  };
}

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

function Ico({ c, size = 14, children }: { c: string; size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flex: "none" }}>
      {children}
    </svg>
  );
}

export default function EmptyInbox({
  theme = "dark",
  accent = { h: 261, s: 0.61, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [compose, setCompose] = useState(false);
  const [to, setTo] = useState("");
  const [body, setBody] = useState("");
  const [sent, setSent] = useState(false);
  const [page, setPage] = useState(0);
  const wash = `hsl(${accent.h} ${accent.s * 100}% 60% / 0.2)`;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target instanceof HTMLElement ? e.target : null;
      const typing = el != null && (el.tagName === "INPUT" || el.tagName === "TEXTAREA");
      if (e.key === "Escape") setCompose(false);
      if ((e.key === "c" || e.key === "C") && !e.metaKey && !e.ctrlKey && !e.altKey && !typing) {
        setCompose(true);
        setSent(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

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
          ? "inset 0 1px 0 rgba(255,255,255,0.05), 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "inset 0 1px 0 rgba(255,255,255,0.9), 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {t.dark && <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(90% 40% at 50% 108%, ${wash}, transparent 68%)` }} />}
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 18, height: 18, borderRadius: 5, background: t.accentSoft, display: "grid", placeItems: "center" }}>
            <Ico c={t.accent} size={11}><path d="M4 6h16v12H4z" /><path d="m4 7 8 6 8-6" /></Ico>
          </span>
          <span style={{ fontSize: 13.5, fontWeight: 680 }}>Inbox</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>0 UNREAD</span>
        </div>

        {compose ? (
          <div style={{ marginTop: 16 }}>
            {sent ? (
              <div style={{ textAlign: "center", padding: "28px 0 10px" }}>
                <div style={{ fontSize: 16, fontWeight: 700 }}>Message sent</div>
                <div style={{ marginTop: 4, fontSize: 12.5, color: t.ink2 }}>Inbox is clear again.</div>
                <button onClick={() => { setSent(false); setCompose(false); setTo(""); setBody(""); }} style={{ marginTop: 12, border: 0, background: "transparent", color: t.accent, font: "inherit", fontSize: 12.5, fontWeight: 650, cursor: "pointer" }}>
                  Back to inbox
                </button>
              </div>
            ) : (
              <>
                <div style={{ position: "relative" }}>
                  {to === "" && <span style={{ position: "absolute", left: 12, top: 10, color: t.muted, fontSize: 12.5, pointerEvents: "none" }}>To</span>}
                  <input value={to} onChange={(e) => setTo(e.target.value)} aria-label="To" style={{ width: "100%", boxSizing: "border-box", border: `1px solid ${t.line}`, background: t.sunken, color: t.ink, borderRadius: 10, padding: "9px 12px", font: "inherit", fontSize: 12.5, outline: "none" }} />
                </div>
                <div style={{ position: "relative", marginTop: 8 }}>
                  {body === "" && <span style={{ position: "absolute", left: 12, top: 10, color: t.muted, fontSize: 12.5, pointerEvents: "none" }}>Write a message</span>}
                  <textarea value={body} onChange={(e) => setBody(e.target.value)} aria-label="Message" rows={3} style={{ width: "100%", boxSizing: "border-box", resize: "none", border: `1px solid ${t.line}`, background: t.sunken, color: t.ink, borderRadius: 10, padding: "9px 12px", font: "inherit", fontSize: 12.5, outline: "none" }} />
                </div>
                <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                  <button onClick={() => setCompose(false)} style={{ flex: 1, height: 38, borderRadius: 10, border: `1px solid ${t.line}`, background: t.raised, color: t.ink, font: "inherit", fontSize: 12.5, cursor: "pointer" }}>Cancel</button>
                  <button disabled={to.trim() === "" || body.trim() === ""} onClick={() => setSent(true)} style={{ flex: 1, height: 38, borderRadius: 10, border: 0, background: t.accent, color: "#fff", font: "inherit", fontSize: 12.5, fontWeight: 650, cursor: "pointer", opacity: to.trim() && body.trim() ? 1 : 0.45 }}>Send</button>
                </div>
              </>
            )}
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: "18px 8px 4px" }}>
            <svg width="120" height="84" viewBox="0 0 120 84" fill="none" aria-hidden style={{ display: "block", margin: "0 auto" }}>
              <path d="M18 18l4-8M102 16l-3-7M26 30l-8 2M96 28l8 3" stroke={t.accent} strokeWidth="1.4" strokeLinecap="round" opacity="0.8" />
              <rect x="28" y="22" width="64" height="40" rx="8" fill={t.accentSoft} stroke={t.accent} strokeOpacity="0.7" />
              <path d="M34 30l26 16 26-16" stroke={t.accent} strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M22 58h76" stroke={t.lineStrong} strokeWidth="1.4" strokeLinecap="round" />
              <path d="M34 64h52" stroke={t.line} strokeWidth="1.2" strokeDasharray="2 3" />
            </svg>
            <div aria-hidden style={{ height: 8, margin: "2px 28px 0", backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 6px)`, opacity: 0.55 }} />
            <div style={{ marginTop: 16, fontSize: 18, fontWeight: 720, letterSpacing: "-0.03em" }}>Inbox zero</div>
            <div style={{ marginTop: 4, fontSize: 12.5, color: t.ink2 }}>Nothing needs your attention right now.</div>
            <button
              onClick={() => setCompose(true)}
              style={{ marginTop: 16, height: 40, padding: "0 22px", border: 0, borderRadius: 999, background: t.accent, color: "#fff", font: "inherit", fontSize: 13.5, fontWeight: 670, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 8, boxShadow: t.accentGlow }}
            >
              <Ico c="#fff" size={14}><path d="M12 5v14M5 12h14" /></Ico>
              Compose message
            </button>
          </div>
        )}

        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 16, paddingTop: 10, borderTop: `1px solid ${t.line}`, fontSize: 11, color: t.muted }}>
          <Ico c={t.accent} size={12}><path d="M12 19a7 7 0 1 0-7-7" /><path d="M12 12v7h7" /></Ico>
          Press C anywhere to compose
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: 5, marginTop: 8 }}>
          {[0, 1, 2].map((i) => (
            <button key={i} aria-label={`Page ${i + 1}`} onClick={() => setPage(i)} style={{ width: i === page ? 14 : 5, height: 5, borderRadius: 99, border: 0, padding: 0, background: i === page ? t.accent : t.lineStrong, cursor: "pointer" }} />
          ))}
        </div>
      </div>
    </div>
  );
}
