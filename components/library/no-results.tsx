"use client";

// No Results — single file, no dependencies besides React 18+.
// Copy this file into your app as components/no-results.tsx and render <NoResults />.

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

type Kind = "Alert" | "Report" | "Monitor";
type Owner = "Maya" | "Jonah" | "Priya";
type Status = "Live" | "Paused";
type Row = { title: string; type: Kind; owner: Owner; status: Status };

const ALL: Row[] = [
  { title: "Q4 revenue", type: "Report", owner: "Jonah", status: "Live" },
  { title: "Revenue forecast", type: "Alert", owner: "Priya", status: "Paused" },
  { title: "Pipeline", type: "Report", owner: "Maya", status: "Live" },
  { title: "Churn watch", type: "Alert", owner: "Jonah", status: "Live" },
  { title: "NPS weekly", type: "Monitor", owner: "Priya", status: "Paused" },
  { title: "Onboarding", type: "Report", owner: "Maya", status: "Live" },
];

const TYPES = ["any", "Alert", "Report", "Monitor"] as const;
const OWNERS = ["any", "Maya", "Jonah", "Priya"] as const;
const STATUSES = ["any", "Live", "Paused"] as const;

type TypeF = (typeof TYPES)[number];
type OwnerF = (typeof OWNERS)[number];
type StatusF = (typeof STATUSES)[number];
type Menu = "type" | "owner" | "status" | null;

function Ico({ c, size = 13, children }: { c: string; size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flex: "none" }}>
      {children}
    </svg>
  );
}

