"use client";

// Pagination — single file, no dependencies besides React 18+.
// Copy this file into your app as components/pagination.tsx and render <Pagination />.

import { useEffect, useState, type ReactNode } from "react";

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

const TOTAL = 247;
const SIZES = [5, 10, 25] as const;
const NAMES = [
  "Globex Labs", "Initech Co", "Umbrella Group", "Hooll Inc", "Stark Labs",
  "Aperture Science", "Hooli", "Pied Piper", "Massive Dynamic", "Wonka Industries",
  "Acme Corp", "Soylent Co", "Vandelay Imports", "Wayne Labs", "Oscorp",
  "Cyberdyne", "Tyrell Corp", "Nakatomi Trading", "Prestige Worldwide", "Dunder Mifflin",
  "Sterling Cooper", "Bluth Company", "Los Pollos", "InGen", "Soyuz Freight",
  "Northwind", "Harbor & Co", "Cedar Works", "Lumen Field", "Atlas Retail",
];

type Status = "paid" | "due" | "overdue";
const CYCLE: Status[] = ["paid", "due", "paid", "overdue", "paid"];

function invoice(i: number) {
  return {
    id: i + 1,
    name: NAMES[i % NAMES.length],
    status: CYCLE[i % CYCLE.length],
    cents: 23750 + i * 13750,
  };
}

function pageList(cur: number, total: number): Array<number | "gap"> {
  if (total <= 6) return Array.from({ length: total }, (_, i) => i + 1);
  if (cur <= 4) return [1, 2, 3, 4, "gap", total];
  if (cur >= total - 3) return [1, "gap", total - 3, total - 2, total - 1, total];
  return [1, "gap", cur - 1, cur, cur + 1, "gap", total];
}

const money = (cents: number) =>
  (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });

