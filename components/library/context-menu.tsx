"use client";

// Context Menu — single file, no dependencies besides React 18+.
// Copy this file into your app as components/context-menu.tsx and render <ContextMenu />.

import { useEffect, useRef, useState, type PointerEvent, type SVGProps } from "react";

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
const HINT = "Right-click, long-press or use the more button";

type Item = { id: string; label: string; shortcut: string; danger?: boolean; icon: string };

const ITEMS: Item[] = [
  { id: "open", label: "Open", shortcut: "⌘O", icon: "M4 6.5h6L11.5 8H20v10H4V6.5z" },
  { id: "rename", label: "Rename", shortcut: "F2", icon: "M4 16.5 5 13 15.5 2.5l3 3L8 16z" },
  { id: "duplicate", label: "Duplicate", shortcut: "⌘D", icon: "M8 8h11v11H8zM5 16V5h11" },
  { id: "share", label: "Share link", shortcut: "⌘⇧S", icon: "M8 12l8-6M8 12l8 6M7 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm14-6a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm0 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0z" },
  { id: "trash", label: "Move to trash", shortcut: "⌫", danger: true, icon: "M5 7h14M9 7V5h6v2M7 7l1 13h8l1-13" },
];

function Glyph({ d, ...rest }: SVGProps<SVGSVGElement> & { d: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...rest}>
      <path d={d} />
    </svg>
  );
}

