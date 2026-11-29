"use client";

// API Request Builder — single file, no dependencies besides React 18+.
// Copy this file into your app as components/api-request-builder.tsx and render <ApiRequestBuilder />.

import { useMemo, useState, type CSSProperties } from "react";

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

const METHODS = ["GET", "POST", "PUT", "DELETE"] as const;
type Method = (typeof METHODS)[number];
type Tab = "params" | "headers" | "body";
type Param = { id: string; on: boolean; key: string; value: string };

const USERS = [
  { id: 41, name: "Maya Chen", plan: "pro" },
  { id: 42, name: "Leo Park", plan: "pro" },
  { id: 43, name: "Asha Reid", plan: "free" },
];

export default function ApiRequestBuilder({
  theme = "dark",
  accent = { h: 220, s: 0.69, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [method, setMethod] = useState<Method>("GET");
  const [openMethods, setOpenMethods] = useState(false);
  const [path, setPath] = useState("/users?limit=2");
  const [tab, setTab] = useState<Tab>("params");
  const [params, setParams] = useState<Param[]>([
    { id: "limit", on: true, key: "limit", value: "2" },
    { id: "plan", on: false, key: "plan", value: "pro" },
  ]);
  const [headersOn, setHeadersOn] = useState({ auth: true, accept: true });
  const [bodyText, setBodyText] = useState('{\n  "plan": "pro"\n}');
  const [sent, setSent] = useState(true);
  const [view, setView] = useState<"body" | "headers">("body");

  const activeParams = params.filter((p) => p.on && p.key);
  const query = activeParams.map((p) => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value)}`).join("&");
  const pathOnly = path.split("?")[0] || "/";
  const url = `https://api.acme.dev/v1${pathOnly}${query ? `?${query}` : ""}`;

  const payload = useMemo(() => {
    let list = USERS;
    const plan = activeParams.find((p) => p.key === "plan");
    if (plan) list = list.filter((u) => u.plan === plan.value);
    const limit = Number(activeParams.find((p) => p.key === "limit")?.value || "0");
    if (limit > 0) list = list.slice(0, limit);
    return list;
  }, [activeParams]);

  const headerCount = Number(headersOn.auth) + Number(headersOn.accept);

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 15,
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
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.5 2.8 2.5 15.2 0 18M12 3c-2.5 2.8-2.5 15.2 0 18" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Request</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.muted }}>api.acme.dev/v1</span>
      </div>

      <div style={{ position: "relative", marginTop: 10, display: "flex", gap: 6 }}>
        <div style={{ position: "relative" }}>
          <button
            type="button"
            onClick={() => setOpenMethods((v) => !v)}
            style={{
              height: 32,
              borderRadius: 8,
              border: `1px solid ${t.lineStrong}`,
              background: t.sunken,
              color: t.accent,
              font: "inherit",
              fontFamily: MONO,
              fontSize: 11,
              fontWeight: 650,
              padding: "0 8px",
              cursor: "pointer",
            }}
          >
            {method} ▾
          </button>
          {openMethods && (
            <div style={{ position: "absolute", zIndex: 2, top: 36, left: 0, background: t.raised, border: `1px solid ${t.line}`, borderRadius: 8, overflow: "hidden" }}>
              {METHODS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setMethod(m);
                    setOpenMethods(false);
                  }}
                  style={{
                    display: "block",
                    width: "100%",
                    border: 0,
                    background: m === method ? t.accentSoft : "transparent",
                    color: m === method ? t.accent : t.ink,
                    font: "inherit",
                    fontFamily: MONO,
                    fontSize: 11,
                    padding: "6px 10px",
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  {m}
                </button>
              ))}
            </div>
          )}
        </div>
        <input
          value={path}
          onChange={(e) => setPath(e.target.value)}
          aria-label="Path"
          style={field(t, true)}
        />
        <button
          type="button"
          onClick={() => setSent(true)}
          style={{
            border: 0,
            borderRadius: 8,
            background: t.accent,
            color: t.dark ? "#0e1524" : "#fff",
            font: "inherit",
            fontSize: 12,
            fontWeight: 640,
            padding: "0 12px",
            cursor: "pointer",
            boxShadow: t.accentGlow,
            display: "flex",
            alignItems: "center",
            gap: 5,
          }}
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M3 11.5 21 3l-8.2 18-2.3-7.2L3 11.5Z" />
          </svg>
          Send
        </button>
      </div>
      <div style={{ position: "relative", marginTop: 6, fontFamily: MONO, fontSize: 10, color: t.muted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        {url}
      </div>

      <div style={{ position: "relative", display: "flex", gap: 12, marginTop: 10, borderBottom: `1px solid ${t.line}` }}>
        {(
          [
            ["params", `Params ${activeParams.length}`],
            ["headers", `Headers ${headerCount}`],
            ["body", "Body"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            style={{
              border: 0,
              background: "transparent",
              color: tab === id ? t.ink : t.muted,
              font: "inherit",
              fontSize: 11.5,
              fontWeight: tab === id ? 640 : 500,
              padding: "6px 0 8px",
              cursor: "pointer",
              boxShadow: tab === id ? `inset 0 -2px 0 ${t.accent}` : "none",
            }}
          >
            {label}
          </button>
        ))}
      </div>

      <div style={{ position: "relative", marginTop: 8, minHeight: 78 }}>
        {tab === "params" && (
          <div>
            {params.map((p) => (
              <div key={p.id} style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 6 }}>
                <input
                  type="checkbox"
                  checked={p.on}
                  onChange={() => setParams((list) => list.map((x) => (x.id === p.id ? { ...x, on: !x.on } : x)))}
                  aria-label={`Enable ${p.key}`}
                />
                <input value={p.key} onChange={(e) => setParams((list) => list.map((x) => (x.id === p.id ? { ...x, key: e.target.value } : x)))} aria-label="Param name" style={field(t, false)} />
                <input value={p.value} onChange={(e) => setParams((list) => list.map((x) => (x.id === p.id ? { ...x, value: e.target.value } : x)))} aria-label="Param value" style={field(t, false)} />
                <button type="button" aria-label="Remove param" onClick={() => setParams((list) => list.filter((x) => x.id !== p.id))} style={xBtn(t)}>
                  ×
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setParams((list) => [...list, { id: `p${list.length}`, on: true, key: "", value: "" }])}
              style={{ border: 0, background: "transparent", color: t.accent, font: "inherit", fontSize: 11.5, cursor: "pointer", padding: "4px 0" }}
            >
              + Add param
            </button>
          </div>
        )}
        {tab === "headers" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <HeadRow t={t} on={headersOn.auth} label="Authorization" value="Bearer sk_live_…" toggle={() => setHeadersOn((h) => ({ ...h, auth: !h.auth }))} />
            <HeadRow t={t} on={headersOn.accept} label="Accept" value="application/json" toggle={() => setHeadersOn((h) => ({ ...h, accept: !h.accept }))} />
          </div>
        )}
        {tab === "body" && (
          <textarea
            value={bodyText}
            onChange={(e) => setBodyText(e.target.value)}
            aria-label="Request body"
            spellCheck={false}
            style={{ ...field(t, true), height: 72, resize: "none", fontFamily: MONO, fontSize: 11, lineHeight: 1.45, padding: 8 }}
          />
        )}
      </div>

      {sent && (
        <div style={{ position: "relative", marginTop: 8, background: t.sunken, border: `1px solid ${t.line}`, borderRadius: 12, padding: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontFamily: MONO, fontSize: 13, fontWeight: 700, color: method === "DELETE" ? t.bad : t.ok }}>
              {method === "DELETE" ? "204" : "200"} {method === "DELETE" ? "No Content" : "OK"}
            </span>
            <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted }}>{method === "DELETE" ? "41 ms · 0 B" : "184 ms · 205 B"}</span>
            <div style={{ marginLeft: "auto", display: "flex", padding: 2, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
              {(["body", "headers"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setView(v)}
                  style={{
                    border: 0,
                    borderRadius: 5,
                    padding: "3px 7px",
                    font: "inherit",
                    fontSize: 9.5,
                    cursor: "pointer",
                    background: view === v ? t.raised : "transparent",
                    color: view === v ? t.ink : t.muted,
                    boxShadow: view === v ? `0 1px 0 ${t.lineStrong}` : "none",
                    textTransform: "capitalize",
                  }}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
          {view === "body" ? (
            method === "DELETE" ? (
              <div style={{ marginTop: 8, fontFamily: MONO, fontSize: 11, color: t.muted }}>Empty body</div>
            ) : (
              <pre style={{ margin: "8px 0 0", fontFamily: MONO, fontSize: 11, lineHeight: 1.45, whiteSpace: "pre-wrap" }}>
                <span style={{ color: t.ink2 }}>{"{\n  \"data\": ["}</span>
                {payload.map((u, i) => (
                  <span key={u.id}>
                    {"\n    {"}
                    {"\n      "}
                    <span style={{ color: t.ink2 }}>&quot;id&quot;</span>
                    <span style={{ color: t.muted }}>: </span>
                    <span style={{ color: t.accent }}>{u.id}</span>
                    <span style={{ color: t.muted }}>,</span>
                    {"\n      "}
                    <span style={{ color: t.ink2 }}>&quot;name&quot;</span>
                    <span style={{ color: t.muted }}>: </span>
                    <span style={{ color: t.ok }}>&quot;{u.name}&quot;</span>
                    <span style={{ color: t.muted }}>,</span>
                    {"\n      "}
                    <span style={{ color: t.ink2 }}>&quot;plan&quot;</span>
                    <span style={{ color: t.muted }}>: </span>
                    <span style={{ color: t.ok }}>&quot;{u.plan}&quot;</span>
                    {"\n    }"}
                    {i < payload.length - 1 ? "," : ""}
                  </span>
                ))}
                <span style={{ color: t.ink2 }}>{"\n  ]\n}"}</span>
              </pre>
            )
          ) : (
            <div style={{ marginTop: 8, fontFamily: MONO, fontSize: 11, lineHeight: 1.6, color: t.ink2 }}>
              <div>content-type: application/json</div>
              <div>x-request-id: req_8c2a</div>
              <div>cache-control: private, max-age=0</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function field(t: ReturnType<typeof kit>, grow: boolean): CSSProperties {
  return {
    flex: grow ? 1 : undefined,
    width: grow ? undefined : 88,
    minWidth: 0,
    height: 32,
    borderRadius: 8,
    border: `1px solid ${t.line}`,
    background: t.sunken,
    color: t.ink,
    font: "inherit",
    fontFamily: MONO,
    fontSize: 11.5,
    padding: "0 8px",
    outline: "none",
    boxSizing: "border-box",
  };
}

function xBtn(t: ReturnType<typeof kit>): CSSProperties {
  return {
    width: 22,
    height: 22,
    border: 0,
    borderRadius: 6,
    background: "transparent",
    color: t.muted,
    cursor: "pointer",
    fontSize: 14,
  };
}

function HeadRow({
  t,
  on,
  label,
  value,
  toggle,
}: {
  t: ReturnType<typeof kit>;
  on: boolean;
  label: string;
  value: string;
  toggle: () => void;
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, opacity: on ? 1 : 0.45 }}>
      <input type="checkbox" checked={on} onChange={toggle} aria-label={label} />
      <span style={{ fontFamily: MONO, fontSize: 11, width: 108 }}>{label}</span>
      <span style={{ fontFamily: MONO, fontSize: 11, color: t.muted }}>{value}</span>
    </div>
  );
}
