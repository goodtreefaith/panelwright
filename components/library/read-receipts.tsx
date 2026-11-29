"use client";

// Read Receipts — single file, no dependencies besides React 18+.
// Copy this file into your app as components/read-receipts.tsx and render <ReadReceipts />.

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

type Reader = { name: string; hue: number; at: string };
type Msg = { id: number; mine: boolean; from: string; text: string; time: string; readers: Reader[] };

const PEOPLE: Reader[] = [
  { name: "Noor", hue: 328, at: "9:43 AM" },
  { name: "Felix", hue: 212, at: "9:44 AM" },
  { name: "Ayo", hue: 150, at: "9:47 AM" },
];

const THREAD: Msg[] = [
  { id: 1, mine: false, from: "Noor", text: "Venue confirmed for Friday — 7 PM at The Foundry.", time: "9:38 AM", readers: [] },
  { id: 2, mine: true, from: "You", text: "Perfect. Sending the invite to the whole group now.", time: "9:41 AM", readers: [PEOPLE[0], PEOPLE[1], PEOPLE[2]] },
  { id: 3, mine: true, from: "You", text: "Can everyone reply with dietary needs by tonight?", time: "9:42 AM", readers: [PEOPLE[0], PEOPLE[1]] },
];

export default function ReadReceipts({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [msgs, setMsgs] = useState<Msg[]>(THREAD);
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    const id = setTimeout(() => {
      setMsgs((m) => m.map((x) => (x.id === 3 ? { ...x, readers: PEOPLE } : x)));
    }, 4500);
    return () => clearTimeout(id);
  }, []);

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
      <div style={{ display: "flex", alignItems: "center", gap: 8, paddingBottom: 11, borderBottom: `1px solid ${t.line}` }}>
        <span style={{ width: 26, height: 26, borderRadius: 8, background: `${t.accent}1c`, color: t.accent, display: "grid", placeItems: "center", fontSize: 12 }}>#</span>
        <div>
          <div style={{ fontSize: 12, fontWeight: 600 }}>Friday dinner</div>
          <div style={{ fontSize: 9.5, color: t.muted, fontFamily: MONO }}>4 members</div>
        </div>
      </div>

      <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
        {msgs.map((m) => {
          const all = m.readers.length === PEOPLE.length;
          return (
            <div key={m.id} style={{ display: "flex", flexDirection: "column", alignItems: m.mine ? "flex-end" : "flex-start" }}>
              {!m.mine && <div style={{ fontSize: 9.5, color: t.muted, marginBottom: 3, marginLeft: 4 }}>{m.from}</div>}
              <div
                style={{
                  maxWidth: "82%",
                  fontSize: 11.5,
                  lineHeight: 1.45,
                  padding: "7px 11px",
                  borderRadius: 13,
                  borderBottomRightRadius: m.mine ? 4 : 13,
                  borderBottomLeftRadius: m.mine ? 13 : 4,
                  background: m.mine ? t.ink : t.panel,
                  color: m.mine ? t.bg : t.ink,
                  border: m.mine ? 0 : `1px solid ${t.line}`,
                }}
              >
                {m.text}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4, fontSize: 9.5, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
                <span>{m.time}</span>
                {m.mine && (
                  <button
                    aria-label={`Seen by ${m.readers.length} people`}
                    onClick={() => setOpen(open === m.id ? null : m.id)}
                    style={{ display: "flex", alignItems: "center", gap: 4, border: 0, background: "transparent", padding: 0, cursor: "pointer", color: all ? t.accent : t.muted, fontFamily: "inherit", fontSize: "inherit" }}
                  >
                    <span style={{ display: "flex" }}>
                      {m.readers.map((r, i) => (
                        <span key={r.name} style={{ width: 12, height: 12, borderRadius: 999, background: `hsl(${r.hue} 48% 52%)`, border: `1.5px solid ${t.bg}`, marginLeft: i ? -4 : 0, boxSizing: "content-box", animation: "rrin .25s ease" }} />
                      ))}
                    </span>
                    {all ? "Seen by all" : `Seen ${m.readers.length}/${PEOPLE.length}`}
                  </button>
                )}
              </div>
              {open === m.id && (
                <div style={{ marginTop: 5, padding: "7px 9px", background: t.panel, border: `1px solid ${t.line}`, borderRadius: 9, display: "grid", gap: 4, minWidth: 150, animation: "rrin .2s ease" }}>
                  {PEOPLE.map((p) => {
                    const seen = m.readers.some((r) => r.name === p.name);
                    return (
                      <div key={p.name} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 10.5 }}>
                        <span style={{ width: 14, height: 14, borderRadius: 999, background: `hsl(${p.hue} 48% 52%)`, opacity: seen ? 1 : 0.35 }} />
                        <span style={{ flex: 1, color: seen ? t.ink : t.muted }}>{p.name}</span>
                        <span style={{ fontFamily: MONO, fontSize: 9.5, fontVariantNumeric: "tabular-nums", color: t.muted }}>{seen ? p.at : "delivered"}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <style>{`@keyframes rrin{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}
