"use client";

// Workflow Graph — single file, no dependencies besides React 18+.
// Copy this file into your app as components/workflow-graph.tsx and render <WorkflowGraph />.

import { useEffect, useId, useRef, useState } from "react";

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

function tone(a: Accent, l: number, alpha?: number) {
  return alpha === undefined
    ? `hsl(${a.h} ${a.s * 100}% ${l}%)`
    : `hsl(${a.h} ${a.s * 100}% ${l}% / ${alpha})`;
}

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

type NodeId = "webhook" | "retrieve" | "draft" | "confident" | "send" | "human";
type Branch = "yes" | "no";
type GlyphName = "bolt" | "layers" | "spark" | "diamond" | "plane" | "user";
type Pt = { x: number; y: number };

const NH = 36;
const CW = 326;
const CH = 168;

const SPEC: Record<NodeId, { title: string; kind: string; w: number; glyph: GlyphName }> = {
  webhook: { title: "Webhook", kind: "Trigger", w: 90, glyph: "bolt" },
  retrieve: { title: "Retrieve", kind: "Vector search", w: 108, glyph: "layers" },
  draft: { title: "Draft reply", kind: "LLM", w: 112, glyph: "spark" },
  confident: { title: "Confident?", kind: "Condition", w: 110, glyph: "diamond" },
  send: { title: "Send reply", kind: "Action", w: 100, glyph: "plane" },
  human: { title: "To human", kind: "Action", w: 102, glyph: "user" },
};

const START: Record<NodeId, Pt> = {
  webhook: { x: 0, y: 66 },
  retrieve: { x: 100, y: 2 },
  draft: { x: 86, y: 126 },
  confident: { x: 136, y: 62 },
  send: { x: 222, y: 0 },
  human: { x: 220, y: 126 },
};

const ORDER: NodeId[] = ["webhook", "retrieve", "draft", "confident", "send", "human"];

type Edge = { from: NodeId; to: NodeId; label?: Branch };

const EDGES: Edge[] = [
  { from: "webhook", to: "retrieve" },
  { from: "webhook", to: "draft" },
  { from: "retrieve", to: "confident" },
  { from: "draft", to: "confident" },
  { from: "confident", to: "send", label: "yes" },
  { from: "confident", to: "human", label: "no" },
];

const RUN: Record<Branch, { from: NodeId; to: NodeId; a: number; b: number }[]> = {
  yes: [
    { from: "webhook", to: "retrieve", a: 0, b: 0.24 },
    { from: "webhook", to: "draft", a: 0.06, b: 0.3 },
    { from: "retrieve", to: "confident", a: 0.26, b: 0.5 },
    { from: "draft", to: "confident", a: 0.32, b: 0.56 },
    { from: "confident", to: "send", a: 0.58, b: 0.88 },
  ],
  no: [
    { from: "webhook", to: "retrieve", a: 0, b: 0.24 },
    { from: "webhook", to: "draft", a: 0.06, b: 0.3 },
    { from: "retrieve", to: "confident", a: 0.26, b: 0.5 },
    { from: "draft", to: "confident", a: 0.32, b: 0.56 },
    { from: "confident", to: "human", a: 0.58, b: 0.88 },
  ],
};

const DETAIL: Record<NodeId, { meta: string; body: string }> = {
  webhook: { meta: "event=ticket.created", body: "New ticket from Sam · billing" },
  retrieve: { meta: "top_k=4 · index=help", body: "3 articles on refunds" },
  draft: { meta: "model=medium · temp=0.3", body: "\u201cHi Sam, sorry about the double charge.\u201d" },
  confident: { meta: "threshold=0.80", body: "" },
  send: { meta: "channel=email", body: "Queued to sam@northwind.io" },
  human: { meta: "queue=support", body: "Hand off with the draft attached" },
};

function cubic(p0: number, p1: number, p2: number, p3: number, t: number) {
  const u = 1 - t;
  return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
}

type Box = { x: number; y: number; w: number; h: number };

