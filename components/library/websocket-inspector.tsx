"use client";

// WebSocket Inspector — single file, no dependencies besides React 18+.
// Copy this file into your app as components/websocket-inspector.tsx and render <WebsocketInspector />.

import { useEffect, useState } from "react";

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

type Dir = "in" | "out" | "ping";
type Frame = { id: number; dir: Dir; text: string; bytes: number };

const SEED: Frame[] = [
  { id: 1, dir: "in", text: '{"type":"welcome","session":"ws_8f2a91"}', bytes: 40 },
  { id: 2, dir: "out", text: '{"type":"subscribe","channel":"presence"}', bytes: 41 },
  { id: 3, dir: "in", text: '{"type":"ack","for":"subscribe","ok":true}', bytes: 42 },
  { id: 4, dir: "in", text: '{"type":"presence","user":"maya","status":"online"}', bytes: 51 },
  { id: 5, dir: "in", text: '{"type":"token","delta":" is","seq":540}', bytes: 40 },
  { id: 6, dir: "ping", text: '{"type":"ping"}', bytes: 15 },
  { id: 7, dir: "in", text: '{"type":"metric","name":"queue_depth","value":16}', bytes: 49 },
  { id: 8, dir: "in", text: '{"type":"metric","name":"queue_depth","value":18}', bytes: 49 },
];

