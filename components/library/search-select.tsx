"use client";

// Search Select — single file, no dependencies besides React 18+.
// Copy this file into your app as components/search-select.tsx and render <SearchSelect />.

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

const PEOPLE = [
  { id: "mc", name: "Maya Chen", role: "Design", initials: "MC" },
  { id: "sr", name: "Sofia Reyes", role: "Engineering", initials: "SR" },
  { id: "jh", name: "Jonah Hale", role: "Engineering", initials: "JH" },
  { id: "ps", name: "Priya Shah", role: "Product", initials: "PS" },
  { id: "lp", name: "Leo Park", role: "Marketing", initials: "LP" },
  { id: "an", name: "Amira Nour", role: "Support", initials: "AN" },
];

export default function SearchSelect({
  theme = "dark",
  accent = { h: 342, s: 0.73, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const shade = (l: number) => `hsl(${accent.h} ${accent.s * 100}% ${l}%)`;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<string[]>(["mc", "sr"]);

  const selected = PEOPLE.filter((p) => picked.includes(p.id));
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PEOPLE.filter((p) => !q || p.name.toLowerCase().includes(q) || p.role.toLowerCase().includes(q));
  }, [query]);

  const summary =
    selected.length === 0 ? "Select teammates" : selected.length === 1 ? selected[0].name : `${selected[0].name.split(" ")[0]} and ${selected.length - 1} more`;

  const toggle = (id: string) => {
    setPicked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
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
        position: "relative",
        overflow: "hidden",
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
      }}
    >
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 90% at 50% 120%, ${t.accent}22, transparent 55%)`, pointerEvents: "none" }} />
      )}
      {open && (
        <button type="button" aria-label="Close assignees" onClick={() => setOpen(false)} style={{ position: "absolute", inset: 0, border: 0, background: "transparent", cursor: "default", zIndex: 1 }} />
      )}

      <div style={{ position: "relative", zIndex: 2, display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <circle cx="9" cy="8" r="3" />
          <path d="M3.5 19c.6-2.6 2.8-4 5.5-4s4.9 1.4 5.5 4" />
          <circle cx="17" cy="9" r="2.2" />
          <path d="M16.2 15c1.8.3 3.2 1.4 3.8 3.2" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Assignees</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>
          {picked.length} SELECTED
        </span>
      </div>

      <button
        type="button"
        aria-label="Choose assignees"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        style={{
          position: "relative",
          zIndex: 2,
          marginTop: 12,
          width: "100%",
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "7px 10px",
          borderRadius: 12,
          border: `1px solid ${open ? t.accent : t.line}`,
          background: t.sunken,
          color: t.ink,
          font: "inherit",
          cursor: "pointer",
          textAlign: "left",
          boxShadow: open ? t.accentGlow : "none",
        }}
      >
        <span style={{ display: "flex", flex: "none" }}>
          {selected.slice(0, 3).map((p, i) => (
            <span
              key={p.id}
              style={{
                width: 22,
                height: 22,
                marginLeft: i === 0 ? 0 : -8,
                borderRadius: "50%",
                background: shade(64 - i * 8),
                color: "#fff",
                border: `2px solid ${t.sunken}`,
                display: "grid",
                placeItems: "center",
                fontSize: 8,
                fontWeight: 700,
                letterSpacing: "0.02em",
              }}
            >
              {p.initials}
            </span>
          ))}
        </span>
        <span style={{ flex: 1, fontSize: 13, color: selected.length ? t.ink : t.muted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {summary}
        </span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={t.muted} strokeWidth="2" strokeLinecap="round" aria-hidden style={{ transform: open ? "rotate(180deg)" : "none" }}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div style={{ position: "relative", zIndex: 2, marginTop: 8, borderRadius: 12, border: `1px solid ${t.line}`, background: t.bg, overflow: "hidden" }}>
          <input
            aria-label="Search teammates"
            value={query}
            autoFocus
            placeholder="Search teammates"
            onChange={(e) => setQuery(e.target.value)}
            style={{
              width: "100%",
              boxSizing: "border-box",
              border: 0,
              borderBottom: `1px solid ${t.line}`,
              background: "transparent",
              color: t.ink,
              font: "inherit",
              fontSize: 12.5,
              padding: "9px 10px",
              outline: "none",
            }}
          />
          <div role="listbox" aria-label="Teammates" aria-multiselectable>
            {shown.length === 0 && <div style={{ padding: "10px 12px", fontSize: 12, color: t.muted }}>No matches</div>}
            {shown.map((p) => {
              const on = picked.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  role="option"
                  aria-selected={on}
                  aria-label={`${on ? "Remove" : "Add"} ${p.name}`}
                  onClick={() => toggle(p.id)}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "8px 10px",
                    border: 0,
                    background: on ? t.accentSoft : "transparent",
                    color: t.ink,
                    font: "inherit",
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <span style={{ width: 24, height: 24, borderRadius: "50%", background: t.accent, color: "#fff", display: "grid", placeItems: "center", fontSize: 8.5, fontWeight: 700 }}>
                    {p.initials}
                  </span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: "block", fontSize: 12.5, fontWeight: 600 }}>{p.name}</span>
                    <span style={{ display: "block", fontSize: 10, color: t.muted }}>{p.role}</span>
                  </span>
                  <span style={{ width: 14, height: 14, borderRadius: 4, border: `1.5px solid ${on ? t.accent : t.lineStrong}`, background: on ? t.accent : "transparent", display: "grid", placeItems: "center" }}>
                    {on && (
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="3" aria-hidden>
                        <path d="m5 12 5 5L20 7" />
                      </svg>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div style={{ position: "relative", marginTop: 10, fontSize: 11, color: t.muted }}>Pick one or more teammates.</div>
    </div>
  );
}
