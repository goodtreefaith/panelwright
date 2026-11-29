"use client";

// Org Chart — single file, no dependencies besides React 18+.
// Copy this file into your app as components/org-chart.tsx and render <OrgChart />.

import { useMemo, useState } from "react";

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

type Person = {
  id: string;
  initials: string;
  name: string;
  role: string;
  short: string;
  online: boolean;
  place?: string;
  chain: string[];
  reports: string[];
};

const PEOPLE: Person[] = [
  { id: "elena", initials: "ER", name: "Elena", role: "CEO", short: "CEO", online: true, chain: ["Elena"], reports: ["marcus", "aisha", "tom"] },
  { id: "marcus", initials: "ML", name: "Marcus", role: "CTO", short: "CTO", online: true, chain: ["Elena", "Marcus"], reports: ["yuki", "omar"] },
  { id: "aisha", initials: "AK", name: "Aisha", role: "CPO", short: "CPO", online: false, chain: ["Elena", "Aisha"], reports: ["lena", "chris"] },
  { id: "tom", initials: "TB", name: "Tom", role: "CSO", short: "CSO", online: false, chain: ["Elena", "Tom"], reports: ["priya"] },
  { id: "yuki", initials: "YS", name: "Yuki Sato", role: "Frontend Lead", short: "Frontend L…", online: true, place: "Tokyo", chain: ["Elena", "Marcus", "Yuki"], reports: [] },
  { id: "omar", initials: "OH", name: "Omar Hassan", role: "Backend Lead", short: "Backend Le…", online: false, place: "Berlin", chain: ["Elena", "Marcus", "Omar"], reports: [] },
  { id: "lena", initials: "LD", name: "Lena Diaz", role: "Design Lead", short: "Design", online: true, place: "Lisbon", chain: ["Elena", "Aisha", "Lena"], reports: [] },
  { id: "chris", initials: "CR", name: "Chris Reid", role: "Research", short: "Research", online: false, place: "London", chain: ["Elena", "Aisha", "Chris"], reports: [] },
  { id: "priya", initials: "PN", name: "Priya Nair", role: "Ops Lead", short: "Ops", online: true, place: "Singapore", chain: ["Elena", "Tom", "Priya"], reports: [] },
];

const byId: Record<string, Person> = {};
for (const person of PEOPLE) byId[person.id] = person;

