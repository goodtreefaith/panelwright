"use client";

// Command Palette — single file, no dependencies besides React 18+.
// Copy this file into your app as components/command-palette.tsx and render <CommandPalette />.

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

type Cmd = { id: string; group: string; label: string; keys: string[]; icon: string };

const ICONS: Record<string, string> = {
  plus: "M8 3v10M3 8h10",
  doc: "M4 2h5l3 3v9H4zM9 2v3h3",
  user: "M8 7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM3 14c.6-2.3 2.4-3.5 5-3.5s4.4 1.2 5 3.5",
  moon: "M12.5 9.5A5 5 0 0 1 6.5 3.5a5.5 5.5 0 1 0 6 6z",
  cog: "M8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4",
  out: "M6 2.5H3.5v11H6M10 5l3 3-3 3M13 8H6.5",
  search: "M7 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM10.8 10.8 14 14",
};

const COMMANDS: Cmd[] = [
  { id: "new-doc", group: "Create", label: "New document", keys: ["⌘", "N"], icon: "plus" },
  { id: "new-proj", group: "Create", label: "New project", keys: ["⌘", "⇧", "P"], icon: "plus" },
  { id: "open-recent", group: "Navigate", label: "Open recent file…", keys: ["⌘", "O"], icon: "doc" },
  { id: "goto-team", group: "Navigate", label: "Go to team directory", keys: ["G", "T"], icon: "user" },
  { id: "search", group: "Navigate", label: "Search workspace", keys: ["⌘", "K"], icon: "search" },
  { id: "dark", group: "Preferences", label: "Toggle dark mode", keys: ["⌘", "⇧", "L"], icon: "moon" },
  { id: "settings", group: "Preferences", label: "Open settings", keys: ["⌘", ","], icon: "cog" },
  { id: "signout", group: "Account", label: "Sign out", keys: ["⌘", "⇧", "Q"], icon: "out" },
];

export default function CommandPalette({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const [ran, setRan] = useState<string | null>(null);

  const list = COMMANDS.filter((c) => c.label.toLowerCase().includes(q.trim().toLowerCase()));
  const safe = Math.min(active, Math.max(0, list.length - 1));
  const groups = Array.from(new Set(list.map((c) => c.group)));

  const run = (c: Cmd) => setRan(c.label);

  return (
    <div
      style={{
        width: 360,
        background: t.panel,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          background: t.bg,
          border: `1px solid ${t.line}`,
          borderRadius: 12,
          overflow: "hidden",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "0 12px", height: 44, borderBottom: `1px solid ${t.line}` }}>
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke={t.muted} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={ICONS.search} />
          </svg>
          <input
            role="combobox"
            aria-expanded="true"
            aria-controls="cp-list"
            aria-label="Type a command or search"
            value={q}
            placeholder="Type a command or search…"
            onChange={(e) => {
              setQ(e.target.value);
              setActive(0);
              setRan(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(list.length - 1, a + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(0, a - 1));
              } else if (e.key === "Enter" && list[safe]) {
                e.preventDefault();
                run(list[safe]);
              }
            }}
            style={{ flex: 1, minWidth: 0, border: "none", outline: "none", background: "transparent", color: t.ink, fontSize: 13, fontFamily: "inherit" }}
          />
          <span style={{ fontSize: 9.5, fontFamily: MONO, color: t.muted, border: `1px solid ${t.line}`, borderRadius: 4, padding: "1px 5px" }}>esc</span>
        </div>

        <div id="cp-list" role="listbox" style={{ maxHeight: 268, overflow: "auto", padding: "4px 6px 6px" }}>
          {list.length === 0 && (
            <div style={{ padding: "26px 0", textAlign: "center", fontSize: 12, color: t.muted }}>No commands match “{q}”.</div>
          )}
          {groups.map((g) => (
            <div key={g}>
              <div style={{ padding: "8px 8px 4px", fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>{g}</div>
              {list
                .filter((c) => c.group === g)
                .map((c) => {
                  const on = list[safe] && list[safe].id === c.id;
                  return (
                    <div
                      key={c.id}
                      role="option"
                      aria-selected={on}
                      onMouseEnter={() => setActive(list.indexOf(c))}
                      onClick={() => run(c)}
                      style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 8px", borderRadius: 7, cursor: "pointer", background: on ? t.panel : "transparent" }}
                    >
                      <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke={on ? t.accent : t.muted} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d={ICONS[c.icon]} />
                      </svg>
                      <span style={{ flex: 1, fontSize: 12.5, color: c.id === "signout" ? t.bad : t.ink }}>{c.label}</span>
                      <span style={{ display: "flex", gap: 3 }}>
                        {c.keys.map((k, i) => (
                          <kbd
                            key={i}
                            style={{
                              minWidth: 18,
                              height: 18,
                              padding: "0 4px",
                              boxSizing: "border-box",
                              display: "grid",
                              placeItems: "center",
                              fontSize: 10,
                              fontFamily: MONO,
                              color: t.ink2,
                              background: on ? t.bg : t.panel,
                              border: `1px solid ${t.line}`,
                              borderRadius: 4,
                            }}
                          >
                            {k}
                          </kbd>
                        ))}
                      </span>
                    </div>
                  );
                })}
            </div>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "7px 12px", borderTop: `1px solid ${t.line}`, fontSize: 9.5, fontFamily: MONO, color: t.muted }}>
          <span>↑↓ move</span>
          <span>↵ run</span>
          <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 4, color: ran ? t.ok : t.muted, whiteSpace: "nowrap", overflow: "hidden", maxWidth: 160 }}>
            {ran && (
              <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}>
                <path d="M3 8.5 L6.5 12 L13 4.5" />
              </svg>
            )}
            <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{ran ? ran : `${list.length} commands`}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
