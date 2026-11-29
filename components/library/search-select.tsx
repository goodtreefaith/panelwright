"use client";

// Search Select — single file, no dependencies besides React 18+.
// Copy this file into your app as components/search-select.tsx and render <SearchSelect />.

import { useState } from "react";

const THEME = {
  light: {
    bg: "#ffffff", panel: "#f2f5f6", ink: "#0d1417", ink2: "#39474d",
    muted: "#5f6d73", line: "#dbe2e5", accent: "#0a6c86", ok: "#1b7f4c",
    warn: "#9a6200", bad: "#b8322a",
  },
  dark: {
    bg: "#111517", panel: "#182023", ink: "#ecf1f3", ink2: "#b6c3c8",
    muted: "#869399", line: "#263136", accent: "#56c3dc", ok: "#4fcf95",
    warn: "#e3ae4c", bad: "#f07a6c",
  },
};

const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

type Kind = "person" | "folder" | "file" | "channel";
type Option = { id: string; label: string; sub: string; kind: Kind };

const OPTIONS: Option[] = [
  { id: "1", label: "Design system", sub: "Folder · 48 files", kind: "folder" },
  { id: "2", label: "Desmond Park", sub: "Product designer", kind: "person" },
  { id: "3", label: "Design review notes", sub: "Doc · edited 2h ago", kind: "file" },
  { id: "4", label: "#design-crit", sub: "Channel · 126 members", kind: "channel" },
  { id: "5", label: "Deployment checklist", sub: "Doc · edited yesterday", kind: "file" },
  { id: "6", label: "Dara Nwosu", sub: "Engineering manager", kind: "person" },
  { id: "7", label: "Desktop app roadmap", sub: "Folder · 12 files", kind: "folder" },
  { id: "8", label: "#deploys", sub: "Channel · 64 members", kind: "channel" },
];

function KindIcon({ kind, color }: { kind: Kind; color: string }) {
  const p = { fill: "none", stroke: color, strokeWidth: 1.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      {kind === "person" && (<><circle cx="8" cy="5.5" r="2.5" {...p} /><path d="M3 13.5c.6-2.4 2.5-3.6 5-3.6s4.4 1.2 5 3.6" {...p} /></>)}
      {kind === "folder" && <path d="M2 4.5a1 1 0 0 1 1-1h3l1.5 1.5H13a1 1 0 0 1 1 1V12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1z" {...p} />}
      {kind === "file" && (<><path d="M4 2h5l3 3v8.5a.5.5 0 0 1-.5.5h-7a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5z" {...p} /><path d="M9 2v3h3" {...p} /></>)}
      {kind === "channel" && <path d="M6.5 2.5 5 13.5M11 2.5 9.5 13.5M3 5.8h10.5M2.5 10h10.5" {...p} />}
    </svg>
  );
}

function Highlight({ text, q, hit, base }: { text: string; q: string; hit: string; base: string }) {
  const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (i < 0) return <span style={{ color: base }}>{text}</span>;
  return (
    <span style={{ color: base }}>
      {text.slice(0, i)}
      <span style={{ color: hit, fontWeight: 600 }}>{text.slice(i, i + q.length)}</span>
      {text.slice(i + q.length)}
    </span>
  );
}

