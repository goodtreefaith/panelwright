"use client";

// Access Request — single file, no dependencies besides React 18+.
// Copy this file into your app as components/access-request.tsx and render <AccessRequest />.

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

const ROLES = [
  { id: "Viewer", hint: "Can view" },
  { id: "Commenter", hint: "Can comment" },
  { id: "Editor", hint: "Can edit" },
] as const;

type Role = (typeof ROLES)[number]["id"];

function Ico({ c, size = 14, children }: { c: string; size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flex: "none" }}>
      {children}
    </svg>
  );
}

export default function AccessRequest({
  theme = "dark",
  accent = { h: 343, s: 0.73, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [role, setRole] = useState<Role>("Editor");
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  const wash = `hsl(${accent.h} ${accent.s * 100}% 62% / 0.16)`;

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
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(90% 50% at 50% 0%, ${wash}, transparent 60%), radial-gradient(80% 40% at 50% 110%, ${wash}, transparent 70%)` }} />
      )}
      <div style={{ position: "relative" }}>
        <div style={{ height: 96, borderRadius: 14, background: t.sunken, border: `1px solid ${t.line}`, position: "relative", overflow: "hidden" }}>
          <div aria-hidden style={{ filter: "blur(5px)", opacity: 0.9, padding: "12px 12px 0" }}>
            <div style={{ width: "46%", height: 8, borderRadius: 4, background: t.ink, opacity: 0.35 }} />
            <div style={{ width: "28%", height: 6, borderRadius: 4, background: t.muted, marginTop: 6 }} />
            <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 46, marginTop: 10 }}>
              {[42, 68, 36, 84, 55, 92, 48, 74, 60].map((h, i) => (
                <div key={h + i} style={{ flex: 1, height: `${h}%`, borderRadius: 2, background: t.accent, opacity: i === 5 ? 1 : 0.35 }} />
              ))}
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
            <div style={{ width: 36, height: 36, borderRadius: 18, background: t.bg, border: `1px solid ${t.lineStrong}`, display: "grid", placeItems: "center", boxShadow: t.accentGlow }}>
              <Ico c={t.accent} size={15}>
                <rect x="5" y="11" width="14" height="10" rx="2" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              </Ico>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 14, fontSize: 15, fontWeight: 640, letterSpacing: "-0.02em" }}>You need access</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10 }}>
          <div style={{ width: 22, height: 22, borderRadius: 11, background: t.accent, color: "#fff", display: "grid", placeItems: "center", fontSize: 10, fontWeight: 700, flex: "none" }}>M</div>
          <div style={{ fontSize: 12.5, color: t.ink2 }}>
            Maya Chen owns <b style={{ color: t.ink, fontWeight: 650 }}>Q4 Launch Plan</b>
          </div>
        </div>

        {sent ? (
          <div style={{ marginTop: 14, padding: "14px 12px", borderRadius: 12, background: t.accentSoft, border: `1px solid ${t.lineStrong}` }}>
            <div style={{ fontSize: 13, fontWeight: 650 }}>Request sent</div>
            <div style={{ marginTop: 4, fontSize: 12, color: t.ink2, lineHeight: 1.45 }}>
              Asked Maya for {role.toLowerCase()} access{note.trim() ? ` — “${note.trim()}”` : "."}
            </div>
            <button
              onClick={() => setSent(false)}
              style={{ marginTop: 10, border: 0, background: "transparent", color: t.accent, font: "inherit", fontSize: 12, fontWeight: 650, cursor: "pointer", padding: 0 }}
            >
              Edit request
            </button>
          </div>
        ) : (
          <>
            <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
              {ROLES.map((r) => {
                const on = role === r.id;
                return (
                  <button
                    key={r.id}
                    onClick={() => setRole(r.id)}
                    aria-pressed={on}
                    style={{
                      flex: 1,
                      border: `1px solid ${on ? t.accent : t.line}`,
                      background: on ? t.accent : t.raised,
                      color: on ? "#fff" : t.ink,
                      borderRadius: 12,
                      padding: "8px 4px 7px",
                      cursor: "pointer",
                      font: "inherit",
                      boxShadow: on ? t.accentGlow : "none",
                    }}
                  >
                    <div style={{ fontSize: 12, fontWeight: 650 }}>{r.id}</div>
                    <div style={{ marginTop: 2, fontSize: 10, color: on ? "rgba(255,255,255,0.82)" : t.muted }}>{r.hint}</div>
                  </button>
                );
              })}
            </div>
            <div style={{ position: "relative", marginTop: 12 }}>
              {note === "" && (
                <span style={{ position: "absolute", left: 12, top: 11, fontSize: 12.5, color: t.muted, pointerEvents: "none" }}>
                  Add a note for Maya (optional)
                </span>
              )}
              <input
                value={note}
                onChange={(e) => setNote(e.target.value.slice(0, 140))}
                aria-label="Note for Maya"
                style={{ width: "100%", boxSizing: "border-box", border: `1px solid ${t.line}`, background: t.sunken, color: t.ink, borderRadius: 12, padding: "10px 12px", font: "inherit", fontSize: 12.5, outline: "none" }}
              />
            </div>
            <button
              onClick={() => setSent(true)}
              style={{
                marginTop: 12,
                width: "100%",
                height: 42,
                border: 0,
                borderRadius: 12,
                background: t.accent,
                color: "#fff",
                font: "inherit",
                fontSize: 13.5,
                fontWeight: 650,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                boxShadow: t.accentGlow,
              }}
            >
              <Ico c="#fff" size={14}>
                <path d="M22 2 11 13" />
                <path d="M22 2 15 22l-4-9-9-4 20-7z" />
              </Ico>
              Request {role.toLowerCase()} access
            </button>
          </>
        )}
      </div>
    </div>
  );
}