export default function ContextMenu({
  theme = "dark",
  accent = { h: 17, s: 0.85, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const tone = (l: number) => `hsl(${accent.h} ${accent.s * 100}% ${l}%)`;
  const [name, setName] = useState("Q4 Strategy.key");
  const [star, setStar] = useState(true);
  const [menu, setMenu] = useState(false);
  const [hi, setHi] = useState(0);
  const [renaming, setRenaming] = useState(false);
  const [trashed, setTrashed] = useState(false);
  const [copies, setCopies] = useState(0);
  const [opened, setOpened] = useState(false);
  const [status, setStatus] = useState(HINT);
  const hold = useRef(0);
  const skip = useRef(false);
  const prior = useRef(name);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!opened) return;
    const id = window.setTimeout(() => setOpened(false), 900);
    return () => window.clearTimeout(id);
  }, [opened]);

  const openMenu = () => {
    if (trashed || renaming) return;
    setMenu(true);
    setHi(0);
    root.current?.focus();
  };

  const run = (id: string) => {
    setMenu(false);
    if (id === "open") {
      setOpened(true);
      setStatus(`Opened ${name}`);
    } else if (id === "rename") {
      prior.current = name;
      setRenaming(true);
      setStatus("Rename the file, then press Enter");
    } else if (id === "duplicate") {
      setCopies((n) => n + 1);
      setStatus(`Duplicated as ${name.replace(/\.key$/, "")} copy.key`);
    } else if (id === "share") {
      const link = `https://files.goodtree.app/${name.replace(/\s+/g, "-").toLowerCase()}`;
      navigator.clipboard?.writeText(link).catch(() => undefined);
      setStatus("Link copied");
    } else if (id === "trash") {
      setTrashed(true);
      setStatus("Moved to trash");
    }
  };

  const onStageDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || trashed) return;
    window.clearTimeout(hold.current);
    hold.current = window.setTimeout(() => {
      skip.current = true;
      openMenu();
      window.setTimeout(() => {
        skip.current = false;
      }, 350);
    }, 520);
  };

  const clearHold = () => window.clearTimeout(hold.current);

  return (
    <div
      ref={root}
      tabIndex={0}
      onKeyDown={(e) => {
        if (renaming) return;
        if (menu) {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setHi((i) => (i + 1) % ITEMS.length);
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setHi((i) => (i - 1 + ITEMS.length) % ITEMS.length);
          } else if (e.key === "Enter") {
            e.preventDefault();
            const item = ITEMS[hi];
            if (item) run(item.id);
          } else if (e.key === "Escape") {
            e.preventDefault();
            setMenu(false);
          }
          return;
        }
        if (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10")) {
          e.preventDefault();
          openMenu();
        }
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        openMenu();
      }}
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
        outline: "none",
      }}
    >
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M4 7h6l2 2h8v9H4V7z" />
          <path d="M4 11h16" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Files</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
          RIGHT-CLICK THE FILE
        </span>
      </div>

      <div
        onPointerDown={onStageDown}
        onPointerUp={clearHold}
        onPointerLeave={clearHold}
        onPointerCancel={clearHold}
        style={{
          position: "relative",
          marginTop: 12,
          height: 328,
          borderRadius: 14,
          border: `1px solid ${t.line}`,
          backgroundColor: t.sunken,
          backgroundImage: `radial-gradient(${t.lineStrong} 0.9px, transparent 0.9px)`,
          backgroundSize: "14px 14px",
          overflow: "hidden",
        }}
      >
        {trashed ? (
          <div style={{ height: "100%", display: "grid", placeItems: "center", color: t.muted, fontSize: 12 }}>
            Q4 Strategy is in the trash
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 28 }}>
            <button
              type="button"
              aria-label={`${name}, file`}
              onClick={() => {
                if (skip.current) {
                  skip.current = false;
                  return;
                }
              }}
              onContextMenu={(e) => {
                e.preventDefault();
                e.stopPropagation();
                openMenu();
              }}
              style={{
                width: 168,
                height: 96,
                borderRadius: 14,
                border: opened ? `1px solid ${t.accent}` : "0",
                cursor: "context-menu",
                background: `linear-gradient(160deg, ${tone(64)}, ${tone(46)} 55%, ${tone(36)})`,
                boxShadow: opened ? t.accentGlow : "0 10px 24px -16px rgba(0,0,0,0.8)",
                display: "grid",
                placeItems: "center",
                color: "#fff",
              }}
            >
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <rect x="3" y="4" width="18" height="13" rx="2" />
                <path d="M8 14v-3M12 14V8M16 14v-5" />
              </svg>
            </button>

            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 10, maxWidth: 230 }}>
              <button
                type="button"
                aria-pressed={star}
                aria-label={star ? "Unstar file" : "Star file"}
                onClick={() => setStar((v) => !v)}
                style={{ border: 0, background: "transparent", padding: 0, cursor: "pointer", display: "grid" }}
              >
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
                  <path
                    d="M6 1.1 7.35 4.15 10.7 4.5 8.15 6.7 8.9 10.05 6 8.4 3.1 10.05 3.85 6.7 1.3 4.5 4.65 4.15Z"
                    fill={star ? t.warn : "none"}
                    stroke={star ? t.warn : t.muted}
                    strokeWidth="1"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              {renaming ? (
                <input
                  autoFocus
                  value={name}
                  aria-label="File name"
                  onChange={(e) => setName(e.target.value)}
                  onBlur={() => {
                    if (!name.trim()) setName(prior.current);
                    setRenaming(false);
                    setStatus(HINT);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                    if (e.key === "Escape") {
                      setName(prior.current);
                      setRenaming(false);
                      setStatus(HINT);
                    }
                    e.stopPropagation();
                  }}
                  style={{
                    width: 150,
                    font: "inherit",
                    fontSize: 12,
                    fontWeight: 600,
                    color: t.ink,
                    background: t.bg,
                    border: `1px solid ${t.accent}`,
                    borderRadius: 6,
                    padding: "2px 6px",
                    outline: "none",
                    boxShadow: t.accentGlow,
                  }}
                />
              ) : (
                <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: "-0.01em" }}>{name}</span>
              )}
              <button
                type="button"
                aria-label="More actions"
                aria-haspopup="menu"
                aria-expanded={menu}
                onClick={(e) => {
                  e.stopPropagation();
                  if (menu) setMenu(false);
                  else openMenu();
                }}
                style={{
                  marginLeft: 2,
                  width: 22,
                  height: 22,
                  borderRadius: 6,
                  border: `1px solid ${menu ? t.accent : "transparent"}`,
                  background: menu ? t.accentSoft : "transparent",
                  color: t.ink2,
                  cursor: "pointer",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
                  <circle cx="2.5" cy="6" r="1" fill="currentColor" />
                  <circle cx="6" cy="6" r="1" fill="currentColor" />
                  <circle cx="9.5" cy="6" r="1" fill="currentColor" />
                </svg>
              </button>
            </div>
            {copies > 0 && (
              <div style={{ marginTop: 4, fontFamily: MONO, fontSize: 9, color: t.muted }}>
                {copies} {copies === 1 ? "copy" : "copies"}
              </div>
            )}
          </div>
        )}

        {menu && !trashed && (
          <div
            role="menu"
            style={{
              position: "absolute",
              left: "50%",
              top: 168,
              transform: "translateX(-50%)",
              width: 228,
              padding: 4,
              borderRadius: 12,
              background: t.dark ? "#1e1e1e" : "#ffffff",
              border: `1px solid ${t.lineStrong}`,
              boxShadow: t.dark ? "0 16px 40px -20px rgba(0,0,0,0.9)" : "0 12px 28px -18px rgba(0,0,0,0.35)",
              zIndex: 2,
            }}
          >
            {ITEMS.map((item, i) => (
              <div key={item.id}>
                {item.danger && <div style={{ height: 1, margin: "4px 6px", background: t.line }} />}
                <button
                  type="button"
                  role="menuitem"
                  onMouseEnter={() => setHi(i)}
                  onClick={() => run(item.id)}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    border: 0,
                    borderRadius: 7,
                    padding: "5px 8px",
                    cursor: "pointer",
                    font: "inherit",
                    fontSize: 12,
                    textAlign: "left",
                    color: item.danger ? t.bad : t.ink,
                    background: hi === i ? (item.danger ? "rgba(242,112,95,0.12)" : t.accentSoft) : "transparent",
                  }}
                >
                  <Glyph d={item.icon} />
                  <span style={{ fontWeight: 550 }}>{item.label}</span>
                  <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9.5, color: t.muted }}>{item.shortcut}</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ marginTop: 10, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, minHeight: 16 }}>
        <span style={{ fontSize: 10, color: status === HINT ? t.muted : t.ink2, textAlign: "center" }}>{status}</span>
        {trashed && (
          <button
            type="button"
            onClick={() => {
              setTrashed(false);
              setStatus(HINT);
            }}
            style={{
              border: 0,
              borderRadius: 6,
              padding: "3px 8px",
              font: "inherit",
              fontSize: 10.5,
              fontWeight: 600,
              cursor: "pointer",
              background: t.accent,
              color: t.dark ? "#141414" : "#ffffff",
            }}
          >
            Undo
          </button>
        )}
      </div>
    </div>
  );
}
