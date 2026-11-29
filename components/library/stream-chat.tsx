"use client";

// Stream Chat — single file, no dependencies besides React 18+.
// Copy this file into your app as components/stream-chat.tsx and render <StreamChat />.

import { useEffect, useRef, useState } from "react";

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

type Msg = { id: number; user: string; hue: number; text: string; badge?: "mod" | "sub" };

const SEED: Msg[] = [
  { id: 1, user: "pixelpanda", hue: 330, text: "that clutch was insane", badge: "sub" },
  { id: 2, user: "kestrel_9", hue: 200, text: "chat is this real??" },
  { id: 3, user: "MODerator_jo", hue: 140, text: "reminder: be kind, no spoilers 🙏", badge: "mod" },
  { id: 4, user: "lunar.fox", hue: 270, text: "GG GG GG", badge: "sub" },
  { id: 5, user: "tomato_tim", hue: 20, text: "who else is watching from Manila 🇵🇭" },
];

const INCOMING: Omit<Msg, "id">[] = [
  { user: "bytewizard", hue: 180, text: "new PB incoming" },
  { user: "pixelpanda", hue: 330, text: "W stream", badge: "sub" },
  { user: "kestrel_9", hue: 200, text: "he's cooking again 🔥" },
  { user: "lunar.fox", hue: 270, text: "clip it!!", badge: "sub" },
];

export default function StreamChat({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [msgs, setMsgs] = useState<Msg[]>(SEED);
  const [draft, setDraft] = useState("");
  const [tick, setTick] = useState(0);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = setInterval(() => {
      setTick((n) => n + 1);
      setMsgs((m) => {
        const next = INCOMING[m.length % INCOMING.length];
        return [...m, { ...next, id: (m[m.length - 1]?.id ?? 0) + 1 }].slice(-40);
      });
    }, 3200);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const el = box.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs]);

  const send = () => {
    const v = draft.trim();
    if (!v) return;
    setMsgs((m) => [...m, { id: (m[m.length - 1]?.id ?? 0) + 1, user: "you", hue: 226, text: v }].slice(-40));
    setDraft("");
  };

  return (
    <div
      style={{
        width: 340,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        overflow: "hidden",
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", borderBottom: `1px solid ${t.line}` }}>
        <span style={{ fontSize: 12, fontWeight: 600 }}>Stream chat</span>
        <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 5, fontSize: 10, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          <span style={{ width: 6, height: 6, borderRadius: 999, background: t.bad }} />
          {(1842 + tick * 3).toLocaleString()} watching
        </span>
      </div>

      <div ref={box} style={{ height: 210, overflowY: "auto", padding: "8px 14px", display: "flex", flexDirection: "column", gap: 5 }}>
        {msgs.map((m) => (
          <div key={m.id} style={{ fontSize: 11.5, lineHeight: 1.45, animation: "scin .22s ease" }}>
            {m.badge && (
              <span
                style={{
                  display: "inline-block",
                  marginRight: 5,
                  fontSize: 8,
                  fontFamily: MONO,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  color: m.badge === "mod" ? t.ok : t.accent,
                  border: `1px solid ${m.badge === "mod" ? t.ok : t.accent}55`,
                  borderRadius: 3,
                  padding: "0 4px",
                  verticalAlign: 1,
                }}
              >
                {m.badge}
              </span>
            )}
            <span style={{ fontWeight: 650, color: `hsl(${m.hue} ${theme === "dark" ? 70 : 52}% ${theme === "dark" ? 68 : 42}%)` }}>{m.user}</span>
            <span style={{ color: t.muted }}>: </span>
            <span style={{ color: t.ink2 }}>{m.text}</span>
          </div>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        style={{ display: "flex", gap: 6, padding: 10, borderTop: `1px solid ${t.line}`, background: t.panel }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          aria-label="Chat message"
          placeholder="Send a message"
          style={{ flex: 1, minWidth: 0, height: 30, boxSizing: "border-box", borderRadius: 8, border: `1px solid ${t.line}`, background: t.bg, color: t.ink, padding: "0 10px", fontSize: 11.5, fontFamily: "inherit", outline: "none" }}
        />
        <button
          type="submit"
          aria-label="Send message"
          disabled={!draft.trim()}
          style={{ height: 30, padding: "0 13px", border: 0, borderRadius: 8, background: draft.trim() ? t.ink : t.line, color: draft.trim() ? t.bg : t.muted, fontSize: 11, fontWeight: 550, fontFamily: "inherit", cursor: draft.trim() ? "pointer" : "default" }}
        >
          Chat
        </button>
      </form>

      <style>{`@keyframes scin{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}
