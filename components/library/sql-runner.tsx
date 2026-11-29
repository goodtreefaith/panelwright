"use client";

// SQL Runner — single file, no dependencies besides React 18+.
// Copy this file into your app as components/sql-runner.tsx and render <SqlRunner />.

import { useMemo, useState, type ReactNode } from "react";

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

type Row = Record<string, string | number>;
type Outcome = { columns: string[]; rows: Row[]; ms: number; error: string };

const USERS: Row[] = [
  { name: "Ava Romero", plan: "enterprise", country: "US", mrr: 1200 },
  { name: "Iris Novak", plan: "team", country: "DE", mrr: 249 },
  { name: "Leo Park", plan: "team", country: "KR", mrr: 199 },
  { name: "Kenji Mori", plan: "pro", country: "JP", mrr: 59 },
  { name: "Maya Chen", plan: "pro", country: "US", mrr: 49 },
  { name: "Noah Adeyemi", plan: "free", country: "NG", mrr: 0 },
];

const ORDERS: Row[] = [
  { name: "Ava Romero", user_id: "u_ava", total: 1200, status: "paid" },
  { name: "Iris Novak", user_id: "u_iris", total: 249, status: "paid" },
  { name: "Leo Park", user_id: "u_leo", total: 199, status: "paid" },
  { name: "Kenji Mori", user_id: "u_kenji", total: 59, status: "open" },
  { name: "Maya Chen", user_id: "u_maya", total: 49, status: "paid" },
];

const QUERIES = [
  { id: "Top MRR", sql: "SELECT name, plan, mrr\nFROM users\nWHERE mrr > 40\nORDER BY mrr DESC\nLIMIT 5" },
  { id: "Paid orders", sql: "SELECT name, total, status\nFROM orders\nWHERE status = 'paid'\nORDER BY total DESC\nLIMIT 5" },
  { id: "By country", sql: "SELECT country, COUNT(*) AS users, SUM(mrr) AS mrr\nFROM users\nGROUP BY country\nORDER BY mrr DESC\nLIMIT 5" },
];

const KEYS = new Set(["select", "from", "where", "order", "by", "desc", "asc", "limit", "group", "and", "or", "as", "count", "sum", "join", "on"]);

