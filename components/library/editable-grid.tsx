"use client";

// Editable Grid — single file, no dependencies besides React 18+.
// Copy this file into your app as components/editable-grid.tsx and render <EditableGrid />.

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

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

type Field = "item" | "qty" | "price";
type Row = { id: string; item: string; qty: number; price: number };
type Focus = { id: string; field: Field };

const SEED: Row[] = [
  { id: "a", item: "Design system audit", qty: 1, price: 2400 },
  { id: "b", item: "Component build", qty: 24, price: 180 },
  { id: "c", item: "Docs and handoff", qty: 6, price: 150 },
];
const FIELDS: Field[] = ["item", "qty", "price"];

function money(n: number, digits: 0 | 2) {
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}
function lineDigits(n: number): 0 | 2 {
  return Math.abs(n - Math.round(n)) < 0.001 ? 0 : 2;
}

export default function EditableGrid({
  theme = "dark",
  accent = { h: 146, s: 0.73, v: 0.73 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const seq = useRef(4);
  const [rows, setRows] = useState<Row[]>(SEED);
  const [focus, setFocus] = useState<Focus>({ id: "b", field: "qty" });
  const [text, setText] = useState("24");
  const [taxText, setTaxText] = useState("8");
  const [tax, setTax] = useState(8);
  const rowsRef = useRef(rows);
  rowsRef.current = rows;

  useEffect(() => {
    const row = rowsRef.current.find((r) => r.id === focus.id);
    if (!row) return;
    if (focus.field === "item") setText(row.item);
    else if (focus.field === "qty") setText(String(row.qty));
    else setText(String(row.price));
  }, [focus]);

  const order = rows.flatMap((r) => FIELDS.map((field) => ({ id: r.id, field })));

  const move = (delta: number) => {
    const i = order.findIndex((o) => o.id === focus.id && o.field === focus.field);
    const next = order[(i + delta + order.length) % (order.length || 1)];
    if (next) setFocus(next);
  };

  const write = (value: string) => {
    setText(value);
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== focus.id) return r;
        if (focus.field === "item") return { ...r, item: value };
        const n = Number(value);
        if (value !== "" && !Number.isFinite(n)) return r;
        if (focus.field === "qty") return { ...r, qty: Math.max(0, Math.round(Number.isFinite(n) ? n : 0)) };
        return { ...r, price: Math.max(0, Number.isFinite(n) ? n : 0) };
      }),
    );
  };

  const onCellKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      move(e.shiftKey ? -1 : 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      move(1);
    }
  };

  const sub = Math.round(rows.reduce((a, r) => a + r.qty * r.price, 0) * 100) / 100;
  const taxDue = Math.round(sub * (tax / 100) * 100) / 100;
  const grand = Math.round((sub + taxDue) * 100) / 100;

  const addRow = () => {
    const id = `r${seq.current++}`;
    setRows((prev) => [...prev, { id, item: "New line", qty: 1, price: 100 }]);
    setFocus({ id, field: "item" });
  };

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
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <rect x="4" y="4" width="7" height="7" rx="1" />
          <rect x="13" y="4" width="7" height="7" rx="1" />
          <rect x="4" y="13" width="7" height="7" rx="1" />
          <rect x="13" y="13" width="7" height="7" rx="1" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Quote #1042</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.08em", color: t.muted }}>
          TYPE TO EDIT · TAB TO MOVE
        </span>
      </div>

      <div style={{ marginTop: 12, position: "relative" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 52px 78px 72px 18px", gap: 4, padding: "0 2px 6px", borderBottom: `1px solid ${t.line}` }}>
          {["ITEM", "QTY", "UNIT PRICE", "TOTAL", ""].map((h) => (
            <div key={h || "x"} style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.08em", color: t.muted, textAlign: h === "ITEM" || h === "" ? "left" : "right" }}>
              {h}
            </div>
          ))}
        </div>

        {rows.map((r) => {
          const total = Math.round(r.qty * r.price * 100) / 100;
          return (
            <div
              key={r.id}
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 52px 78px 72px 18px",
                gap: 4,
                alignItems: "center",
                minHeight: 34,
                borderBottom: `1px solid ${t.line}`,
              }}
            >
              <Cell t={t} active={focus.id === r.id && focus.field === "item"} align="left" onOpen={() => setFocus({ id: r.id, field: "item" })}>
                {focus.id === r.id && focus.field === "item" ? (
                  <input aria-label="Item" value={text} autoFocus onChange={(e) => write(e.target.value)} onKeyDown={onCellKey} onFocus={(e) => e.currentTarget.select()} style={inputStyle(t, "left")} />
                ) : (
                  r.item
                )}
              </Cell>
              <Cell t={t} active={focus.id === r.id && focus.field === "qty"} align="center" onOpen={() => setFocus({ id: r.id, field: "qty" })}>
                {focus.id === r.id && focus.field === "qty" ? (
                  <input aria-label="Quantity" inputMode="numeric" value={text} autoFocus onChange={(e) => write(e.target.value.replace(/[^\d]/g, ""))} onKeyDown={onCellKey} onFocus={(e) => e.currentTarget.select()} style={inputStyle(t, "center")} />
                ) : (
                  r.qty
                )}
              </Cell>
              <Cell t={t} active={focus.id === r.id && focus.field === "price"} align="right" onOpen={() => setFocus({ id: r.id, field: "price" })}>
                {focus.id === r.id && focus.field === "price" ? (
                  <input aria-label="Unit price" inputMode="decimal" value={text} autoFocus onChange={(e) => write(e.target.value.replace(/[^\d.]/g, ""))} onKeyDown={onCellKey} onFocus={(e) => e.currentTarget.select()} style={inputStyle(t, "right")} />
                ) : (
                  money(r.price, lineDigits(r.price))
                )}
              </Cell>
              <div style={{ textAlign: "right", fontFamily: MONO, fontSize: 11.5, fontWeight: 650, fontVariantNumeric: "tabular-nums" }}>
                {money(total, lineDigits(total))}
              </div>
              <button
                type="button"
                aria-label={`Remove ${r.item}`}
                onClick={() => {
                  setRows((prev) => prev.filter((row) => row.id !== r.id));
                  if (focus.id === r.id) {
                    const rest = rows.filter((row) => row.id !== r.id);
                    const nxt = rest[0];
                    if (nxt) setFocus({ id: nxt.id, field: "item" });
                  }
                }}
                style={{ border: 0, background: "transparent", color: t.muted, cursor: "pointer", font: "inherit", fontSize: 14, padding: 0, lineHeight: 1 }}
              >
                ×
              </button>
            </div>
          );
        })}

        {rows.length === 0 && (
          <div style={{ padding: "12px 2px", fontSize: 12, color: t.muted }}>No lines yet.</div>
        )}

        <button
          type="button"
          onClick={addRow}
          style={{
            marginTop: 10,
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            border: 0,
            borderRadius: 8,
            background: "transparent",
            color: t.accent,
            font: "inherit",
            fontSize: 12,
            fontWeight: 650,
            cursor: "pointer",
            padding: "4px 2px",
          }}
        >
          <span style={{ width: 16, height: 16, borderRadius: 8, background: t.accentSoft, display: "grid", placeItems: "center", fontSize: 13, lineHeight: 1 }}>+</span>
          Add row
        </button>
      </div>

      <div style={{ marginTop: 8, paddingTop: 10, borderTop: `1px solid ${t.line}`, position: "relative" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontSize: 12 }}>
          <span style={{ color: t.ink2 }}>Subtotal</span>
          <span style={{ fontFamily: MONO, fontVariantNumeric: "tabular-nums", fontWeight: 600 }}>{money(sub, lineDigits(sub))}</span>
        </div>
        <div style={{ marginTop: 8, display: "flex", alignItems: "flex-end", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, color: t.ink2, fontSize: 12 }}>
            Tax
            <span style={{ display: "inline-flex", alignItems: "center", gap: 4, background: t.sunken, border: `1px solid ${t.line}`, borderRadius: 7, padding: "3px 6px" }}>
              <input
                aria-label="Tax percent"
                value={taxText}
                inputMode="decimal"
                onChange={(e) => {
                  const v = e.target.value.replace(/[^\d.]/g, "");
                  setTaxText(v);
                  const n = Number(v);
                  if (v !== "" && Number.isFinite(n)) setTax(Math.min(100, Math.max(0, n)));
                }}
                onBlur={() => {
                  const n = Math.min(100, Math.max(0, Number(taxText) || 0));
                  setTax(n);
                  setTaxText(String(n));
                }}
                style={{
                  width: 28,
                  border: 0,
                  background: "transparent",
                  color: t.ink,
                  font: "inherit",
                  fontFamily: MONO,
                  fontSize: 12,
                  textAlign: "right",
                  outline: "none",
                  fontVariantNumeric: "tabular-nums",
                }}
              />
              <span style={{ fontFamily: MONO, fontSize: 11, color: t.muted }}>%</span>
            </span>
          </div>
          <span style={{ fontFamily: MONO, fontSize: 12, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>{money(taxDue, 2)}</span>
          <div style={{ marginLeft: "auto", textAlign: "right" }}>
            <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>TOTAL</div>
            <div style={{ fontSize: 20, fontWeight: 680, letterSpacing: "-0.03em", color: t.accent, fontVariantNumeric: "tabular-nums", textShadow: t.dark ? `0 0 18px ${t.accent}55` : "none" }}>
              {money(grand, 2)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Cell({
  t,
  active,
  align,
  onOpen,
  children,
}: {
  t: ReturnType<typeof kit>;
  active: boolean;
  align: "left" | "center" | "right";
  onOpen: () => void;
  children: ReactNode;
}) {
  return (
    <div
      onClick={onOpen}
      style={{
        minWidth: 0,
        textAlign: align,
        fontSize: 12,
        color: t.ink,
        cursor: "text",
        borderRadius: 6,
        border: active ? `1.5px solid ${t.accent}` : "1.5px solid transparent",
        boxShadow: active ? t.accentGlow : "none",
        padding: active ? "1px 4px" : "1px 4px",
        background: active ? t.sunken : "transparent",
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {children}
    </div>
  );
}

function inputStyle(t: ReturnType<typeof kit>, align: "left" | "center" | "right") {
  return {
    width: "100%",
    border: 0,
    outline: "none",
    background: "transparent",
    color: t.ink,
    font: "inherit",
    fontSize: 12,
    textAlign: align,
    padding: 0,
    fontVariantNumeric: "tabular-nums" as const,
  };
}
