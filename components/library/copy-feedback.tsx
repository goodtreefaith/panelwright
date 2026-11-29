"use client";

// Copy Feedback — single file, no dependencies besides React 18+.
// Copy this file into your app as components/copy-feedback.tsx and render <CopyFeedback />.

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
const SECRET = "sk_demo_9f3ac81b2e0pT4";
const MASK = "sk_demo_••••••••••0pT4";
const LINK = "oversight.app/s/q3-review";

type Lang = "curl" | "js" | "py";
type Seg = { t: string; hi?: boolean };

const SNIPS: Record<Lang, Seg[][]> = {
  curl: [
    [{ t: "curl \\" }],
    [{ t: "https://api.oversight.app/v1/events \\" }],
    [{ t: '-H "Authorization: Bearer ' }, { t: "sk_demo_…", hi: true }, { t: '"' }],
  ],
  js: [
    [{ t: 'await fetch("https://api.oversight.app/v1/events", {' }],
    [{ t: '  headers: { Authorization: "Bearer ' }, { t: "sk_demo_…", hi: true }, { t: '" },' }],
    [{ t: "});" }],
  ],
  py: [
    [{ t: "requests.get(" }],
    [{ t: '  "https://api.oversight.app/v1/events",' }],
    [{ t: '  headers={"Authorization": "Bearer ' }, { t: "sk_demo_…", hi: true }, { t: '"},' }],
    [{ t: ")" }],
  ],
};

const PLAIN: Record<Lang, string> = {
  curl: 'curl \\\nhttps://api.oversight.app/v1/events \\\n-H "Authorization: Bearer sk_demo_9f3ac81b2e0pT4"',
  js: 'await fetch("https://api.oversight.app/v1/events", {\n  headers: { Authorization: "Bearer sk_demo_9f3ac81b2e0pT4" },\n});',
  py: 'requests.get(\n  "https://api.oversight.app/v1/events",\n  headers={"Authorization": "Bearer sk_demo_9f3ac81b2e0pT4"},\n)',
};

const IDS = ["evt_8fQ2kL", "usr_19aXc", "org_7Hb2"];

function Ico({ c, size = 13, children }: { c: string; size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flex: "none" }}>
      {children}
    </svg>
  );
}