export default function OrgChart({
  theme = "dark",
  accent = { h: 220, s: 0.69, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100, alpha?: number) =>
    alpha === undefined ? `hsl(${accent.h} ${s}% ${l}%)` : `hsl(${accent.h} ${s}% ${l}% / ${alpha})`;
  const onAccent = t.dark ? "#0a0a0a" : "#ffffff";
  const [open, setOpen] = useState<Record<string, boolean>>({ elena: true, marcus: true, aisha: false, tom: false });
  const [sel, setSel] = useState("yuki");
  const [q, setQ] = useState("");

  const query = q.trim().toLowerCase();
  const match = useMemo(() => {
    if (!query) return null;
    return PEOPLE.find((p) => p.name.toLowerCase().includes(query) || p.role.toLowerCase().includes(query)) ?? null;
  }, [query]);
  const selected = byId[match?.id ?? sel] ?? PEOPLE[4];
  const shown: Record<string, boolean> = match
    ? { elena: true, marcus: true, aisha: true, tom: true }
    : open;

  function visibleKids(id: string) {
    const person = byId[id];
    if (!person || !shown[id]) return [];
    return person.reports;
  }

  const level2 = visibleKids("elena");
  const branches = level2.map((id) => ({ id, kids: visibleKids(id) }));
  const showGrand = branches.some((b) => b.kids.length > 0);

  function Node({ id, compact }: { id: string; compact?: boolean }) {
    const p = byId[id];
    if (!p) return null;
    const on = selected.id === id;
    const extra = !shown[id] ? p.reports.length : 0;
    return (
      <button
        type="button"
        onClick={() => {
          setSel(id);
          if (p.reports.length && !open[id]) setOpen((m) => ({ ...m, [id]: true }));
        }}
        style={{
          border: on ? `1px solid ${t.accent}` : `1px solid ${t.line}`,
          background: t.bg,
          color: t.ink,
          borderRadius: 12,
          padding: compact ? "4px 6px 4px 4px" : "5px 8px 5px 5px",
          cursor: "pointer",
          font: "inherit",
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          boxShadow: on ? `0 0 12px ${A(62, accent.s * 100, 0.35)}` : "none",
          maxWidth: 148,
        }}
      >
        <span style={{ position: "relative", width: 22, height: 22, flex: "0 0 auto" }}>
          <span style={{ width: 22, height: 22, borderRadius: "50%", background: t.accent, color: onAccent, display: "grid", placeItems: "center", fontSize: 8, fontWeight: 750 }}>{p.initials}</span>
          {p.online && <span style={{ position: "absolute", right: -1, bottom: -1, width: 7, height: 7, borderRadius: "50%", background: t.ok, border: `1.5px solid ${t.bg}` }} />}
          {extra > 0 && <span style={{ position: "absolute", right: -8, top: -6, fontSize: 8, fontWeight: 750, color: t.accent }}>+{extra}</span>}
        </span>
        <span style={{ textAlign: "left", minWidth: 0 }}>
          <span style={{ display: "block", fontSize: 11, fontWeight: 650, whiteSpace: "nowrap" }}>{p.name.split(" ")[0]}</span>
          <span style={{ display: "block", fontSize: 9, color: t.muted, whiteSpace: "nowrap" }}>{compact ? p.short : p.role}</span>
        </span>
      </button>
    );
  }

  const online = PEOPLE.filter((p) => p.online).length;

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
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="8.5" y="14" width="7" height="7" rx="1" /><path d="M6.5 10v2h11V10M12 12v2" /></svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Team structure</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 4 }}>
          <button type="button" onClick={() => setOpen({ elena: true, marcus: true, aisha: true, tom: true })} style={{ height: 22, padding: "0 7px", borderRadius: 7, border: `1px solid ${t.line}`, background: "transparent", color: t.ink2, font: "inherit", fontSize: 10, cursor: "pointer" }}>+ Expand</button>
          <button type="button" onClick={() => setOpen({ elena: true, marcus: false, aisha: false, tom: false })} style={{ height: 22, padding: "0 7px", borderRadius: 7, border: `1px solid ${t.line}`, background: "transparent", color: t.ink2, font: "inherit", fontSize: 10, cursor: "pointer" }}>× Collapse</button>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 10 }}>
        <span style={{ fontSize: 28, fontWeight: 620, letterSpacing: "-0.04em", lineHeight: 1 }}>{PEOPLE.length}</span>
        <span style={{ fontSize: 12, color: t.ink2 }}>people · {online} online</span>
      </div>

      <label style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 6, height: 30, padding: "0 10px", borderRadius: 9, border: `1px solid ${t.line}`, background: t.sunken }}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={t.muted} strokeWidth="2" aria-hidden><circle cx="11" cy="11" r="6" /><path d="m16 16 4 4" /></svg>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a person or role..." aria-label="Find a person or role" style={{ flex: 1, border: 0, background: "transparent", color: t.ink, font: "inherit", fontSize: 12, outline: "none" }} />
      </label>

      <div style={{ marginTop: 12, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
        <Node id="elena" />
        <div style={{ width: "78%", height: 10, borderLeft: `1px solid ${A(66, accent.s * 100, 0.45)}`, borderRight: `1px solid ${A(66, accent.s * 100, 0.45)}`, borderBottom: `1px solid ${A(66, accent.s * 100, 0.45)}`, borderTop: "none", marginTop: -8 }} />
        <div style={{ display: "flex", justifyContent: "space-between", width: "100%", gap: 6 }}>
          {level2.map((id) => (
            <div key={id} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
              <Node id={id} compact />
              {visibleKids(id).length > 0 && (
                <div style={{ display: "flex", gap: 4, justifyContent: "center", flexWrap: "wrap" }}>
                  {visibleKids(id).map((kid) => <Node key={kid} id={kid} compact />)}
                </div>
              )}
            </div>
          ))}
        </div>
        {!showGrand && <div style={{ height: 4 }} />}
      </div>

      <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", borderRadius: 12, border: `1px solid ${t.line}`, background: t.sunken }}>
        <span style={{ width: 36, height: 36, borderRadius: "50%", background: t.accent, color: onAccent, display: "grid", placeItems: "center", fontSize: 12, fontWeight: 750, boxShadow: `0 0 12px ${A(62, accent.s * 100, 0.4)}`, flex: "0 0 auto" }}>{selected.initials}</span>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 660 }}>{selected.name}</div>
          <div style={{ fontSize: 10.5, color: t.muted, marginTop: 1 }}>{selected.role}{selected.place ? ` · ${selected.place}` : ""}</div>
          <div style={{ fontSize: 10.5, color: t.ink2, marginTop: 3 }}>
            {selected.chain.map((part, i) => (
              <span key={part}>
                {i > 0 && <span style={{ color: t.muted }}> › </span>}
                <span style={{ color: i === selected.chain.length - 1 ? t.accent : t.ink2, fontWeight: i === selected.chain.length - 1 ? 700 : 500 }}>{part}</span>
              </span>
            ))}
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 18, fontWeight: 680, fontVariantNumeric: "tabular-nums" }}>{selected.reports.length}</div>
          <div style={{ fontFamily: MONO, fontSize: 8, letterSpacing: "0.12em", color: t.muted }}>REPORTS</div>
        </div>
      </div>
    </div>
  );
}
