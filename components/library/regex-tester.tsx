"use client";

// Regex Tester — single file, no dependencies besides React 18+.
// Copy this file into your app as components/regex-tester.tsx and render <RegexTester />.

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

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

const SAMPLE = `Invoice 2026-11-24 for
maya.chen@acme.io
Total $129.00 (was $149) · brand
#F97316 / #8ea5e9
Reply to billing@oversight.app before
2026-12-01.`;

const PRESETS: { id: string; source: string; flags: string; explain: string }[] = [
  { id: "Email", source: String.raw`([\w.+-]+)@([\w-]+)\.(\w+)`, flags: "g", explain: "Looks for word characters, an @, capturing 3 groups." },
  { id: "Date", source: String.raw`\d{4}-\d{2}-\d{2}`, flags: "g", explain: "Looks for an ISO date: year, month, day." },
  { id: "Hex", source: String.raw`#[0-9a-fA-F]{6}`, flags: "g", explain: "Looks for a 6-digit hex color." },
  { id: "Price", source: String.raw`\$\d+(?:\.\d{2})?`, flags: "g", explain: "Looks for a dollar amount, with optional cents." },
];

const FLAG_HELP: { id: string; key: string; name: string }[] = [
  { id: "g", key: "g", name: "global" },
  { id: "i", key: "i", name: "ignore case" },
  { id: "m", key: "m", name: "multiline" },
  { id: "s", key: "s", name: "dotall" },
];

type Hit = { index: number; text: string; groups: string[] };

function compile(source: string, flags: string): { re: RegExp | null; error: string } {
  try {
    return { re: new RegExp(source, flags), error: "" };
  } catch (err) {
    return { re: null, error: err instanceof Error ? err.message : "Invalid pattern" };
  }
}

function find(re: RegExp, text: string): Hit[] {
  const out: Hit[] = [];
  const flags = re.flags.includes("g") ? re.flags : re.flags + "g";
  const copy = new RegExp(re.source, flags);
  let guard = 0;
  let m = copy.exec(text);
  while (m && guard < 40) {
    out.push({ index: m.index, text: m[0], groups: m.slice(1).map((g) => g ?? "") });
    if (m[0].length === 0) copy.lastIndex += 1;
    m = copy.exec(text);
    guard += 1;
  }
  return re.flags.includes("g") ? out : out.slice(0, 1);
}