export default function WebsocketInspector({
  theme = "dark",
  accent = { h: 190, s: 0.79, v: 0.92 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [frames, setFrames] = useState<Frame[]>(SEED);
  const [dir, setDir] = useState<Dir | "all">("all");
  const [q, setQ] = useState("");
  const [paused, setPaused] = useState(false);
  const [draft, setDraft] = useState('{"type":"subscribe","channel":"runs"}');
  const [error, setError] = useState("");
  const [open, setOpen] = useState<number | null>(null);
  const [status, setStatus] = useState<"open" | "wait" | "closed">("open");
  const [backoff, setBackoff] = useState(0);
  const [seq, setSeq] = useState(9);

  useEffect(() => {
    if (status !== "wait") return;
    const id = window.setTimeout(() => {
      setBackoff((n) => n - 1);
    }, 1000);
    return () => window.clearTimeout(id);
  }, [status, backoff]);

  useEffect(() => {
    if (status === "wait" && backoff <= 0) setStatus("open");
  }, [status, backoff]);

  const shown = frames.filter((f) => (dir === "all" || f.dir === dir) && f.text.toLowerCase().includes(q.toLowerCase()));
  const ins = frames.filter((f) => f.dir === "in").length;
  const outs = frames.filter((f) => f.dir === "out").length;

  function send() {
    if (status !== "open") {
      setError("Socket is down");
      return;
    }
    try {
      const parsed = JSON.parse(draft) as unknown;
      const text = JSON.stringify(parsed);
      const frame: Frame = { id: seq, dir: "out", text, bytes: text.length };
      setSeq((n) => n + 1);
      setFrames((prev) => [...prev, frame]);
      setError("");
      if (!paused) {
        const echo: Frame = { id: seq + 1, dir: "in", text: JSON.stringify({ type: "ack", for: "client", ok: true }), bytes: 36 };
        setSeq((n) => n + 1);
        window.setTimeout(() => setFrames((prev) => [...prev, echo]), 280);
      }
    } catch {
      setError("Invalid JSON");
    }
  }

  function drop() {
    setStatus("wait");
    setBackoff(3);
    setFrames((prev) => [...prev, { id: seq, dir: "in", text: '{"type":"close","reason":"dropped"}', bytes: 32 }]);
    setSeq((n) => n + 1);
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
            <path d="M4 8c4-4 12-4 16 0M7 12c2.5-2.5 7.5-2.5 10 0M10 16c1.2-1.2 2.8-1.2 4 0" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Realtime</span>
          <span style={{ marginLeft: "auto", borderRadius: 8, background: status === "open" ? t.accent : status === "wait" ? t.warn : t.bad, color: "#141414", fontSize: 10, fontWeight: 650, padding: "3px 8px" }}>
            {status === "open" ? "Open" : status === "wait" ? `Retry ${backoff}s` : "Closed"}
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8, fontFamily: MONO, fontSize: 10 }}>
          <span style={{ width: 6, height: 6, borderRadius: 99, background: status === "open" ? t.accent : t.warn }} />
          <span style={{ color: t.ink2, flex: 1, overflow: "hidden", textOverflow: "ellipsis" }}>wss://api.oversight.app/v1/realtime</span>
          <span style={{ color: t.muted }}>42 ms</span>
          <button type="button" onClick={drop} style={{ border: 0, background: "transparent", color: t.bad, font: "inherit", fontSize: 11, cursor: "pointer" }}>Drop</button>
        </div>

        <div style={{ display: "flex", gap: 4, marginTop: 8, alignItems: "center" }}>
          {(["in", "out", "ping"] as const).map((k) => (
            <button key={k} type="button" onClick={() => setDir(dir === k ? "all" : k)} style={{ border: `1px solid ${dir === k ? t.accent : t.line}`, background: dir === k ? t.accentSoft : "transparent", color: t.ink, borderRadius: 6, font: "inherit", fontSize: 10, padding: "3px 6px", cursor: "pointer" }}>
              {k === "in" ? "↓ In" : k === "out" ? "↑ Out" : "○ Ping"}
            </button>
          ))}
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter frames" style={{ flex: 1, minWidth: 0, border: `1px solid ${t.line}`, background: t.sunken, color: t.ink, borderRadius: 6, font: "inherit", fontSize: 10, padding: "4px 6px" }} />
          <button type="button" aria-label="Pause" onClick={() => setPaused((v) => !v)} style={{ border: `1px solid ${t.line}`, background: paused ? t.accentSoft : "transparent", color: t.ink, borderRadius: 6, width: 22, height: 22, cursor: "pointer" }}>{paused ? "▶" : "❚❚"}</button>
          <button type="button" aria-label="Clear" onClick={() => setFrames([])} style={{ border: `1px solid ${t.line}`, background: "transparent", color: t.muted, borderRadius: 6, width: 22, height: 22, cursor: "pointer" }}>⌫</button>
        </div>

        <div style={{ marginTop: 8, background: t.sunken, border: `1px solid ${t.line}`, borderRadius: 10, maxHeight: 168, overflow: "auto" }}>
          {shown.map((f) => {
            const color = f.dir === "in" ? t.ok : f.dir === "out" ? t.accent : t.warn;
            return (
              <button key={f.id} type="button" onClick={() => setOpen(open === f.id ? null : f.id)} style={{ width: "100%", display: "block", textAlign: "left", border: 0, borderBottom: `1px solid ${t.line}`, background: "transparent", color: t.ink, font: "inherit", padding: "5px 8px", cursor: "pointer" }}>
                <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  <span style={{ color, width: 12 }}>{f.dir === "in" ? "↓" : f.dir === "out" ? "↑" : "○"}</span>
                  <span style={{ flex: 1, fontFamily: MONO, fontSize: 10, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.text}</span>
                  <span style={{ fontFamily: MONO, fontSize: 9, color: t.muted }}>{f.bytes} B</span>
                </div>
                {open === f.id && <pre style={{ margin: "4px 0 0 18px", fontFamily: MONO, fontSize: 10, color: t.accent, whiteSpace: "pre-wrap" }}>{pretty(f.text)}</pre>}
              </button>
            );
          })}
          {shown.length === 0 && <div style={{ padding: 10, fontSize: 11, color: t.muted }}>No frames</div>}
        </div>

        <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
          <input value={draft} onChange={(e) => { setDraft(e.target.value); setError(""); }} onKeyDown={(e) => { if (e.key === "Enter") send(); }} style={{ flex: 1, border: `1px solid ${error ? t.bad : t.line}`, background: t.sunken, color: t.ink, borderRadius: 8, fontFamily: MONO, fontSize: 11, padding: "7px 8px" }} />
          <button type="button" onClick={send} style={{ border: 0, borderRadius: 8, background: t.accent, color: "#141414", font: "inherit", fontSize: 12, fontWeight: 650, padding: "0 12px", cursor: "pointer", boxShadow: t.accentGlow }}>Send</button>
        </div>
        {error && <div style={{ marginTop: 4, fontSize: 10, color: t.bad }}>{error}</div>}
        <div style={{ marginTop: 6, fontFamily: MONO, fontSize: 10, color: t.muted }}>{frames.length} frames · {ins} in · {outs} out{paused ? " · paused" : ""}</div>
      </div>
    </div>
  );
}

function pretty(text: string) {
  try {
    return JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    return text;
  }
}