export default function SearchSelect({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [query, setQuery] = useState("des");
  const [open, setOpen] = useState(true);
  const [active, setActive] = useState(0);
  const [picked, setPicked] = useState<Option | null>(null);

  const results = OPTIONS.filter((o) => o.label.toLowerCase().includes(query.trim().toLowerCase()));
  const safeActive = Math.min(active, Math.max(0, results.length - 1));

  const choose = (o: Option) => {
    setPicked(o);
    setQuery(o.label);
    setOpen(false);
  };

  return (
    <div
      style={{
        width: 330,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
        minHeight: 338,
      }}
    >
      <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>
        Link to…
      </div>

      <div style={{ position: "relative", marginTop: 8 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            height: 40,
            padding: "0 10px",
            borderRadius: 10,
            border: `1.5px solid ${open ? t.accent : t.line}`,
            background: t.bg,
            boxShadow: open ? `0 0 0 3px ${t.panel}` : "none",
            boxSizing: "border-box",
          }}
        >
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke={t.muted} strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
            <circle cx="7" cy="7" r="4.5" />
            <path d="M10.5 10.5 14 14" />
          </svg>
          <input
            role="combobox"
            aria-expanded={open}
            aria-controls="ss-list"
            aria-label="Search people, files and channels"
            value={query}
            placeholder="Search people, files, channels"
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
              setActive(0);
              setPicked(null);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setOpen(true);
                setActive((a) => Math.min(results.length - 1, a + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(0, a - 1));
              } else if (e.key === "Enter" && open && results[safeActive]) {
                e.preventDefault();
                choose(results[safeActive]);
              } else if (e.key === "Escape") {
                setOpen(false);
              }
            }}
            style={{ flex: 1, minWidth: 0, border: "none", outline: "none", background: "transparent", color: t.ink, fontSize: 13, fontFamily: "inherit" }}
          />
          {query && (
            <button
              aria-label="Clear search"
              onClick={() => {
                setQuery("");
                setPicked(null);
                setOpen(true);
              }}
              style={{ border: "none", background: t.panel, color: t.muted, width: 18, height: 18, borderRadius: 4, cursor: "pointer", padding: 0, display: "grid", placeItems: "center" }}
            >
              <svg width="9" height="9" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M4 4 L12 12 M12 4 L4 12" />
              </svg>
            </button>
          )}
          <span style={{ fontSize: 9.5, fontFamily: MONO, color: t.muted, border: `1px solid ${t.line}`, borderRadius: 4, padding: "1px 5px" }}>⌘K</span>
        </div>

        {open && (
          <div
            id="ss-list"
            role="listbox"
            style={{
              marginTop: 6,
              border: `1px solid ${t.line}`,
              borderRadius: 10,
              background: t.bg,
              boxShadow: "0 8px 24px rgba(0,0,0,.10)",
              overflow: "hidden",
            }}
          >
            {results.length === 0 ? (
              <div style={{ padding: "18px 12px", textAlign: "center", fontSize: 12, color: t.muted }}>
                No matches for “{query}”
              </div>
            ) : (
              results.map((o, i) => {
                const on = i === safeActive;
                return (
                  <div
                    key={o.id}
                    role="option"
                    aria-selected={on}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => choose(o)}
                    style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", cursor: "pointer", background: on ? t.panel : "transparent" }}
                  >
                    <span style={{ width: 28, height: 28, borderRadius: 7, background: on ? t.bg : t.panel, border: `1px solid ${t.line}`, display: "grid", placeItems: "center", flexShrink: 0 }}>
                      <KindIcon kind={o.kind} color={on ? t.accent : t.muted} />
                    </span>
                    <span style={{ minWidth: 0, flex: 1 }}>
                      <span style={{ display: "block", fontSize: 12.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        <Highlight text={o.label} q={query.trim()} hit={t.accent} base={t.ink} />
                      </span>
                      <span style={{ display: "block", fontSize: 10.5, color: t.muted }}>{o.sub}</span>
                    </span>
                    {on && <span style={{ fontSize: 10, fontFamily: MONO, color: t.muted }}>↵</span>}
                  </div>
                );
              })
            )}
            <div style={{ display: "flex", gap: 12, padding: "6px 12px", borderTop: `1px solid ${t.line}`, fontSize: 9.5, fontFamily: MONO, color: t.muted }}>
              <span>↑↓ navigate</span>
              <span>↵ select</span>
              <span style={{ marginLeft: "auto" }}>esc close</span>
            </div>
          </div>
        )}
      </div>

      {picked && !open && (
        <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 8, fontSize: 11.5, color: t.ink2 }}>
          <KindIcon kind={picked.kind} color={t.ok} />
          Linked to <b style={{ fontWeight: 600 }}>{picked.label}</b>
        </div>
      )}
    </div>
  );
}