export default function CopyFeedback({
  theme = "dark",
  accent = { h: 147, s: 0.67, v: 0.84 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [lang, setLang] = useState<Lang>("curl");
  const [shown, setShown] = useState(false);
  const [count, setCount] = useState(0);
  const [flash, setFlash] = useState<string | null>(null);
  const wash = `hsl(${accent.h} ${accent.s * 100}% 50% / 0.16)`;

  const copy = (key: string, text: string) => {
    setCount((n) => n + 1);
    setFlash(key);
    window.setTimeout(() => setFlash((f) => (f === key ? null : f)), 1200);
    void navigator.clipboard?.writeText(text).catch(() => undefined);
  };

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
      {t.dark && <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(80% 36% at 50% 115%, ${wash}, transparent 70%)` }} />}
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Ico c={t.accent} size={14}><circle cx="8" cy="15" r="3" /><path d="M10.5 13.5 20 4M16 4h4v4" /></Ico>
          <span style={{ fontSize: 13.5, fontWeight: 680 }}>API access</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>{count} COPIED</span>
        </div>

        <div style={{ marginTop: 12, fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>SECRET KEY</div>
        <div style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 6, padding: "8px 8px 8px 10px", borderRadius: 10, background: t.sunken, border: `1px solid ${t.line}` }}>
          <span style={{ flex: 1, minWidth: 0, fontFamily: MONO, fontSize: 11.5, letterSpacing: "0.01em", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {shown ? SECRET : MASK}
          </span>
          <button aria-label={shown ? "Hide secret" : "Show secret"} onClick={() => setShown((v) => !v)} style={{ border: 0, background: "transparent", color: t.muted, cursor: "pointer", padding: 4, display: "grid" }}>
            <Ico c="currentColor" size={14}>
              {shown ? <><path d="M3 3l18 18" /><path d="M10.5 10.7A3 3 0 0 0 14 14" /><path d="M9.9 5.2A10 10 0 0 1 12 5c6 0 10 7 10 7a16 16 0 0 1-3.2 3.8" /><path d="M6.1 6.1C3.7 7.8 2 12 2 12a16 16 0 0 0 6.2 5.4" /></> : <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>}
            </Ico>
          </button>
          <button onClick={() => copy("secret", SECRET)} style={{ border: 0, background: "transparent", color: flash === "secret" ? t.accent : t.ink2, cursor: "pointer", display: "flex", alignItems: "center", gap: 4, font: "inherit", fontSize: 11.5, padding: "2px 4px" }}>
            <Ico c="currentColor" size={12}><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M4 16V5a1 1 0 0 1 1-1h11" /></Ico>
            {flash === "secret" ? "Copied" : "Copy"}
          </button>
        </div>

        <div style={{ marginTop: 10, borderRadius: 12, background: t.sunken, border: `1px solid ${t.line}`, overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 2, padding: "6px 8px", borderBottom: `2px solid ${t.accent}` }}>
            {(["curl", "js", "py"] as const).map((k) => (
              <button
                key={k}
                onClick={() => setLang(k)}
                style={{ border: 0, background: lang === k ? t.raised : "transparent", color: lang === k ? t.ink : t.muted, borderRadius: 6, padding: "3px 8px", font: "inherit", fontFamily: MONO, fontSize: 11, cursor: "pointer" }}
              >
                {k === "py" ? "Python" : k === "js" ? "JS" : "curl"}
              </button>
            ))}
            <button aria-label="Copy snippet" onClick={() => copy("snip", PLAIN[lang])} style={{ marginLeft: "auto", border: 0, background: "transparent", color: flash === "snip" ? t.accent : t.muted, cursor: "pointer", padding: 4, display: "grid" }}>
              <Ico c="currentColor" size={13}><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M4 16V5a1 1 0 0 1 1-1h11" /></Ico>
            </button>
          </div>
          <pre style={{ margin: 0, padding: "10px 12px 12px", fontFamily: MONO, fontSize: 11, lineHeight: 1.55, color: t.ink2, whiteSpace: "pre-wrap" }}>
            {SNIPS[lang].map((line, i) => (
              <div key={i}>
                {line.map((seg, j) => (
                  <span key={j} style={{ color: seg.hi ? t.accent : undefined }}>{seg.t}</span>
                ))}
              </div>
            ))}
          </pre>
        </div>

        <div style={{ marginTop: 12, fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>IDS</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6 }}>
          {IDS.map((id) => (
            <button
              key={id}
              onClick={() => copy(id, id)}
              style={{ display: "inline-flex", alignItems: "center", gap: 6, border: `1px solid ${t.line}`, background: t.raised, color: flash === id ? t.accent : t.ink, borderRadius: 999, padding: "4px 8px", font: "inherit", fontFamily: MONO, fontSize: 11, cursor: "pointer" }}
            >
              {id}
              <Ico c={t.muted} size={11}><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M4 16V5a1 1 0 0 1 1-1h11" /></Ico>
            </button>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12 }}>
          <div style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 6, padding: "8px 10px", borderRadius: 10, border: `1px solid ${t.line}`, background: t.sunken, color: t.ink2, fontSize: 12 }}>
            <Ico c={t.muted} size={13}><path d="M10 13a5 5 0 0 0 7.1.1l2-2a5 5 0 0 0-7.1-7.1l-1.1 1" /><path d="M14 11a5 5 0 0 0-7.1-.1l-2 2a5 5 0 0 0 7.1 7.1l1.1-1" /></Ico>
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{LINK}</span>
          </div>
          <button
            onClick={() => copy("link", `https://${LINK}`)}
            style={{ flex: "none", height: 36, padding: "0 12px", borderRadius: 10, border: 0, background: t.dark ? "#f5f5f4" : "#101010", color: t.dark ? "#141414" : "#f5f5f4", font: "inherit", fontSize: 12.5, fontWeight: 650, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6 }}
          >
            <Ico c="currentColor" size={13}><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M4 16V5a1 1 0 0 1 1-1h11" /></Ico>
            {flash === "link" ? "Copied" : "Copy link"}
          </button>
        </div>
      </div>
    </div>
  );
}
