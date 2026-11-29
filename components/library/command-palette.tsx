"use client";

// Command Palette — single file, no dependencies besides React 18+.
// Copy this file into your app as components/command-palette.tsx and render <CommandPalette />.

import { useMemo, useState, type KeyboardEvent as KE, type ReactNode } from "react";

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

type Item = { id: string; group: "Recent" | "Actions"; label: string; keys?: string[]; icon: IconName; nest?: boolean };

const ROOT: Item[] = [
  { id: "dash", group: "Recent", label: "Go to dashboard", keys: ["G", "D"], icon: "grid" },
  { id: "widget", group: "Actions", label: "Create new widget", keys: ["N"], icon: "plus" },
  { id: "invite", group: "Actions", label: "Invite teammate", keys: ["I"], icon: "user" },
  { id: "theme", group: "Actions", label: "Change theme", icon: "moon", nest: true },
  { id: "deploy", group: "Actions", label: "Deploy to production", icon: "rocket" },
  { id: "settings", group: "Actions", label: "Open settings", keys: [","], icon: "gear" },
  { id: "files", group: "Actions", label: "Search files", keys: ["F"], icon: "file" },
  { id: "side", group: "Actions", label: "Toggle sidebar", keys: ["\\"], icon: "side" },
  { id: "project", group: "Actions", label: "New project", keys: ["P"], icon: "folder" },
  { id: "out", group: "Actions", label: "Sign out", icon: "out" },
];

const THEMES = [
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
  { id: "system", label: "System" },
];

type IconName = "grid" | "plus" | "user" | "moon" | "rocket" | "gear" | "file" | "side" | "folder" | "out" | "check";

function fuzzy(q: string, label: string) {
  const n = q.toLowerCase().replace(/\s/g, "");
  if (!n) return [] as number[];
  const s = label.toLowerCase();
  const idx: number[] = [];
  let j = 0;
  for (let i = 0; i < s.length && j < n.length; i++) {
    if (s[i] === n[j]) {
      idx.push(i);
      j++;
    }
  }
  return j === n.length ? idx : null;
}