function runQuery(sql: string): Outcome {
  const started = performance.now();
  const q = sql.trim().replace(/;+\s*$/, "");
  const fail = (error: string): Outcome => ({ columns: [], rows: [], ms: performance.now() - started, error });
  if (!/^\s*select\b/i.test(q)) return fail("Only SELECT is allowed on this read-only connection.");
  if ((q.match(/'/g) ?? []).length % 2 === 1) return fail("Unterminated string. Close the quote.");
  const from = q.match(/\bfrom\s+([a-z_]+)/i);
  if (!from) return fail("Missing FROM. Expected users or orders.");
  const table = (from[1] ?? "").toLowerCase();
  if (table !== "users" && table !== "orders") return fail(`relation "${table}" does not exist`);
  let rows: Row[] = (table === "users" ? USERS : ORDERS).map((r) => ({ ...r }));
  if (/\bgroup\s+by\s+country\b/i.test(q) && table === "users") {
    const map = new Map<string, { users: number; mrr: number }>();
    rows.forEach((r) => {
      const key = String(r.country);
      const cur = map.get(key) ?? { users: 0, mrr: 0 };
      cur.users += 1;
      cur.mrr += Number(r.mrr);
      map.set(key, cur);
    });
    rows = [...map.entries()].map(([country, v]) => ({ country, users: v.users, mrr: v.mrr }));
  }
  const where = q.match(/\bwhere\s+(.+?)(?:\border\b|\bgroup\b|\blimit\b|$)/i);
  if (where?.[1]) {
    const clause = where[1].trim();
    const cmp = clause.match(/^([a-z_]+)\s*(=|>|<)\s*('?[\w.]+'?)/i);
    if (!cmp) return fail(`Could not read WHERE ${clause}`);
    const col = (cmp[1] ?? "").toLowerCase();
    const op = cmp[2] ?? "=";
    const raw = (cmp[3] ?? "").replace(/'/g, "");
    if (rows[0] && !(col in rows[0])) return fail(`column "${col}" does not exist`);
    rows = rows.filter((r) => {
      const v = r[col];
      const num = Number(raw);
      if (op === "=") return String(v) === raw;
      if (op === ">") return Number(v) > num;
      return Number(v) < num;
    });
  }
  const order = q.match(/\border\s+by\s+([a-z_]+)(?:\s+(asc|desc))?/i);
  if (order) {
    const col = (order[1] ?? "").toLowerCase();
    const dir = (order[2] ?? "asc").toLowerCase();
    if (rows[0] && !(col in rows[0])) return fail(`column "${col}" does not exist`);
    rows = rows.slice().sort((a, b) => {
      const av = a[col] ?? 0;
      const bv = b[col] ?? 0;
      const n = av > bv ? 1 : av < bv ? -1 : 0;
      return dir === "desc" ? -n : n;
    });
  }
  const limit = q.match(/\blimit\s+(\d+)/i);
  if (limit) rows = rows.slice(0, Number(limit[1]));
  const select = q.match(/select\s+([\s\S]+?)\s+from/i);
  const list = (select?.[1] ?? "*").trim();
  let columns = rows[0] ? Object.keys(rows[0]) : [];
  if (list !== "*") {
    columns = list.split(",").map((part) => {
      const alias = part.trim().match(/\bas\s+([a-z_]+)\s*$/i);
      if (alias?.[1]) return alias[1].toLowerCase();
      const word = part.trim().match(/([a-z_]+)\s*$/i);
      return (word?.[1] ?? part.trim()).toLowerCase();
    });
    columns.forEach((c) => {
      if (rows[0] && !(c in rows[0]) && c !== "users") throw new Error(c);
    });
    rows = rows.map((r) => {
      const next: Row = {};
      columns.forEach((c) => {
        next[c] = r[c] ?? "";
      });
      return next;
    });
  }
  return { columns, rows, ms: Math.max(0.4, performance.now() - started), error: "" };
}

function safeRun(sql: string): Outcome {
  try {
    return runQuery(sql);
  } catch {
    return { columns: [], rows: [], ms: 0.2, error: "column in the select list does not exist" };
  }
}

export default function SqlRunner({
  theme = "dark",
  accent = { h: 191, s: 0.79, v: 0.93 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [tab, setTab] = useState(0);
  const [sql, setSql] = useState(QUERIES[0]?.sql ?? "");
  const [result, setResult] = useState<Outcome>(() => safeRun(QUERIES[0]?.sql ?? ""));
  const [history, setHistory] = useState<string[]>([QUERIES[0]?.sql ?? ""]);
  const lines = sql.split("\n");

  const painted = useMemo(() => highlight(sql, t.accent, t.ink, t.muted), [sql, t.accent, t.ink, t.muted]);

  function execute(next = sql) {
    const out = safeRun(next);
    setResult(out);
    setHistory((h) => [next, ...h.filter((item) => item !== next)].slice(0, 6));
  }

  function insert(ident: string) {
    setSql((prev) => (prev.toLowerCase().includes(ident.toLowerCase()) ? prev : prev.replace(/\bfrom\b/i, `, ${ident}\nFROM`)));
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
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
            <ellipse cx="12" cy="6" rx="7" ry="3" />
            <path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>analytics-db</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.ok }}>● read-only · pg 16</span>
        </div>

        <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
          {QUERIES.map((q, i) => (
            <button
              key={q.id}
              type="button"
              onClick={() => {
                setTab(i);
                setSql(q.sql);
                execute(q.sql);
              }}
              style={{ border: `1px solid ${tab === i ? t.accent : t.line}`, background: tab === i ? t.accent : "transparent", color: tab === i ? "#141414" : t.ink2, borderRadius: 8, padding: "4px 8px", font: "inherit", fontSize: 10.5, cursor: "pointer" }}
            >
              {q.id}
            </button>
          ))}
        </div>

        <div style={{ position: "relative", marginTop: 8, borderRadius: 12, border: `1px solid ${t.line}`, background: t.sunken, minHeight: 118 }}>
          <pre aria-hidden style={{ margin: 0, padding: "8px 8px 8px 28px", fontFamily: MONO, fontSize: 11, lineHeight: 1.45, whiteSpace: "pre-wrap", color: t.ink }}>{painted}</pre>
          <div aria-hidden style={{ position: "absolute", left: 8, top: 8, fontFamily: MONO, fontSize: 11, lineHeight: 1.45, color: t.muted }}>
            {lines.map((_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>
          <textarea
            value={sql}
            spellCheck={false}
            onChange={(e) => setSql(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                execute();
              }
            }}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", resize: "none", border: 0, outline: "none", background: "transparent", color: "transparent", caretColor: t.ink, fontFamily: MONO, fontSize: 11, lineHeight: 1.45, padding: "8px 8px 28px 28px", boxSizing: "border-box" }}
          />
          <button type="button" onClick={() => execute()} style={{ position: "absolute", right: 8, bottom: 8, border: 0, borderRadius: 8, background: t.accent, color: "#141414", font: "inherit", fontSize: 11.5, fontWeight: 650, padding: "5px 10px", cursor: "pointer", boxShadow: t.accentGlow }}>
            ▶ Run
          </button>
          <span style={{ position: "absolute", right: 62, bottom: 12, fontFamily: MONO, fontSize: 9, color: t.muted }}>⌘ Enter</span>
        </div>

        <div style={{ display: "flex", gap: 4, marginTop: 8, flexWrap: "wrap" }}>
          {["users", "name", "plan", "country", "orders", "user_id", "total", "status"].map((id) => {
            const table = id === "users" || id === "orders";
            const on = sql.toLowerCase().includes(id);
            return (
              <button key={id} type="button" onClick={() => insert(id)} style={{ border: `1px solid ${on ? t.accent : t.line}`, background: table && on ? t.accent : "transparent", color: table && on ? "#141414" : on ? t.accent : t.ink2, borderRadius: 8, padding: "2px 6px", font: "inherit", fontFamily: MONO, fontSize: 10, cursor: "pointer" }}>
                {id}
              </button>
            );
          })}
        </div>

        {result.error ? (
          <div style={{ marginTop: 8, border: `1px solid ${t.bad}`, borderRadius: 8, padding: 8, color: t.bad, fontSize: 11 }}>{result.error}</div>
        ) : (
          <div style={{ marginTop: 8, borderTop: `1px solid ${t.line}` }}>
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.max(result.columns.length, 1)}, 1fr)`, gap: 6, padding: "6px 0", fontFamily: MONO, fontSize: 9, letterSpacing: "0.06em", color: t.muted }}>
              {result.columns.map((c) => (
                <span key={c}>{c}</span>
              ))}
            </div>
            {result.rows.map((row, i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: `repeat(${Math.max(result.columns.length, 1)}, 1fr)`, gap: 6, padding: "5px 0", borderTop: `1px solid ${t.line}`, fontSize: 11.5 }}>
                {result.columns.map((c) => (
                  <span key={c} style={{ fontVariantNumeric: "tabular-nums" }}>{String(row[c] ?? "")}</span>
                ))}
              </div>
            ))}
          </div>
        )}
        <div style={{ marginTop: 8, fontFamily: MONO, fontSize: 10, color: t.ok }}>
          {result.error ? "✗ query failed" : `✓ ${result.rows.length} rows · ${result.ms.toFixed(1)} ms`}
        </div>
        {history.length > 1 && (
          <div style={{ marginTop: 6, display: "flex", gap: 6, flexWrap: "wrap" }}>
            {history.slice(1, 4).map((h) => (
              <button key={h} type="button" onClick={() => { setSql(h); execute(h); }} style={{ border: `1px solid ${t.line}`, background: "transparent", color: t.muted, borderRadius: 6, font: "inherit", fontFamily: MONO, fontSize: 9, padding: "2px 6px", cursor: "pointer", maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {h.split("\n")[0]}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function highlight(sql: string, accent: string, ink: string, muted: string): ReactNode[] {
  const re = /('[^']*')|\b\d+\b|\b[a-z_]+\b/gi;
  const out: ReactNode[] = [];
  let last = 0;
  let i = 0;
  for (const m of sql.matchAll(re)) {
    const text = m[0];
    const at = m.index ?? 0;
    if (at > last) out.push(sql.slice(last, at));
    const lower = text.toLowerCase();
    const color = text.startsWith("'") || /^\d+$/.test(text) ? accent : KEYS.has(lower) ? accent : ink;
    out.push(
      <span key={i} style={{ color: KEYS.has(lower) ? accent : color, fontWeight: KEYS.has(lower) ? 650 : 400 }}>
        {text}
      </span>,
    );
    last = at + text.length;
    i += 1;
  }
  if (last < sql.length) out.push(<span key="tail" style={{ color: muted }}>{sql.slice(last)}</span>);
  return out;
}
