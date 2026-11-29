"use client";

// Member Directory — single file, no dependencies besides React 18+.
// Copy this file into your app as components/member-directory.tsx and render <MemberDirectory />.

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

type Role = "Admin" | "Mod" | "Member" | "Guest";
type Sort = "Active" | "Recent" | "A–Z";

type Member = {
  id: string;
  initials: string;
  name: string;
  handle: string;
  role: Role;
  online: boolean;
  seen: string;
  hours: number;
  following: boolean;
};

const MEMBERS: Member[] = [
  { id: "harper", initials: "HQ", name: "Harper Quinn", handle: "@harper", role: "Admin", online: true, seen: "active today", hours: 1, following: true },
  { id: "mel", initials: "MT", name: "Mel Tanaka", handle: "@mel", role: "Member", online: true, seen: "active today", hours: 2, following: false },
  { id: "sofia", initials: "SR", name: "Sofia Rossi", handle: "@sofia", role: "Mod", online: false, seen: "active 2d ago", hours: 48, following: false },
  { id: "diego", initials: "DA", name: "Diego Alvarez", handle: "@diego", role: "Mod", online: false, seen: "active 3d ago", hours: 72, following: false },
  { id: "kwame", initials: "KM", name: "Kwame Mensah", handle: "@kwame", role: "Member", online: false, seen: "active 8d ago", hours: 190, following: false },
  { id: "ivy", initials: "IC", name: "Ivy Cho", handle: "@ivy", role: "Guest", online: true, seen: "active now", hours: 0, following: false },
];

const ROLES: Role[] = ["Admin", "Mod", "Member", "Guest"];

const INITIAL_FOLLOW: Record<string, boolean> = {};
for (const member of MEMBERS) INITIAL_FOLLOW[member.id] = member.following;