export default function CommandPalette({
  theme = "dark",
  accent = { h: 221, s: 0.56, v: 0.8 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const [look, setLook] = useState<"light" | "dark">(theme);
  const view = kit(look, accent);
  const [q, setQ] = useState("");
  const [page, setPage] = useState<"root" | "theme">("root");
  const [cursor, setCursor] = useState(0);
  const [flash, setFlash] = useState("");
  const [picked, setPicked] = useState(theme === "light" ? "light" : "dark");

  const rows = useMemo(() => {
    if (page === "theme") {
      return THEMES.map((th) => ({ id: th.id, label: th.label, group: "Theme" as const, hit: fuzzy(q, th.label) })).filter((r) => r.hit);
    }
    return ROOT.map((item) => ({ ...item, hit: fuzzy(q, item.label) })).filter((r) => r.hit);
  }, [page, q]);

  const safe = rows.length ? Math.min(cursor, rows.length - 1) : 0;

  const ping = (msg: string) => {
    setFlash(msg);
    window.setTimeout(() => setFlash(""), 1400);
  };

  const run = (index: number) => {
    const row = rows[index];
    if (!row) return;
    if (page === "root" && row.id === "theme") {
      setPage("theme");
      setQ("");
      setCursor(0);
      return;
    }
    if (page === "theme") {
      const id = row.id as "light" | "dark" | "system";
      setPicked(id);
      const next = id === "system" ? theme : id;
      setLook(next);
      ping(`Theme set to ${row.label.toLowerCase()}`);
      setPage("root");
      setCursor(0);
      return;
    }
    const messages: Record<string, string> = {
      dash: "Opening dashboard",
      widget: "New widget drafted",
      invite: "Invite ready to send",
      deploy: "Deploy queued",
      settings: "Settings opened",
      files: "File search focused",
      side: "Sidebar toggled",
      project: "Project created",
      out: "Signed out",
    };
    ping(messages[row.id] ?? "Done");
  };

  const onKey = (e: KE<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setCursor((c) => Math.min(rows.length - 1, c + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setCursor((c) => Math.max(0, c - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(safe);
    } else if (e.key === "Escape") {
      if (q) setQ("");
      else if (page === "theme") setPage("root");
    } else if (e.key === "ArrowRight" && page === "root" && rows[safe]?.id === "theme") {
      setPage("theme");
      setQ("");
      setCursor(0);
    }
  };

  const groups = page === "theme" ? ["Theme"] : ["Recent", "Actions"];

  return (
    <div
      style={{
        width: 360,
        background: view.bg,
        border: `1px solid ${view.line}`,
        borderRadius: 20,
        padding: 14,
        color: view.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
        position: "relative",
        overflow: "hidden",
        boxShadow: view.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
      }}
    >
      {view.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(120% 70% at 50% 120%, hsl(${accent.h} ${accent.s * 100}% 46% / 0.16), transparent 55%)` }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8, background: view.sunken, border: `1px solid ${view.line}`, borderRadius: 10, padding: "8px 10px" }}>
        {page === "theme" ? (
          <button type="button" aria-label="Back" onClick={() => { setPage("root"); setCursor(0); }} style={{ border: 0, background: "transparent", color: view.ink2, cursor: "pointer", padding: 0, font: "inherit" }}>
            ‹
          </button>
        ) : (
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={view.muted} strokeWidth="2" aria-hidden>
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
        )}
        <input
          aria-label={page === "theme" ? "Filter themes" : "Type a command or search"}
          value={q}
          placeholder={page === "theme" ? "Theme" : "Type a command or search..."}
          onChange={(e) => {
            setQ(e.target.value);
            setCursor(0);
          }}
          onKeyDown={onKey}
          style={{ flex: 1, border: 0, outline: "none", background: "transparent", color: view.ink, font: "inherit", fontSize: 13 }}
        />
        <kbd style={kbd(view)}>esc</kbd>
      </div>

      <div style={{ position: "relative", marginTop: 8, minHeight: 196 }}>
        {rows.length === 0 && <div style={{ padding: 16, textAlign: "center", color: view.muted, fontSize: 12 }}>No matching commands</div>}
        {groups.map((g) => {
          const list = rows.filter((r) => ("group" in r ? r.group : "Theme") === g);
          if (!list.length) return null;
          return (
            <div key={g}>
              <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: view.muted, padding: "8px 8px 4px" }}>{g.toUpperCase()}</div>
              {list.map((row) => {
                const i = rows.findIndex((item) => item.id === row.id);
                const active = i === safe;
                return (
                  <button
                    key={row.id}
                    type="button"
                    onMouseEnter={() => setCursor(i)}
                    onClick={() => run(i)}
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      textAlign: "left",
                      border: 0,
                      borderRadius: 8,
                      padding: "7px 8px",
                      cursor: "pointer",
                      font: "inherit",
                      fontSize: 13,
                      color: view.ink,
                      background: active ? (view.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)") : "transparent",
                      boxShadow: active ? `inset 2px 0 0 ${view.accent}` : "none",
                    }}
                  >
                    <Glyph name={page === "theme" ? "check" : (row as Item).icon} active={page === "theme" ? picked === row.id : active} color={active || (page === "theme" && picked === row.id) ? view.accent : view.ink2} />
                    <span style={{ flex: 1 }}>
                      <Mark label={row.label} hit={row.hit ?? []} color={view.accent} />
                    </span>
                    {page === "root" && (row as Item).nest && <span style={{ color: view.muted }}>›</span>}
                    {page === "root" && (row as Item).keys?.map((k) => (
                      <kbd key={k} style={kbd(view)}>{k}</kbd>
                    ))}
                    {page === "theme" && picked === row.id && <span style={{ color: view.accent, fontSize: 12 }}>✓</span>}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 6, marginTop: 8, paddingTop: 8, borderTop: `1px solid ${view.line}`, fontSize: 10, color: view.muted }}>
        {flash ? (
          <span style={{ color: view.accent, fontWeight: 650 }}>{flash}</span>
        ) : (
          <>
            <kbd style={kbd(view)}>↑</kbd>
            <kbd style={kbd(view)}>↓</kbd>
            move
            <kbd style={kbd(view)}>↵</kbd>
            run
            <kbd style={kbd(view)}>esc</kbd>
            close
          </>
        )}
        <span style={{ marginLeft: "auto", fontFamily: MONO }}>{rows.length} results</span>
      </div>
    </div>
  );
}

function kbd(t: ReturnType<typeof kit>) {
  return {
    fontFamily: MONO,
    fontSize: 9,
    color: t.ink2,
    background: t.raised,
    border: `1px solid ${t.line}`,
    borderRadius: 4,
    padding: "1px 4px",
    minWidth: 14,
    textAlign: "center" as const,
  };
}

function Mark({ label, hit, color }: { label: string; hit: number[]; color: string }) {
  const set = new Set(hit);
  return (
    <>
      {label.split("").map((ch, i) => (
        <span key={i} style={set.has(i) ? { color, fontWeight: 750 } : undefined}>{ch}</span>
      ))}
    </>
  );
}

function Glyph({ name, color }: { name: IconName; active: boolean; color: string }) {
  const common = { width: 14, height: 14, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const paths: Record<IconName, ReactNode> = {
    grid: <><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    user: <><circle cx="12" cy="8" r="3" /><path d="M5 19c1.5-3 4-4.5 7-4.5S17.5 16 19 19" /></>,
    moon: <path d="M16 4a7 7 0 1 0 4 12 8 8 0 1 1-4-12Z" />,
    rocket: <><path d="M12 19s7-3 7-10-4-7-7-7-7 0-7 7 7 10 7 10Z" /><path d="M9 14c-2 1-3 3-3 3s2-1 3-3M12 11h.01" /></>,
    gear: <><circle cx="12" cy="12" r="3" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" /></>,
    file: <path d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" />,
    side: <><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M9 4v16" /></>,
    folder: <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />,
    out: <><path d="M10 7V5a2 2 0 0 1 2-2h7v18h-7a2 2 0 0 1-2-2v-2" /><path d="M4 12h11M12 8l4 4-4 4" /></>,
    check: <path d="m5 12 5 5L20 7" />,
  };
  return <svg {...common} aria-hidden>{paths[name]}</svg>;
}
