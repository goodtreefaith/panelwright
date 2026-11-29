"use client";

// Toast Playground — single file, no dependencies besides React 18+.
// Copy this file into your app as components/toast-playground.tsx and render <ToastPlayground />.

import { useEffect, useState } from "react";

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

type Kind = "success" | "info" | "warning" | "error";
type Pos = "top" | "bottom";

const COPY: Record<Kind, { title: string; body: string; icon: string }> = {
  success: { title: "Invoice sent", body: "INV-2041 was emailed to billing@acme.co", icon: "M5 12.5l4.5 4.5L19 7.5" },
  info: { title: "Sync scheduled", body: "Next import runs at 3:00 AM UTC", icon: "M12 11v7M12 6.5h.01" },
  warning: { title: "Seat limit near", body: "9 of 10 seats are in use", icon: "M12 6v8M12 18h.01" },
  error: { title: "Payment declined", body: "Card ending 4242 was rejected", icon: "M6 6l12 12M18 6L6 18" },
};

export default function ToastPlayground({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [kind, setKind] = useState<Kind>("success");
  const [pos, setPos] = useState<Pos>("top");
  const [duration, setDuration] = useState(3);
  const [shown, setShown] = useState<{ id: number; kind: Kind } | null>(null);
  const [count, setCount] = useState(0);

  const color = (k: Kind) => (k === "success" ? t.ok : k === "info" ? t.accent : k === "warning" ? t.warn : t.bad);

  useEffect(() => {
    if (!shown) return;
    const id = setTimeout(() => setShown(null), duration * 1000);
    return () => clearTimeout(id);
  }, [shown, duration]);

  const fire = () => {
    setCount((c) => c + 1);
    setShown({ id: count + 1, kind });
  };

  const chip = (active: boolean): React.CSSProperties => ({
    border: `1px solid ${active ? t.ink : t.line}`,
    background: active ? t.ink : "transparent",
    color: active ? t.bg : t.muted,
    borderRadius: 6,
    padding: "4px 9px",
    fontSize: 10,
    fontFamily: MONO,
    cursor: "pointer",
  });

  const label: React.CSSProperties = {
    fontSize: 10,
    letterSpacing: "0.12em",
    textTransform: "uppercase",
    fontFamily: MONO,
    color: t.muted,
    marginBottom: 6,
  };

  const live = shown ? COPY[shown.kind] : null;
  const lc = shown ? color(shown.kind) : t.line;

  return (
    <div
      style={{
        width: 340,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          position: "relative",
          height: 96,
          background: t.panel,
          border: `1px dashed ${t.line}`,
          borderRadius: 10,
          overflow: "hidden",
        }}
      >
        {!live && (
          <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontSize: 10.5, color: t.muted, fontFamily: MONO }}>
            preview
          </div>
        )}
        {live && shown && (
          <div
            key={shown.id}
            style={{
              position: "absolute",
              left: 10,
              right: 10,
              [pos]: 10,
              display: "flex",
              gap: 9,
              alignItems: "flex-start",
              background: t.bg,
              border: `1px solid ${lc}55`,
              borderRadius: 9,
              padding: "9px 10px",
              boxShadow: "0 10px 24px -16px rgba(0,0,0,.45)",
              animation: `tp${pos} .3s cubic-bezier(.2,.9,.25,1)`,
            }}
          >
            <span style={{ width: 19, height: 19, borderRadius: 6, background: `${lc}1c`, color: lc, display: "grid", placeItems: "center", flexShrink: 0 }}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={live.icon} />
              </svg>
            </span>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: 11, fontWeight: 590 }}>{live.title}</div>
              <div style={{ fontSize: 10, color: t.muted, marginTop: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{live.body}</div>
            </div>
            <button aria-label="Dismiss toast" onClick={() => setShown(null)} style={{ border: 0, background: "transparent", color: t.muted, cursor: "pointer", padding: 2, display: "grid", placeItems: "center" }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
        )}
      </div>

      <div style={{ marginTop: 14 }}>
        <div style={label}>Type</div>
        <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
          {(["success", "info", "warning", "error"] as Kind[]).map((k) => (
            <button key={k} aria-label={`Type ${k}`} onClick={() => setKind(k)} style={chip(kind === k)}>
              {k}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", gap: 18, marginTop: 12 }}>
        <div>
          <div style={label}>Position</div>
          <div style={{ display: "flex", gap: 5 }}>
            {(["top", "bottom"] as Pos[]).map((p) => (
              <button key={p} aria-label={`Position ${p}`} onClick={() => setPos(p)} style={chip(pos === p)}>
                {p}
              </button>
            ))}
          </div>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ ...label, display: "flex", justifyContent: "space-between" }}>
            <span>Duration</span>
            <span style={{ fontVariantNumeric: "tabular-nums", color: t.ink2 }}>{duration}s</span>
          </div>
          <input
            type="range"
            min={1}
            max={8}
            value={duration}
            aria-label="Toast duration in seconds"
            onChange={(e) => setDuration(Number(e.target.value))}
            style={{ width: "100%", accentColor: t.accent, margin: 0 }}
          />
        </div>
      </div>

      <button
        onClick={fire}
        style={{
          marginTop: 14,
          width: "100%",
          height: 32,
          borderRadius: 8,
          border: 0,
          background: t.ink,
          color: t.bg,
          fontSize: 11.5,
          fontWeight: 550,
          fontFamily: "inherit",
          cursor: "pointer",
        }}
      >
        Show toast
      </button>
      <div style={{ marginTop: 8, fontSize: 9.5, color: t.muted, fontFamily: MONO, textAlign: "center", fontVariantNumeric: "tabular-nums" }}>
        {count} fired this session
      </div>

      <style>{`@keyframes tptop{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}@keyframes tpbottom{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}