function ports(a: Box, b: Box): { a: Pt; b: Pt } {
  const acx = a.x + a.w / 2;
  const acy = a.y + a.h / 2;
  const bcx = b.x + b.w / 2;
  const bcy = b.y + b.h / 2;
  const dx = bcx - acx;
  const dy = bcy - acy;
  const bRight = b.x >= a.x + a.w - 8;
  const bLeft = b.x + b.w <= a.x + 8;
  const bBelow = b.y >= a.y + a.h - 8;
  const bAbove = b.y + b.h <= a.y + 8;
  if (Math.abs(dx) >= Math.abs(dy)) {
    if (dx >= 0 && bRight) return { a: { x: a.x + a.w, y: acy }, b: { x: b.x, y: bcy } };
    if (dx < 0 && bLeft) return { a: { x: a.x, y: acy }, b: { x: b.x + b.w, y: bcy } };
  }
  if (dy >= 0 && bBelow) return { a: { x: acx, y: a.y + a.h }, b: { x: bcx, y: b.y } };
  if (dy < 0 && bAbove) return { a: { x: acx, y: a.y }, b: { x: bcx, y: b.y + b.h } };
  if (bRight) return { a: { x: a.x + a.w, y: acy }, b: { x: b.x, y: bcy } };
  if (bAbove) return { a: { x: acx, y: a.y }, b: { x: bcx, y: b.y + b.h } };
  if (bBelow) return { a: { x: acx, y: a.y + a.h }, b: { x: bcx, y: b.y } };
  return { a: { x: a.x + a.w, y: acy }, b: { x: b.x, y: bcy } };
}

function curve(a: Pt, b: Pt) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const vertical = Math.abs(dy) > Math.abs(dx);
  const pull = Math.max(24, (vertical ? Math.abs(dy) : Math.abs(dx)) * 0.5);
  const c1 = vertical
    ? { x: a.x, y: a.y + pull * (dy >= 0 ? 1 : -1) }
    : { x: a.x + pull * (dx >= 0 ? 1 : -1), y: a.y };
  const c2 = vertical
    ? { x: b.x, y: b.y - pull * (dy >= 0 ? 1 : -1) }
    : { x: b.x - pull * (dx >= 0 ? 1 : -1), y: b.y };
  const d = `M ${a.x} ${a.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${b.x} ${b.y}`;
  const at = (t: number): Pt => ({
    x: cubic(a.x, c1.x, c2.x, b.x, t),
    y: cubic(a.y, c1.y, c2.y, b.y, t),
  });
  return { d, at };
}