export default function RegexTester({
  theme = "dark",
  accent = { h: 341, s: 0.68, v: 0.92 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [source, setSource] = useState(PRESETS[0]?.source ?? "");
  const [flags, setFlags] = useState("g");
  const [text, setText] = useState(SAMPLE);
  const [replace, setReplace] = useState("$1 at $2");
  const [preset, setPreset] = useState("Email");
  const [hover, setHover] = useState(0);

  const compiled = useMemo(() => compile(source, flags), [source, flags]);
  const hits = useMemo(() => (compiled.re ? find(compiled.re, text) : []), [compiled.re, text]);
  const active = hits[Math.min(hover, Math.max(0, hits.length - 1))];
  const replaced = useMemo(() => {
    if (!compiled.re) return "";
    try {
      const re = new RegExp(compiled.re.source, compiled.re.flags.includes("g") ? compiled.re.flags : compiled.re.flags + "g");
      return text.replace(re, replace);
    } catch {
      return text;
    }
  }, [compiled.re, text, replace]);

  const explain = PRESETS.find((p) => p.source === source)?.explain ?? `${compiled.re ? compiled.re.source : "Pattern"} · ${hits.length} capture group${(active?.groups.length ?? 0) === 1 ? "" : "s"} on the first match.`;

  function toggle(flag: string) {
    setFlags((prev) => (prev.includes(flag) ? prev.replace(flag, "") : prev + flag));
    setPreset("");
  }

  const chunks = useMemo(() => {
    const parts: { s: string; on: boolean; n: number }[] = [];
    let cursor = 0;
    hits.forEach((h, n) => {
      if (h.index > cursor) parts.push({ s: text.slice(cursor, h.index), on: false, n: -1 });
      parts.push({ s: h.text, on: true, n });
      cursor = h.index + h.text.length;
    });
    if (cursor < text.length) parts.push({ s: text.slice(cursor), on: false, n: -1 });
    return parts;
  }, [hits, text]);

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
            <circle cx="11" cy="11" r="6" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Regex tester</span>
          <span style={{ marginLeft: "auto", borderRadius: 8, border: `1px solid ${compiled.error ? t.bad : t.accent}`, color: compiled.error ? t.bad : t.accent, fontFamily: MONO, fontSize: 10, padding: "2px 7px" }}>
            {compiled.error ? "invalid" : `${hits.length} match${hits.length === 1 ? "" : "es"}`}
          </span>
        </div>

        <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 6, background: t.sunken, border: `1px solid ${t.line}`, borderRadius: 8, padding: "6px 8px", fontFamily: MONO, fontSize: 11 }}>
          <span style={{ color: t.muted }}>/</span>
          <input value={source} onChange={(e) => { setSource(e.target.value); setPreset(""); }} style={{ flex: 1, border: 0, outline: "none", background: "transparent", color: t.ink, font: "inherit", minWidth: 0 }} />
          <span style={{ color: t.muted }}>/</span>
          <span style={{ color: t.accent }}>{flags || "—"}</span>
        </div>
        {compiled.error && <div style={{ marginTop: 4, fontSize: 10, color: t.bad }}>{compiled.error}</div>}

        <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
          {FLAG_HELP.map((f) => {
            const on = flags.includes(f.key);
            return (
              <button key={f.id} type="button" onClick={() => toggle(f.key)} style={{ border: `1px solid ${on ? t.accent : t.line}`, background: on ? t.accent : "transparent", color: on ? "#141414" : t.ink2, borderRadius: 8, padding: "3px 7px", font: "inherit", fontSize: 10, cursor: "pointer" }}>
                <b>{f.key}</b> {f.name}
              </button>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setPreset(p.id);
                setSource(p.source);
                setFlags(p.flags);
              }}
              style={{ border: `1px solid ${preset === p.id ? t.accent : t.line}`, background: preset === p.id ? t.accentSoft : "transparent", color: t.ink, borderRadius: 8, padding: "3px 8px", font: "inherit", fontSize: 10.5, cursor: "pointer" }}
            >
              {p.id}
            </button>
          ))}
        </div>
        <div style={{ marginTop: 6, fontSize: 11, color: t.ink2 }}>{explain}</div>

        <div style={{ marginTop: 8, background: t.sunken, border: `1px solid ${t.line}`, borderRadius: 10, padding: 8, fontFamily: MONO, fontSize: 11, lineHeight: 1.5, whiteSpace: "pre-wrap" }}>
          {chunks.map((c, i) => (
            <span
              key={i}
              onMouseEnter={() => c.on && setHover(c.n)}
              style={{ background: c.on ? t.accent : "transparent", color: c.on ? "#141414" : t.ink, borderRadius: 3, boxShadow: c.on && c.n === hover ? t.accentGlow : "none" }}
            >
              {c.s}
            </span>
          ))}
        </div>
        {active && (
          <div style={{ marginTop: 6, fontFamily: MONO, fontSize: 10, color: t.muted }}>
            #{hover + 1} at {active.index}{" "}
            {active.groups.map((g, i) => (
              <span key={i} style={{ color: t.accent, marginLeft: 6 }}>${i + 1} {g}</span>
            ))}
          </div>
        )}

        <div style={{ marginTop: 8, fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>REPLACE</div>
        <input value={replace} onChange={(e) => setReplace(e.target.value)} style={{ width: "100%", boxSizing: "border-box", marginTop: 4, borderRadius: 8, border: `1px solid ${t.line}`, background: t.sunken, color: t.ink, fontFamily: MONO, fontSize: 11, padding: "6px 8px" }} />
        <div style={{ marginTop: 8, background: t.sunken, border: `1px solid ${t.line}`, borderRadius: 10, padding: 8, fontFamily: MONO, fontSize: 11, lineHeight: 1.5, whiteSpace: "pre-wrap", color: t.ink2 }}>{replaced}</div>
      </div>
    </div>
  );
}