export default function Pagination({
  theme = "dark",
  accent = { h: 149, s: 0.77, v: 0.86 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const on = t.dark ? "#141414" : "#ffffff";
  const [page, setPage] = useState(1);
  const [size, setSize] = useState<(typeof SIZES)[number]>(5);
  const [goto, setGoto] = useState("1");
  const [rowsOpen, setRowsOpen] = useState(false);

  const pageCount = Math.max(1, Math.ceil(TOTAL / (size || 1)));
  const safe = Math.min(page, pageCount);
  const start = (safe - 1) * size;
  const rows = Array.from({ length: Math.min(size, TOTAL - start) }, (_, i) => invoice(start + i));
  const from = start + 1;
  const to = start + rows.length;

  useEffect(() => {
    if (!rowsOpen) return;
    const close = () => setRowsOpen(false);
    window.addEventListener("pointerdown", close);
    return () => window.removeEventListener("pointerdown", close);
  }, [rowsOpen]);

  const go = (p: number) => {
    const n = Math.min(pageCount, Math.max(1, p));
    setPage(n);
    setGoto(String(n));
  };

  const tone: Record<Status, { label: string; color: string }> = {
    paid: { label: "Paid", color: t.ok },
    due: { label: "Due", color: t.warn },
    overdue: { label: "Overdue", color: t.bad },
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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 84, background: `radial-gradient(80% 100% at 50% 120%, ${t.accent}26, transparent 70%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" />
          <path d="M14 3v5h5M8 13h8M8 17h5" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Invoices</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.08em", color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          {from}–{to} OF {TOTAL}
        </span>
      </div>

      <div style={{ position: "relative", marginTop: 8 }}>
        {rows.map((row) => {
          const s = tone[row.status];
          return (
            <div
              key={row.id}
              style={{
                display: "grid",
                gridTemplateColumns: "32px 1fr auto auto",
                gap: 8,
                alignItems: "center",
                padding: "8px 0",
                borderTop: `1px solid ${t.line}`,
              }}
            >
              <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>#{row.id}</span>
              <span style={{ fontSize: 12.5, fontWeight: 560, letterSpacing: "-0.01em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{row.name}</span>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 650,
                  color: s.color,
                  background: `${s.color}22`,
                  borderRadius: 6,
                  padding: "2px 7px",
                }}
              >
                {s.label}
              </span>
              <span style={{ fontFamily: MONO, fontSize: 12, fontVariantNumeric: "tabular-nums", textAlign: "right" }}>{money(row.cents)}</span>
            </div>
          );
        })}
      </div>

      <div
        style={{
          position: "relative",
          marginTop: 12,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 2,
          padding: 4,
          borderRadius: 999,
          background: t.sunken,
          border: `1px solid ${t.line}`,
        }}
      >
        <PagerBtn label="Previous page" disabled={safe <= 1} onClick={() => go(safe - 1)} color={t.ink2}>
          <Chevron dir="left" />
        </PagerBtn>
        {pageList(safe, pageCount).map((item, i) =>
          item === "gap" ? (
            <span key={`g${i}`} style={{ width: 16, textAlign: "center", color: t.muted, fontSize: 12 }}>
              …
            </span>
          ) : (
            <button
              key={item}
              aria-label={`Page ${item}`}
              aria-current={item === safe ? "page" : undefined}
              onClick={() => go(item)}
              style={{
                width: 26,
                height: 26,
                borderRadius: 999,
                border: 0,
                padding: 0,
                cursor: "pointer",
                fontFamily: MONO,
                fontSize: 11,
                fontWeight: 650,
                fontVariantNumeric: "tabular-nums",
                background: item === safe ? t.accent : "transparent",
                color: item === safe ? on : t.ink2,
                boxShadow: item === safe ? t.accentGlow : "none",
              }}
            >
              {item}
            </button>
          ),
        )}
        <PagerBtn label="Next page" disabled={safe >= pageCount} onClick={() => go(safe + 1)} color={t.ink2}>
          <Chevron dir="right" />
        </PagerBtn>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8, marginTop: 10, fontSize: 11.5, color: t.muted }}>
        <span>Rows</span>
        <div style={{ position: "relative" }} onPointerDown={(e) => e.stopPropagation()}>
          <button
            aria-haspopup="listbox"
            aria-expanded={rowsOpen}
            onClick={() => setRowsOpen((v) => !v)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 4,
              height: 24,
              padding: "0 8px",
              borderRadius: 7,
              border: `1px solid ${t.line}`,
              background: t.raised,
              color: t.ink,
              font: "inherit",
              fontFamily: MONO,
              fontSize: 11,
              cursor: "pointer",
            }}
          >
            {size}
            <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden>
              <path d="M1.5 3 L4 5.5 L6.5 3" fill="none" stroke={t.muted} strokeWidth="1.2" strokeLinecap="round" />
            </svg>
          </button>
          {rowsOpen && (
            <div
              role="listbox"
              aria-label="Rows per page"
              style={{
                position: "absolute",
                left: 0,
                bottom: 28,
                zIndex: 2,
                minWidth: 56,
                padding: 4,
                borderRadius: 8,
                background: t.raised,
                border: `1px solid ${t.lineStrong}`,
                boxShadow: "0 10px 24px rgba(0,0,0,.35)",
              }}
            >
              {SIZES.map((n) => (
                <button
                  key={n}
                  role="option"
                  aria-selected={n === size}
                  onClick={() => {
                    const count = Math.max(1, Math.ceil(TOTAL / n));
                    const next = Math.min(safe, count);
                    setSize(n);
                    setPage(next);
                    setGoto(String(next));
                    setRowsOpen(false);
                  }}
                  style={{
                    display: "block",
                    width: "100%",
                    border: 0,
                    borderRadius: 5,
                    background: n === size ? t.accentSoft : "transparent",
                    color: n === size ? t.accent : t.ink,
                    font: "inherit",
                    fontFamily: MONO,
                    fontSize: 11,
                    padding: "4px 8px",
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                >
                  {n}
                </button>
              ))}
            </div>
          )}
        </div>
        <span style={{ marginLeft: "auto" }}>Go to</span>
        <input
          aria-label="Go to page"
          inputMode="numeric"
          value={goto}
          onChange={(e) => {
            const raw = e.target.value.replace(/\D/g, "").slice(0, 3);
            setGoto(raw);
            const n = Number(raw);
            if (raw !== "" && n >= 1 && n <= pageCount) {
              setPage(n);
            }
          }}
          onBlur={() => {
            const n = Number(goto);
            if (!(n >= 1 && n <= pageCount)) setGoto(String(safe));
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              const n = Number(goto);
              if (n >= 1 && n <= pageCount) go(n);
              else setGoto(String(safe));
            }
          }}
          style={{
            width: 36,
            height: 24,
            boxSizing: "border-box",
            borderRadius: 7,
            border: `1px solid ${t.line}`,
            background: t.raised,
            color: t.ink,
            textAlign: "center",
            fontFamily: MONO,
            fontSize: 11,
            fontVariantNumeric: "tabular-nums",
            outline: "none",
          }}
        />
        <span style={{ fontFamily: MONO, fontSize: 10, fontVariantNumeric: "tabular-nums" }}>of {pageCount}</span>
      </div>
    </div>
  );
}

function PagerBtn({
  label,
  disabled,
  onClick,
  color,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  color: string;
  children: ReactNode;
}) {
  return (
    <button
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      style={{
        width: 26,
        height: 26,
        border: 0,
        borderRadius: 999,
        background: "transparent",
        color,
        opacity: disabled ? 0.35 : 1,
        cursor: disabled ? "default" : "pointer",
        display: "grid",
        placeItems: "center",
        padding: 0,
      }}
    >
      {children}
    </button>
  );
}

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
      <path
        d={dir === "left" ? "M7.5 2.5 L4 6 L7.5 9.5" : "M4.5 2.5 L8 6 L4.5 9.5"}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