export default function NoResults({
  theme = "dark",
  accent = { h: 39, s: 0.78, v: 0.98 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [q, setQ] = useState("revenue");
  const [type, setType] = useState<TypeF>("Alert");
  const [owner, setOwner] = useState<OwnerF>("any");
  const [status, setStatus] = useState<StatusF>("Live");
  const [menu, setMenu] = useState<Menu>(null);
  const wash = `hsl(${accent.h} ${accent.s * 100}% 55% / 0.16)`;

  const shown = ALL.filter((row) => {
    const query = q.trim().toLowerCase();
    const qok = query === "" || row.title.toLowerCase().includes(query);
    return qok && (type === "any" || row.type === type) && (owner === "any" || row.owner === owner) && (status === "any" || row.status === status);
  });

  const countIf = (next: { type?: TypeF; owner?: OwnerF; status?: StatusF }) => {
    const ty = next.type ?? type;
    const ow = next.owner ?? owner;
    const st = next.status ?? status;
    const query = q.trim().toLowerCase();
    return ALL.filter((row) => {
      const qok = query === "" || row.title.toLowerCase().includes(query);
      return qok && (ty === "any" || row.type === ty) && (ow === "any" || row.owner === ow) && (st === "any" || row.status === st);
    }).length;
  };
  const filters = [
    type !== "any" ? `type: ${type}` : "",
    owner !== "any" ? `owner: ${owner}` : "",
    status !== "any" ? `status: ${status}` : "",
  ].filter(Boolean);
  const hidden = ALL.length - shown.length;

  const clear = () => { setQ(""); setType("any"); setOwner("any"); setStatus("any"); setMenu(null); };

  const chip = (id: Menu, label: string, on: boolean, toggle: () => void) => (
    <button
      onClick={toggle}
      aria-expanded={menu === id}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        borderRadius: 999,
        padding: "4px 8px",
        border: `1px solid ${on ? t.accent : t.line}`,
        background: on ? t.accentSoft : "transparent",
        color: on ? t.accent : t.ink2,
        font: "inherit",
        fontSize: 11.5,
        fontWeight: 650,
        cursor: "pointer",
      }}
    >
      {on && <span style={{ width: 5, height: 5, borderRadius: 99, background: t.accent }} />}
      {label}
      <Ico c="currentColor" size={10}><path d="m6 9 6 6 6-6" /></Ico>
    </button>
  );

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
      {t.dark && <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(80% 32% at 50% 112%, ${wash}, transparent 70%)` }} />}
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, borderRadius: 999, border: `1px solid ${t.line}`, background: t.sunken, padding: "8px 10px" }}>
          <Ico c={t.muted}><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></Ico>
          <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" style={{ flex: 1, minWidth: 0, border: 0, background: "transparent", color: t.ink, font: "inherit", fontSize: 13, outline: "none" }} />
          {q !== "" && (
            <button aria-label="Clear search" onClick={() => setQ("")} style={{ border: 0, background: "transparent", color: t.muted, cursor: "pointer", padding: 0, display: "grid" }}>
              <Ico c="currentColor" size={12}><path d="M6 6l12 12M18 6 6 18" /></Ico>
            </button>
          )}
        </div>

        <div style={{ display: "flex", gap: 6, marginTop: 10, flexWrap: "wrap" }}>
          {chip("type", type === "any" ? "Any type" : type, type !== "any", () => setMenu(menu === "type" ? null : "type"))}
          {chip("owner", owner === "any" ? "Any owner" : owner, owner !== "any", () => setMenu(menu === "owner" ? null : "owner"))}
          {chip("status", status === "any" ? "Any status" : status, status !== "any", () => setMenu(menu === "status" ? null : "status"))}
        </div>
        {menu && (
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
            {(menu === "type" ? TYPES : menu === "owner" ? OWNERS : STATUSES).map((opt) => {
              const current = menu === "type" ? type : menu === "owner" ? owner : status;
              const on = opt === current;
              return (
                <button
                  key={opt}
                  onClick={() => {
                    if (menu === "type") setType(opt as TypeF);
                    if (menu === "owner") setOwner(opt as OwnerF);
                    if (menu === "status") setStatus(opt as StatusF);
                    setMenu(null);
                  }}
                  style={{ borderRadius: 8, border: `1px solid ${on ? t.accent : t.line}`, background: on ? t.accentSoft : t.raised, color: on ? t.accent : t.ink, font: "inherit", fontSize: 11.5, padding: "4px 8px", cursor: "pointer" }}
                >
                  {opt === "any" ? "Any" : opt}
                </button>
              );
            })}
          </div>
        )}

        {shown.length === 0 ? (
          <div style={{ display: "flex", gap: 10, marginTop: 16, alignItems: "flex-start" }}>
            <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden style={{ flex: "none" }}>
              <circle cx="18" cy="18" r="12" fill="none" stroke={t.accent} strokeDasharray="2 3" />
              <circle cx="18" cy="18" r="3" fill={t.accent} />
              <path d="M18 4v4M18 28v4M4 18h4M28 18h4" stroke={t.accent} strokeWidth="1.4" strokeLinecap="round" />
            </svg>
            <div>
              <div style={{ fontSize: 14, fontWeight: 720 }}>No matches</div>
              <div style={{ marginTop: 2, fontSize: 12, color: t.ink2, lineHeight: 1.4 }}>
                Nothing matches {q.trim() ? <b style={{ color: t.ink }}>&quot;{q.trim()}&quot;</b> : "this view"}
                {filters.length > 0 ? ` with ${filters.length} filter${filters.length === 1 ? "" : "s"}.` : "."}
              </div>
            </div>
          </div>
        ) : (
          <div style={{ marginTop: 12 }}>
            {shown.map((row) => (
              <div key={row.title} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0", borderTop: `1px solid ${t.line}` }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 650 }}>{row.title}</div>
                  <div style={{ fontSize: 11, color: t.muted }}>{row.type} · {row.owner}</div>
                </div>
                <span style={{ marginLeft: "auto", fontSize: 11, color: row.status === "Live" ? t.accent : t.muted }}>{row.status}</span>
              </div>
            ))}
          </div>
        )}

        {shown.length === 0 && filters.length > 0 && (
          <>
            <div style={{ marginTop: 14, fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>TRY</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 6 }}>
              {type !== "any" && (
                <button onClick={() => setType("any")} style={{ display: "flex", alignItems: "center", gap: 8, textAlign: "left", border: `1px solid ${t.line}`, background: t.raised, color: t.ink, borderRadius: 10, padding: "8px 10px", font: "inherit", fontSize: 12, cursor: "pointer" }}>
                  <Ico c={t.accent} size={12}><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4L15 12l-3-3 2.7-2.7z" /></Ico>
                  <span style={{ flex: 1 }}>Search &quot;{q || "everything"}&quot; without type: {type}</span>
                  <span style={{ color: t.accent, fontWeight: 700, fontSize: 11 }}>{countIf({ type: "any" })} result{countIf({ type: "any" }) === 1 ? "" : "s"}</span>
                </button>
              )}
              {status !== "any" && (
                <button onClick={() => setStatus("any")} style={{ display: "flex", alignItems: "center", gap: 8, textAlign: "left", border: `1px solid ${t.line}`, background: t.raised, color: t.ink, borderRadius: 10, padding: "8px 10px", font: "inherit", fontSize: 12, cursor: "pointer" }}>
                  <Ico c={t.accent} size={12}><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4L15 12l-3-3 2.7-2.7z" /></Ico>
                  <span style={{ flex: 1 }}>Search &quot;{q || "everything"}&quot; without status: {status}</span>
                  <span style={{ color: t.accent, fontWeight: 700, fontSize: 11 }}>{countIf({ status: "any" })} result{countIf({ status: "any" }) === 1 ? "" : "s"}</span>
                </button>
              )}
              {owner !== "any" && (
                <button onClick={() => setOwner("any")} style={{ display: "flex", alignItems: "center", gap: 8, textAlign: "left", border: `1px solid ${t.line}`, background: t.raised, color: t.ink, borderRadius: 10, padding: "8px 10px", font: "inherit", fontSize: 12, cursor: "pointer" }}>
                  <Ico c={t.accent} size={12}><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4L15 12l-3-3 2.7-2.7z" /></Ico>
                  <span style={{ flex: 1 }}>Search without owner: {owner}</span>
                  <span style={{ color: t.accent, fontWeight: 700, fontSize: 11 }}>{countIf({ owner: "any" })} result{countIf({ owner: "any" }) === 1 ? "" : "s"}</span>
                </button>
              )}
            </div>
          </>
        )}

        <button
          onClick={clear}
          style={{ marginTop: 12, width: "100%", height: 36, borderRadius: 12, border: `1px solid ${t.lineStrong}`, background: t.accentSoft, color: t.accent, font: "inherit", fontSize: 12.5, fontWeight: 680, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
        >
          <Ico c={t.accent} size={13}><path d="M4 7h16" /><path d="M9 7V5h6v2" /><path d="M7 7l1 13h8l1-13" /></Ico>
          Clear everything
          <span style={{ marginLeft: 4, fontVariantNumeric: "tabular-nums" }}>{hidden}</span>
        </button>
      </div>
    </div>
  );
}