export default function MemberDirectory({
  theme = "dark",
  accent = { h: 220, s: 0.7, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100, alpha?: number) =>
    alpha === undefined ? `hsl(${accent.h} ${s}% ${l}%)` : `hsl(${accent.h} ${s}% ${l}% / ${alpha})`;
  const onAccent = t.dark ? "#0a0a0a" : "#ffffff";
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<Role | null>(null);
  const [sort, setSort] = useState<Sort>("Active");
  const [menu, setMenu] = useState(false);
  const [view, setView] = useState<"list" | "grid">("list");
  const [follow, setFollow] = useState<Record<string, boolean>>(INITIAL_FOLLOW);
  const [showAll, setShowAll] = useState(false);

  const filtered = MEMBERS.filter((m) => {
    const q = query.trim().toLowerCase();
    const hit = !q || m.name.toLowerCase().includes(q) || m.handle.toLowerCase().includes(q);
    return hit && (!role || m.role === role);
  });
  const sorted = [...filtered].sort((a, b) => {
    if (sort === "A–Z") return a.name.localeCompare(b.name);
    if (sort === "Recent") return a.hours - b.hours;
    if (a.online !== b.online) return a.online ? -1 : 1;
    return a.hours - b.hours;
  });
  const baseOrder = sort === "Active" && !query && !role ? filtered : sorted;
  const visible = showAll || query || role ? baseOrder : baseOrder.slice(0, 5);
  const online = filtered.filter((m) => m.online).length;

  function Face({ m, size }: { m: Member; size: number }) {
    return (
      <span style={{ position: "relative", width: size, height: size, flex: "0 0 auto" }}>
        <span style={{ width: size, height: size, borderRadius: "50%", background: A(t.dark ? 62 : 48, Math.max(48, accent.s * 100 - (m.name.length % 5) * 6)), color: onAccent, display: "grid", placeItems: "center", fontSize: size * 0.32, fontWeight: 750 }}>{m.initials}</span>
        {m.online && <span style={{ position: "absolute", right: 0, bottom: 0, width: 8, height: 8, borderRadius: "50%", background: t.ok, border: `2px solid ${t.bg}` }} />}
      </span>
    );
  }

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
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden><circle cx="9" cy="9" r="3" /><path d="M4 19c.8-2.4 2.6-3.6 5-3.6s4.2 1.2 5 3.6" /><circle cx="17" cy="10" r="2" /></svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Members</span>
        <div style={{ marginLeft: "auto", display: "flex", padding: 2, borderRadius: 8, border: `1px solid ${t.line}`, background: t.sunken }}>
          {(["list", "grid"] as const).map((v) => (
            <button key={v} type="button" aria-label={v === "list" ? "List view" : "Grid view"} aria-pressed={view === v} onClick={() => setView(v)} style={{ width: 24, height: 22, border: 0, borderRadius: 6, background: view === v ? t.raised : "transparent", color: view === v ? t.ink : t.muted, cursor: "pointer", display: "grid", placeItems: "center" }}>
              {v === "list" ? (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M8 7h12M8 12h12M8 17h12M4 7h.01M4 12h.01M4 17h.01" /></svg>
              ) : (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><rect x="4" y="4" width="6" height="6" /><rect x="14" y="4" width="6" height="6" /><rect x="4" y="14" width="6" height="6" /><rect x="14" y="14" width="6" height="6" /></svg>
              )}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 12 }}>
        <span style={{ fontSize: 28, fontWeight: 620, letterSpacing: "-0.04em", lineHeight: 1 }}>{filtered.length}</span>
        <span style={{ fontSize: 12, color: t.ink2 }}>members · {online} online</span>
      </div>

      <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
        <label style={{ flex: 1, display: "flex", alignItems: "center", gap: 6, height: 32, padding: "0 10px", borderRadius: 9, border: `1px solid ${t.line}`, background: t.sunken }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={t.muted} strokeWidth="2" aria-hidden><circle cx="11" cy="11" r="6" /><path d="m16 16 4 4" /></svg>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search members..." aria-label="Search members" style={{ flex: 1, border: 0, background: "transparent", color: t.ink, font: "inherit", fontSize: 12, outline: "none" }} />
        </label>
        <div style={{ position: "relative" }}>
          <button type="button" onClick={() => setMenu((v) => !v)} aria-expanded={menu} style={{ height: 32, padding: "0 10px", borderRadius: 9, border: `1px solid ${t.line}`, background: t.raised, color: t.ink, font: "inherit", fontSize: 12, cursor: "pointer" }}>
            {sort} ▾
          </button>
          {menu && (
            <div style={{ position: "absolute", right: 0, top: 36, zIndex: 2, background: t.bg, border: `1px solid ${t.lineStrong}`, borderRadius: 8, overflow: "hidden", minWidth: 96 }}>
              {(["Active", "Recent", "A–Z"] as const).map((s) => (
                <button key={s} type="button" onClick={() => { setSort(s); setMenu(false); }} style={{ display: "block", width: "100%", textAlign: "left", border: 0, background: s === sort ? t.raised : "transparent", color: t.ink, font: "inherit", fontSize: 12, padding: "7px 10px", cursor: "pointer" }}>{s}</button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, marginTop: 10, fontSize: 10.5, color: t.ink2, flexWrap: "wrap" }}>
        {ROLES.map((r) => {
          const n = MEMBERS.filter((m) => m.role === r).length;
          const on = role === r;
          return (
            <button key={r} type="button" onClick={() => setRole(on ? null : r)} aria-pressed={on} style={{ border: 0, background: "transparent", color: on ? t.accent : t.ink2, font: "inherit", fontSize: 10.5, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4, padding: 0, fontWeight: on ? 700 : 500 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: on ? t.accent : t.muted }} />
              {r} {n}
            </button>
          );
        })}
      </div>

      {visible.length === 0 && <div style={{ marginTop: 16, fontSize: 12, color: t.muted }}>No members match.</div>}

      {view === "list" ? (
        <div style={{ marginTop: 8 }}>
          {visible.map((m) => {
            const on = !!follow[m.id];
            return (
              <div key={m.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 0" }}>
                <Face m={m} size={32} />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 650 }}>
                    {m.name} <span style={{ marginLeft: 4, fontSize: 8.5, letterSpacing: "0.08em", color: t.accent, fontWeight: 700 }}>{m.role.toUpperCase()}</span>
                  </div>
                  <div style={{ fontSize: 10.5, color: t.muted }}>{m.handle} · {m.seen}</div>
                </div>
                <button type="button" onClick={() => setFollow((map) => ({ ...map, [m.id]: !map[m.id] }))} aria-pressed={on} style={{ height: 26, padding: "0 10px", borderRadius: 999, border: on ? `1px solid ${t.line}` : 0, background: on ? "transparent" : t.accent, color: on ? t.ink2 : onAccent, font: "inherit", fontSize: 11, fontWeight: 650, cursor: "pointer" }}>
                  {on ? "✓ Following" : "+ Follow"}
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {visible.map((m) => {
            const on = !!follow[m.id];
            return (
              <div key={m.id} style={{ border: `1px solid ${t.line}`, borderRadius: 12, background: t.sunken, padding: 10 }}>
                <Face m={m} size={28} />
                <div style={{ marginTop: 6, fontSize: 12, fontWeight: 650 }}>{m.name}</div>
                <div style={{ fontSize: 10, color: t.muted }}>{m.role} · {m.seen}</div>
                <button type="button" onClick={() => setFollow((map) => ({ ...map, [m.id]: !map[m.id] }))} style={{ marginTop: 8, height: 24, padding: "0 8px", borderRadius: 999, border: 0, background: on ? t.raised : t.accent, color: on ? t.ink : onAccent, font: "inherit", fontSize: 10.5, cursor: "pointer" }}>{on ? "Following" : "Follow"}</button>
              </div>
            );
          })}
        </div>
      )}

      {!showAll && !query && !role && baseOrder.length > 5 && (
        <button type="button" onClick={() => setShowAll(true)} style={{ display: "block", width: "100%", marginTop: 4, border: 0, background: "transparent", color: t.muted, font: "inherit", fontSize: 11.5, cursor: "pointer", padding: "8px 0 2px" }}>
          Show all {MEMBERS.length} ▾
        </button>
      )}
    </div>
  );
}
