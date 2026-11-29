"use client";

// JSON Viewer — single file, no dependencies besides React 18+.
// Copy this file into your app as components/json-viewer.tsx and render <JsonViewer />.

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

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };

const DOC: Json = {
  id: "chatcmpl_8f2a91",
  model: "large",
  created: 1764000000,
  usage: { input_tokens: 412, output_tokens: 128, cached: true },
  choices: [
    { index: 0, finish_reason: "stop", text: "Lumen" },
    { index: 1, finish_reason: "stop", text: "Nook" },
    { index: 2, finish_reason: "stop", text: "Parcel" },
  ],
  tools: [],
  metadata: { request_id: "req_19c", region: "eu-west-1" },
};

const RAW = JSON.stringify(DOC);

function isObj(v: Json): v is { [key: string]: Json } {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function keyCount(v: Json): number {
  if (Array.isArray(v)) return v.length;
  if (isObj(v)) return Object.keys(v).length;
  return 0;
}

type Row = {
  path: string;
  depth: number;
  key?: string;
  value: Json;
  open: boolean;
  folder: boolean;
  summary?: string;
};

function rowsOf(node: Json, open: Record<string, boolean>, query: string): Row[] {
  const out: Row[] = [];
  const q = query.trim().toLowerCase();

  function selfHit(key: string | undefined, value: Json): boolean {
    if (!q) return true;
    const blob = `${key ?? ""} ${typeof value === "object" ? "" : JSON.stringify(value)}`.toLowerCase();
    return blob.includes(q);
  }

  function walk(value: Json, path: string, depth: number, key?: string): boolean {
    const folder = Array.isArray(value) || isObj(value);
    const entries: [string, Json][] = Array.isArray(value)
      ? value.map((child, i) => [String(i), child])
      : isObj(value)
        ? Object.entries(value)
        : [];
    if (folder && entries.length === 0) {
      const match = !q || selfHit(key, value);
      if (!match && path !== "$") return false;
      out.push({
        path,
        depth,
        key,
        value,
        open: false,
        folder: false,
        summary: Array.isArray(value) ? "[]" : "{}",
      });
      return match;
    }
    const collapsedGroup =
      Array.isArray(value) &&
      !q &&
      value.length > 1 &&
      value.every((child, i) => isObj(child) && open[`${path}.${i}`] === false);
    const childRows: Row[] = [];
    let childMatch = false;
    if (folder && !collapsedGroup && (q || open[path] !== false)) {
      for (const [k, child] of entries) {
        if (walkInto(child, `${path}.${k}`, depth + 1, k, childRows)) childMatch = true;
      }
    }
    const match = !q || selfHit(key, value) || childMatch;
    if (!match && path !== "$") return false;
    const isOpen = folder && (q ? childMatch || selfHit(key, value) : open[path] !== false);
    out.push({
      path,
      depth,
      key,
      value,
      open: collapsedGroup ? true : Boolean(isOpen),
      folder,
      summary: folder && !isOpen ? (Array.isArray(value) ? `${value.length} items` : `${keyCount(value)} keys`) : undefined,
    });
    if (collapsedGroup && isObj(value[0] as Json)) {
      out.push({
        path: `${path}.*`,
        depth: depth + 1,
        value: value[0] as Json,
        open: false,
        folder: true,
        summary: `${keyCount(value[0] as Json)} keys`,
      });
    } else if (isOpen) {
      out.push(...childRows);
    }
    if (folder && isOpen) {
      out.push({
        path: `${path}~close`,
        depth,
        value: Array.isArray(value) ? [] : {},
        open: false,
        folder: false,
        summary: Array.isArray(value) ? "]" : "}",
      });
    }
    return match;
  }

  function walkInto(value: Json, path: string, depth: number, key: string, bucket: Row[]) {
    const before = out.length;
    const ok = walk(value, path, depth, key);
    const added = out.splice(before);
    if (ok) bucket.push(...added);
    return ok;
  }

  walk(node, "$", 0);
  return out;
}

function allPaths(node: Json, path = "$"): string[] {
  const paths = [path];
  if (Array.isArray(node)) node.forEach((c, i) => paths.push(...allPaths(c, `${path}.${i}`)));
  else if (isObj(node)) Object.entries(node).forEach(([k, c]) => paths.push(...allPaths(c, `${path}.${k}`)));
  return paths;
}

export default function JsonViewer({
  theme = "dark",
  accent = { h: 195, s: 0.7, v: 0.88 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const stringInk = `hsl(${accent.h} ${accent.s * 70}% ${t.dark ? 78 : 32}%)`;
  const [mode, setMode] = useState<"tree" | "raw">("tree");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Record<string, boolean>>({
    "$.choices.0": false,
    "$.choices.1": false,
    "$.choices.2": false,
  });
  const [copied, setCopied] = useState("Click a key to copy its path");

  const lines = useMemo(() => rowsOf(DOC, open, query), [open, query]);
  const bytes = RAW.length;

  function toggle(path: string) {
    if (path === "$.choices.*") {
      setOpen((prev) => ({ ...prev, "$.choices.0": true, "$.choices.1": true, "$.choices.2": true }));
      return;
    }
    setOpen((prev) => ({ ...prev, [path]: !(prev[path] ?? true) }));
  }

  function copyPath(path: string) {
    const nice = path.replace(/^\$\.?/, "") || "$";
    setCopied(nice);
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(nice).catch(() => undefined);
    }
  }

  function setAll(expanded: boolean) {
    const next: Record<string, boolean> = {};
    allPaths(DOC).forEach((p) => {
      next[p] = expanded;
    });
    setOpen(next);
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
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M8 6 3 12l5 6M16 6l5 6-5 6" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Response</span>
          <div style={{ marginLeft: "auto", display: "flex", gap: 1, padding: 2, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
            {(["tree", "raw"] as const).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={mode === k}
                onClick={() => setMode(k)}
                style={{
                  border: 0,
                  borderRadius: 5,
                  padding: "3px 8px",
                  font: "inherit",
                  fontSize: 9.5,
                  cursor: "pointer",
                  background: mode === k ? t.raised : "transparent",
                  color: mode === k ? t.ink : t.muted,
                  boxShadow: mode === k ? `0 1px 0 ${t.lineStrong}` : "none",
                  textTransform: "capitalize",
                }}
              >
                {k === "tree" ? "Tree" : "Raw"}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", gap: 6, marginTop: 12 }}>
          <label style={{ flex: 1, display: "flex", alignItems: "center", gap: 6, background: t.sunken, border: `1px solid ${t.line}`, borderRadius: 8, padding: "6px 8px" }}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={t.muted} strokeWidth="2" aria-hidden>
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search keys and values"
              style={{ flex: 1, border: 0, outline: "none", background: "transparent", color: t.ink, font: "inherit", fontSize: 11, minWidth: 0 }}
            />
          </label>
          <IconBtn t={t} label="Expand all" onClick={() => setAll(true)}>
            <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
          </IconBtn>
          <IconBtn t={t} label="Collapse all" onClick={() => setAll(false)}>
            <path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" />
          </IconBtn>
        </div>

        <div
          style={{
            marginTop: 10,
            background: t.sunken,
            border: `1px solid ${t.line}`,
            borderRadius: 12,
            padding: "8px 10px",
            height: 196,
            overflow: "auto",
            fontFamily: MONO,
            fontSize: 11,
            lineHeight: 1.55,
          }}
        >
          {mode === "raw" ? (
            <pre style={{ margin: 0, whiteSpace: "pre-wrap", color: t.ink2 }}>{JSON.stringify(DOC, null, 2)}</pre>
          ) : (
            lines.map((row) => (
              <div key={row.path + (row.summary ?? "")} style={{ display: "flex", gap: 4, paddingLeft: row.depth * 12, opacity: query && row.path !== "$" ? 1 : 1 }}>
                {row.folder ? (
                  <button
                    type="button"
                    aria-label={row.open ? "Collapse" : "Expand"}
                    onClick={() => toggle(row.path === "$.choices.*" ? "$.choices.*" : row.path)}
                    style={{ border: 0, background: "transparent", color: t.muted, width: 12, padding: 0, cursor: "pointer", font: "inherit", fontSize: 9 }}
                  >
                    {row.open ? "▾" : "▸"}
                  </button>
                ) : (
                  <span style={{ width: 12 }} />
                )}
                {row.key !== undefined && row.path !== "$" && (
                  <button
                    type="button"
                    onClick={() => copyPath(row.path)}
                    style={{ border: 0, background: "transparent", padding: 0, cursor: "pointer", font: "inherit", fontFamily: MONO, fontSize: 11, color: t.accent }}
                  >
                    {/^\d+$/.test(row.key) ? row.key : `"${row.key}"`}
                  </button>
                )}
                {row.key !== undefined && row.path !== "$" && <span style={{ color: t.muted }}>: </span>}
                <Value t={t} stringInk={stringInk} row={row} />
              </div>
            ))
          )}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontFamily: MONO, fontSize: 10, color: t.muted }}>
          <span style={{ color: copied.startsWith("Click") ? t.muted : t.accent }}>{copied.startsWith("Click") ? copied : `Copied ${copied}`}</span>
          <span style={{ fontVariantNumeric: "tabular-nums" }}>{bytes} B</span>
        </div>
      </div>
    </div>
  );
}

function Value({ t, stringInk, row }: { t: ReturnType<typeof kit>; stringInk: string; row: { value: Json; folder: boolean; open: boolean; summary?: string } }) {
  const v = row.value;
  if (row.summary === "[]" || row.summary === "{}" || row.summary === "]" || row.summary === "}") {
    return <span style={{ color: t.muted }}>{row.summary}</span>;
  }
  if (row.folder && row.summary) {
    return <span style={{ color: t.muted }}>{Array.isArray(v) ? `[ ${row.summary} ]` : `{ ${row.summary} }`}</span>;
  }
  if (Array.isArray(v)) return <span style={{ color: t.muted }}>{row.open ? "[" : `[ ${v.length} ]`}</span>;
  if (isObj(v)) return <span style={{ color: t.muted }}>{row.open ? "{" : `{ ${keyCount(v)} keys }`}</span>;
  if (typeof v === "string") return <span style={{ color: stringInk }}>&quot;{v}&quot;</span>;
  if (typeof v === "number") return <span style={{ color: t.ink }}>{v}</span>;
  if (typeof v === "boolean") return <span style={{ color: t.accent }}>{v ? "true" : "false"}</span>;
  return <span style={{ color: t.muted }}>null</span>;
}

function IconBtn({
  t,
  label,
  onClick,
  children,
}: {
  t: ReturnType<typeof kit>;
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      style={{
        width: 28,
        height: 28,
        borderRadius: 8,
        border: `1px solid ${t.line}`,
        background: t.sunken,
        color: t.ink2,
        cursor: "pointer",
        display: "grid",
        placeItems: "center",
        padding: 0,
      }}
    >
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        {children}
      </svg>
    </button>
  );
}