function Glyph({ name, size = 13 }: { name: GlyphName; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };
  if (name === "bolt") {
    return (
      <svg {...common}>
        <path d="M13 2.5 5.5 13H12l-1 8.5L19 11h-6.5L13 2.5z" />
      </svg>
    );
  }
  if (name === "layers") {
    return (
      <svg {...common}>
        <path d="m12 3 9 5-9 5L3 8l9-5z" />
        <path d="m3 12 9 5 9-5" />
        <path d="m3 16 9 5 9-5" />
      </svg>
    );
  }
  if (name === "spark") {
    return (
      <svg {...common}>
        <path d="M12 3.2 13.7 8.2 18.8 9.4 13.7 10.8 12 15.8 10.3 10.8 5.2 9.4 10.3 8.2 12 3.2z" />
        <path d="m18 15 .7 1.6 1.8.6-1.8.7L18 19.6l-.7-1.7-1.8-.7 1.8-.6L18 15z" />
      </svg>
    );
  }
  if (name === "diamond") {
    return (
      <svg {...common}>
        <path d="M12 3.2 20.2 12 12 20.8 3.8 12 12 3.2z" />
      </svg>
    );
  }
  if (name === "plane") {
    return (
      <svg {...common}>
        <path d="M21 4 10.2 14.8" />
        <path d="m21 4-6.8 16.2-3.2-6.8L4 10.2 21 4z" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="12" cy="8" r="3.1" />
      <path d="M5.2 19.4c.9-3.2 3.2-4.8 6.8-4.8s5.9 1.6 6.8 4.8" />
    </svg>
  );
}

export default function WorkflowGraph({
  theme = "dark",
  accent = { h: 258, s: 0.61, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const uid = useId().replace(/:/g, "");
  const [pos, setPos] = useState<Record<NodeId, Pt>>(() => ({ ...START }));
  const [sel, setSel] = useState<NodeId>("draft");
  const [route, setRoute] = useState<Branch>("yes");
  const [flying, setFlying] = useState<{ t: number; route: Branch } | null>(null);
  const [log, setLog] = useState({ n: 41, sec: "3.1", result: "reply sent" });
  const drag = useRef<{ id: NodeId; ox: number; oy: number } | null>(null);
  const raf = useRef<number | null>(null);
  const lock = useRef(false);

  useEffect(() => {
    return () => {
      if (raf.current !== null) cancelAnimationFrame(raf.current);
    };
  }, []);

  function box(id: NodeId): Box {
    return { x: pos[id].x, y: pos[id].y, w: SPEC[id].w, h: NH };
  }

  function startRun() {
    if (lock.current) return;
    lock.current = true;
    const taken = route;
    const t0 = performance.now();
    const frame = (now: number) => {
      const p = Math.min(1, (now - t0) / 2700);
      if (p >= 1) {
        lock.current = false;
        raf.current = null;
        setFlying(null);
        setLog((prev) => ({
          n: prev.n + 1,
          sec: "3.1",
          result: taken === "yes" ? "reply sent" : "handed off",
        }));
        return;
      }
      setFlying({ t: p, route: taken });
      raf.current = requestAnimationFrame(frame);
    };
    setFlying({ t: 0, route: taken });
    raf.current = requestAnimationFrame(frame);
  }

  const live = new Set<NodeId>();
  if (flying) {
    RUN[flying.route].forEach((seg) => {
      if (flying.t + 0.02 >= seg.a && flying.t <= seg.b + 0.05) {
        live.add(seg.from);
        live.add(seg.to);
      }
    });
  }

  const packets: { key: string; x: number; y: number }[] = [];
  if (flying) {
    RUN[flying.route].forEach((seg) => {
      if (flying.t < seg.a || flying.t > seg.b) return;
      const u = (flying.t - seg.a) / ((seg.b - seg.a) || 1);
      const ends = ports(box(seg.from), box(seg.to));
      const pt = curve(ends.a, ends.b).at(Math.min(1, Math.max(0, u)));
      packets.push({ key: `${seg.from}-${seg.to}`, ...pt });
    });
  }

  const spec = SPEC[sel];
  const body =
    sel === "confident"
      ? route === "yes"
        ? "score 0.91 · next run takes yes"
        : "score 0.62 · next run takes no"
      : DETAIL[sel].body;
  const runningHere = live.has(sel);
  const onAccent = t.dark ? "#161616" : "#ffffff";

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
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {t.dark && (
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(120% 80% at 50% -20%, ${tone(accent, 66, 0.08)}, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ color: t.accent, display: "grid" }}>
            <Glyph name="spark" />
          </span>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Support auto-reply</span>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6 }}>
            <button
              type="button"
              aria-label="Reset canvas"
              onClick={() => {
                setPos({ ...START });
                setSel("draft");
              }}
              style={{
                width: 26,
                height: 26,
                borderRadius: 999,
                border: `1px solid ${t.lineStrong}`,
                background: t.raised,
                color: t.ink2,
                display: "grid",
                placeItems: "center",
                cursor: "pointer",
                padding: 0,
              }}
            >
              <Glyph name="spark" size={12} />
            </button>
            <button
              type="button"
              onClick={startRun}
              disabled={flying !== null}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                border: 0,
                borderRadius: 999,
                padding: "5px 10px 5px 8px",
                background: t.accent,
                color: onAccent,
                font: "inherit",
                fontSize: 11,
                fontWeight: 650,
                cursor: flying ? "default" : "pointer",
                opacity: flying ? 0.6 : 1,
                boxShadow: `0 0 16px ${tone(accent, 62, 0.35)}`,
              }}
            >
              <svg width="9" height="9" viewBox="0 0 24 24" aria-hidden>
                <path d="M7 4.5v15l13-7.5L7 4.5z" fill="currentColor" />
              </svg>
              {flying ? "Running" : "Run"}
            </button>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8, minHeight: 16 }}>
          {flying ? (
            <>
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 99,
                  background: t.accent,
                  boxShadow: `0 0 8px ${tone(accent, 62, 0.8)}`,
                }}
              />
              <span style={{ fontSize: 11, color: t.ink2 }}>
                Running · {flying.route === "yes" ? "yes branch" : "no branch"}
              </span>
            </>
          ) : (
            <>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={t.ok} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M5 12.5 9.5 17 19 7" />
              </svg>
              <span style={{ fontSize: 11, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>
                Run #{log.n} · {log.sec} s · {log.result}
              </span>
            </>
          )}
        </div>

        <div
          style={{
            position: "relative",
            marginTop: 8,
            height: CH,
            borderRadius: 12,
            background: t.sunken,
            backgroundImage: `radial-gradient(${t.dark ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.16)"} 0.7px, transparent 0.7px)`,
            backgroundSize: "12px 12px",
            overflow: "hidden",
          }}
        >
          <svg
            width={CW}
            height={CH}
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
            aria-hidden
          >
            <defs>
              <marker id={`${uid}-ah`} viewBox="0 0 8 8" markerWidth="6" markerHeight="6" refX="7" refY="4" orient="auto">
                <path d="M0 0.8 L7 4 L0 7.2 Z" fill={t.accent} />
              </marker>
              <marker id={`${uid}-mh`} viewBox="0 0 8 8" markerWidth="6" markerHeight="6" refX="7" refY="4" orient="auto">
                <path d="M0 0.8 L7 4 L0 7.2 Z" fill={t.muted} />
              </marker>
            </defs>
            {EDGES.map((e) => {
              const ends = ports(box(e.from), box(e.to));
              const geom = curve(ends.a, ends.b);
              const travelling =
                flying !== null &&
                RUN[flying.route].some(
                  (s) => s.from === e.from && s.to === e.to && flying.t >= s.a && flying.t <= s.b,
                );
              const hot = e.from === sel || e.to === sel || travelling;
              const spot = e.label ? geom.at(0.58) : null;
              return (
                <g key={`${e.from}-${e.to}`}>
                  <path
                    d={geom.d}
                    fill="none"
                    stroke={hot ? t.accent : t.muted}
                    strokeWidth={hot ? 1.6 : 1.15}
                    strokeOpacity={hot ? 0.95 : 0.7}
                    markerEnd={hot ? `url(#${uid}-ah)` : `url(#${uid}-mh)`}
                  />
                  {e.label && spot && (
                    <text
                      x={spot.x}
                      y={spot.y + (e.label === "yes" ? -8 : 12)}
                      textAnchor="middle"
                      fontSize="8.5"
                      fontFamily={SANS}
                      fill={t.muted}
                      style={{ pointerEvents: "auto", cursor: "pointer" }}
                      onClick={() => {
                        setRoute(e.label as Branch);
                        setSel("confident");
                      }}
                    >
                      {e.label}
                    </text>
                  )}
                </g>
              );
            })}
            {packets.map((p) => (
              <circle
                key={p.key}
                cx={p.x}
                cy={p.y}
                r={3.3}
                fill={t.accent}
                style={{ filter: `drop-shadow(0 0 4px ${tone(accent, 62, 0.9)})` }}
              />
            ))}
          </svg>

          {ORDER.map((id) => {
            const node = SPEC[id];
            const selected = sel === id;
            const on = live.has(id);
            return (
              <div
                key={id}
                onPointerDown={(e) => {
                  if (e.button !== 0) return;
                  e.preventDefault();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setSel(id);
                  drag.current = { id, ox: e.clientX - pos[id].x, oy: e.clientY - pos[id].y };
                }}
                onPointerMove={(e) => {
                  const d = drag.current;
                  if (!d || d.id !== id) return;
                  const x = Math.min(CW - node.w, Math.max(0, e.clientX - d.ox));
                  const y = Math.min(CH - NH, Math.max(0, e.clientY - d.oy));
                  setPos((prev) => (prev[id].x === x && prev[id].y === y ? prev : { ...prev, [id]: { x, y } }));
                }}
                onPointerUp={() => {
                  drag.current = null;
                }}
                style={{
                  position: "absolute",
                  left: pos[id].x,
                  top: pos[id].y,
                  width: node.w,
                  height: NH,
                  boxSizing: "border-box",
                  borderRadius: 8,
                  background: t.dark ? t.raised : t.bg,
                  border: `1px solid ${selected || on ? t.accent : t.lineStrong}`,
                  boxShadow: selected
                    ? `inset 0 1px 0 rgba(255,255,255,0.07), 0 0 16px ${tone(accent, 62, 0.4)}`
                    : `inset 0 1px 0 ${t.dark ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.9)"}`,
                  cursor: "grab",
                  userSelect: "none",
                  touchAction: "none",
                  zIndex: selected ? 2 : 1,
                  transition: "border-color .15s ease, box-shadow .15s ease",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 6, height: "100%", padding: "0 7px" }}>
                  <span style={{ color: t.accent, display: "grid", flex: "0 0 auto" }}>
                    <Glyph name={node.glyph} size={13} />
                  </span>
                  <span style={{ minWidth: 0 }}>
                    <span
                      style={{
                        display: "block",
                        fontSize: 10.5,
                        fontWeight: 600,
                        letterSpacing: "-0.01em",
                        lineHeight: 1.15,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {node.title}
                    </span>
                    <span
                      style={{
                        display: "block",
                        marginTop: 1,
                        fontSize: 8,
                        color: t.muted,
                        lineHeight: 1.15,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {node.kind}
                    </span>
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: 10, paddingTop: 10, borderTop: `1px solid ${t.line}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span
              style={{
                width: 22,
                height: 22,
                borderRadius: 7,
                background: t.accentSoft,
                color: t.accent,
                display: "grid",
                placeItems: "center",
                flex: "0 0 auto",
              }}
            >
              <Glyph name={spec.glyph} size={12} />
            </span>
            <span style={{ fontSize: 12.5, fontWeight: 600, letterSpacing: "-0.01em" }}>{spec.title}</span>
            <span style={{ fontSize: 11, color: t.muted }}>{spec.kind}</span>
            <span
              style={{
                marginLeft: "auto",
                fontSize: 9,
                color: runningHere ? t.accent : t.muted,
                background: runningHere ? t.accentSoft : t.raised,
                border: `1px solid ${runningHere ? t.accent : t.line}`,
                borderRadius: 6,
                padding: "2px 7px",
              }}
            >
              {runningHere ? "Running" : "Idle"}
            </span>
          </div>
          <div style={{ marginTop: 6, fontFamily: MONO, fontSize: 10, color: t.muted }}>{DETAIL[sel].meta}</div>
          <div style={{ marginTop: 3, fontSize: 12.5, lineHeight: 1.35, color: t.ink2 }}>{body}</div>
          {sel === "confident" && (
            <div
              style={{
                display: "flex",
                gap: 1,
                width: "fit-content",
                marginTop: 8,
                padding: 2,
                borderRadius: 7,
                background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)",
                border: `1px solid ${t.line}`,
              }}
            >
              {(["yes", "no"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  aria-pressed={route === r}
                  onClick={() => setRoute(r)}
                  style={{
                    border: 0,
                    borderRadius: 5,
                    padding: "3px 8px",
                    font: "inherit",
                    fontSize: 9.5,
                    cursor: "pointer",
                    background: route === r ? t.raised : "transparent",
                    color: route === r ? t.ink : t.muted,
                    boxShadow: route === r ? `0 1px 0 ${t.lineStrong}` : "none",
                  }}
                >
                  {r === "yes" ? "Yes" : "No"}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
