"use client";

// Invite Team — single file, no dependencies besides React 18+.
// Copy this file into your app as components/invite-team.tsx and render <InviteTeam />.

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

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

type Role = "Admin" | "Editor" | "Viewer";
type Pending = { email: string; role: Role; sent: boolean };

const SEATS = 10;
const MEMBERS = 6;

export default function InviteTeam({
  theme = "dark",
  accent = { h: 221, s: 0.69, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100, alpha?: number) =>
    alpha === undefined ? `hsl(${accent.h} ${s}% ${l}%)` : `hsl(${accent.h} ${s}% ${l}% / ${alpha})`;
  const onAccent = t.dark ? "#0a0a0a" : "#ffffff";
  const [chips, setChips] = useState<string[]>(["hana@studio.co"]);
  const [draft, setDraft] = useState("");
  const [role, setRole] = useState<Role>("Editor");
  const [pending, setPending] = useState<Pending[]>([{ email: "felix@oversight.app", role: "Viewer", sent: false }]);

  const adding = chips.length;
  const free = Math.max(0, SEATS - MEMBERS - pending.length - adding);

  function pushEmails(raw: string) {
    const found = raw.split(/[\s,;]+/).map((s) => s.trim()).filter((s) => s.includes("@") && s.includes("."));
    if (!found.length) return;
    setChips((list) => {
      const room = Math.max(0, SEATS - MEMBERS - pending.length - list.length);
      const next = found.filter((email) => !list.includes(email) && !pending.some((p) => p.email === email)).slice(0, room);
      return [...list, ...next];
    });
    setDraft("");
  }

  function invite() {
    if (!chips.length || free + adding <= 0) return;
    setPending((list) => [...list, ...chips.map((email) => ({ email, role, sent: false }))]);
    setChips([]);
  }

  const segments = [
    { n: MEMBERS, color: t.dark ? "#4a4a48" : "#c8c8c4" },
    { n: pending.length, color: A(48) },
    { n: adding, color: t.accent },
  ];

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
        <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(100% 50% at 80% 0%, ${A(66, accent.s * 100, 0.1)}, transparent 60%)` }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden><circle cx="10" cy="8" r="3" /><path d="M4 19c.8-2.6 2.8-4 6-4s5.2 1.4 6 4" /><path d="M19 8v6M16 11h6" /></svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Invite your team</span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 6, marginTop: 14 }}>
        <span style={{ fontSize: 30, fontWeight: 620, letterSpacing: "-0.04em", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{free}</span>
        <span style={{ fontSize: 12, color: t.ink2 }}>of {SEATS} seats free</span>
      </div>

      <div style={{ position: "relative", marginTop: 10, display: "flex", height: 8, borderRadius: 4, overflow: "hidden", background: t.raised }}>
        {segments.map((seg, i) => (
          <div key={i} style={{ width: `${(seg.n / SEATS) * 100}%`, background: seg.color, boxShadow: i === 2 ? `0 0 8px ${A(62, accent.s * 100, 0.6)}` : "none" }} />
        ))}
        <div aria-hidden style={{ flex: 1, backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 4px)` }} />
      </div>
      <div style={{ position: "relative", display: "flex", gap: 10, marginTop: 8, fontSize: 10, color: t.muted }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><span style={{ width: 6, height: 6, borderRadius: 2, background: t.dark ? "#4a4a48" : "#c8c8c4", display: "inline-block" }} />{MEMBERS} members</span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><span style={{ width: 6, height: 6, borderRadius: 2, background: A(48), display: "inline-block" }} />{pending.length} pending</span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><span style={{ width: 6, height: 6, borderRadius: 2, background: t.accent, display: "inline-block" }} />{adding} adding</span>
      </div>

      <div style={{ position: "relative", marginTop: 12, minHeight: 36, borderRadius: 10, border: `1px solid ${t.line}`, background: t.sunken, display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", padding: 6 }}>
        {chips.map((email) => (
          <span key={email} style={{ display: "inline-flex", alignItems: "center", gap: 4, height: 22, padding: "0 6px", borderRadius: 6, background: t.accentSoft, color: t.ink, fontSize: 11 }}>
            {email}
            <button type="button" aria-label={`Remove ${email}`} onClick={() => setChips((list) => list.filter((e) => e !== email))} style={{ border: 0, background: "transparent", color: t.muted, cursor: "pointer", padding: 0, fontSize: 12 }}>×</button>
          </span>
        ))}
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              pushEmails(draft);
            }
            if (e.key === "Backspace" && !draft) setChips((list) => list.slice(0, -1));
          }}
          onPaste={(e) => {
            const text = e.clipboardData.getData("text");
            if (text.includes(",") || text.includes(" ") || text.includes("\n")) {
              e.preventDefault();
              pushEmails(text);
            }
          }}
          placeholder={chips.length ? "" : "Add emails..."}
          aria-label="Add emails"
          style={{ flex: 1, minWidth: 90, height: 22, border: 0, background: "transparent", color: t.ink, font: "inherit", fontSize: 12, outline: "none" }}
        />
      </div>
      <div style={{ position: "relative", marginTop: 6, fontSize: 10.5, color: t.muted }}>Paste a list or press Enter after each email.</div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 6, marginTop: 12 }}>
        {(["Admin", "Editor", "Viewer"] as const).map((r) => {
          const on = role === r;
          return (
            <button key={r} type="button" onClick={() => setRole(r)} aria-pressed={on} style={{ height: 28, padding: "0 10px", borderRadius: 8, border: on ? `1px solid ${t.lineStrong}` : `1px solid ${t.line}`, background: on ? t.raised : "transparent", color: on ? t.ink : t.ink2, font: "inherit", fontSize: 11.5, fontWeight: on ? 650 : 500, cursor: "pointer", boxShadow: on ? `0 1px 0 ${t.lineStrong}` : "none" }}>{r}</button>
          );
        })}
        <button type="button" onClick={invite} disabled={!chips.length} style={{ marginLeft: "auto", height: 28, padding: "0 12px", borderRadius: 999, border: 0, background: t.accent, color: onAccent, font: "inherit", fontSize: 12, fontWeight: 700, cursor: chips.length ? "pointer" : "default", opacity: chips.length ? 1 : 0.45, display: "inline-flex", alignItems: "center", gap: 5 }}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><rect x="3" y="6" width="18" height="12" rx="2" /><path d="m4 7 8 6 8-6" /></svg>
          Invite
        </button>
      </div>

      <div style={{ position: "relative", marginTop: 14, fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>PENDING · {pending.length}</div>
      <div style={{ position: "relative", marginTop: 6, display: "flex", flexDirection: "column", gap: 6 }}>
        {pending.map((p) => (
          <div key={p.email} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 8px", borderRadius: 10, background: t.sunken, border: `1px solid ${t.line}` }}>
            <span style={{ width: 22, height: 22, borderRadius: "50%", background: t.accent, color: onAccent, display: "grid", placeItems: "center", fontSize: 10, fontWeight: 750 }}>{p.email[0]?.toUpperCase()}</span>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 11.5, fontWeight: 600 }}>{p.email}</div>
              <div style={{ fontSize: 10, color: t.muted }}>{p.role}</div>
            </div>
            <button type="button" onClick={() => setPending((list) => list.map((row) => (row.email === p.email ? { ...row, sent: true } : row)))} style={{ marginLeft: "auto", border: 0, background: "transparent", color: t.accent, font: "inherit", fontSize: 11, cursor: "pointer" }}>{p.sent ? "Sent" : "Resend"}</button>
            <button type="button" aria-label={`Remove ${p.email}`} onClick={() => setPending((list) => list.filter((row) => row.email !== p.email))} style={{ border: 0, background: "transparent", color: t.muted, cursor: "pointer", fontSize: 14 }}>×</button>
          </div>
        ))}
      </div>
    </div>
  );
}
