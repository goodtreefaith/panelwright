"use client";

// AI Chat — single file, no dependencies besides React 18+.
// Copy this file into your app as components/ai-chat.tsx and render <AiChat />.

import { useRef, useState, type CSSProperties, type ReactNode } from "react";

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

type Msg = { role: "user" | "assistant"; text: string; code?: string; note?: string };

const SEED: Msg[] = [
  { role: "assistant", text: "Hi, I'm Atlas. Ask me anything about your stack." },
  { role: "user", text: "Debounce a search input" },
  {
    role: "assistant",
    text: "Wrap the handler and reset a timer on each keystroke:",
    code: "const onType = debounce((q) => {\n  search(q);\n}, 250);",
    note: "Use 200 to 300 ms for search, and cancel it on unmount.",
  },
];

export default function AiChat({
  theme = "dark",
  accent = { h: 342, s: 0.64, v: 0.99 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [msgs, setMsgs] = useState<Msg[]>(SEED);
  const [draft, setDraft] = useState("");
  const [vote, setVote] = useState<"up" | "down" | null>(null);
  const [copied, setCopied] = useState(false);
  const field = useRef<HTMLInputElement>(null);

  function replyFor(q: string): Msg {
    const lower = q.toLowerCase();
    if (lower.includes("cache")) {
      return {
        role: "assistant",
        text: "Cache the response at the edge and vary on the auth header:",
        code: "export const revalidate = 30;\nheaders.set('Cache-Control', 's-maxage=30');",
        note: "Skip the cache when the request carries a session cookie.",
      };
    }
    return {
      role: "assistant",
      text: "Keep the handler small and return early on empty input:",
      code: "if (!q.trim()) return;\nconst ac = new AbortController();\nfetch(url, { signal: ac.signal });",
      note: "Abort the in-flight request when the query changes.",
    };
  }

  function send() {
    const q = draft.trim();
    if (!q) return;
    setMsgs((m) => [...m, { role: "user", text: q }, replyFor(q)]);
    setDraft("");
    setVote(null);
    setCopied(false);
  }

  const lastAssistant = [...msgs].reverse().find((m) => m.role === "assistant");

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
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(120% 70% at 50% 110%, ${t.accent}22, transparent 55%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <span
          style={{
            width: 28,
            height: 28,
            borderRadius: 999,
            background: `radial-gradient(circle at 40% 35%, ${t.accent}, ${t.accentSoft})`,
            boxShadow: t.accentGlow,
            display: "grid",
            placeItems: "center",
            color: "#fff",
            fontSize: 12,
            fontWeight: 650,
          }}
        >
          A
        </span>
        <span>
          <span style={{ display: "block", fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Atlas</span>
          <span style={{ display: "block", fontSize: 10, color: t.muted, marginTop: 1 }}>Online</span>
        </span>
        <button
          type="button"
          aria-label="New message"
          onClick={() => field.current?.focus()}
          style={iconBtn(t)}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.ink2} strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
          </svg>
        </button>
      </div>

      <div style={{ position: "relative", marginTop: 14, display: "flex", flexDirection: "column", gap: 10 }}>
        {msgs.map((m, i) =>
          m.role === "user" ? (
            <div key={i} style={{ display: "flex", justifyContent: "flex-end" }}>
              <span
                style={{
                  background: t.accent,
                  color: t.dark ? "#2a0c16" : "#fff",
                  borderRadius: 14,
                  padding: "6px 10px",
                  fontSize: 12.5,
                  fontWeight: 560,
                  boxShadow: t.accentGlow,
                }}
              >
                {m.text}
              </span>
            </div>
          ) : (
            <div key={i} style={{ fontSize: 12.5, lineHeight: 1.45, color: t.ink }}>
              <div>{m.text}</div>
              {m.code && (
                <pre
                  style={{
                    margin: "8px 0 0",
                    background: t.sunken,
                    border: `1px solid ${t.line}`,
                    borderRadius: 10,
                    padding: "10px 12px",
                    fontFamily: MONO,
                    fontSize: 11,
                    lineHeight: 1.55,
                    color: t.ink,
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {m.code}
                </pre>
              )}
              {m.note && <div style={{ marginTop: 8, color: t.ink2 }}>{m.note}</div>}
            </div>
          ),
        )}

        <div style={{ display: "flex", gap: 4 }}>
          <Mini
            label={copied ? "Copied" : "Copy"}
            onClick={() => {
              const text = [lastAssistant?.text, lastAssistant?.code, lastAssistant?.note].filter(Boolean).join("\n");
              void navigator.clipboard?.writeText(text);
              setCopied(true);
            }}
            t={t}
          >
            <path d="M8 8h10v12H8z" />
            <path d="M6 16H5a1 1 0 0 1-1-1V4h10v1" />
          </Mini>
          <Mini
            label="Regenerate"
            onClick={() => {
              setMsgs((m) => {
                const cut = [...m];
                const last = cut[cut.length - 1];
                if (last?.role === "assistant") cut.pop();
                const ask = [...cut].reverse().find((x) => x.role === "user")?.text ?? "retry";
                return [...cut, replyFor(ask + " again")];
              });
              setVote(null);
            }}
            t={t}
          >
            <path d="M20 12a8 8 0 1 1-2.2-5.5" />
            <path d="M20 4v6h-6" />
          </Mini>
          <Mini label="Like" onClick={() => setVote(vote === "up" ? null : "up")} t={t} hot={vote === "up"}>
            <path d="M7 11v9H4v-9zM7 11l4-7a2 2 0 0 1 2 2v3h5l-1.4 8H7" />
          </Mini>
          <Mini label="Dislike" onClick={() => setVote(vote === "down" ? null : "down")} t={t} hot={vote === "down"}>
            <path d="M7 13V4h11l1.4 8H13v3a2 2 0 0 1-2 2l-4-7zM7 13H4V4h3" />
          </Mini>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            marginTop: 2,
            background: t.sunken,
            border: `1px solid ${t.line}`,
            borderRadius: 999,
            padding: "4px 4px 4px 12px",
          }}
        >
          <input
            ref={field}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Message Atlas"
            aria-label="Message Atlas"
            style={{
              flex: 1,
              border: 0,
              outline: "none",
              background: "transparent",
              color: t.ink,
              font: "inherit",
              fontSize: 12.5,
              minWidth: 0,
            }}
          />
          <button
            type="submit"
            aria-label="Send"
            style={{
              width: 26,
              height: 26,
              borderRadius: 999,
              border: 0,
              background: t.accent,
              color: t.dark ? "#2a0c16" : "#fff",
              display: "grid",
              placeItems: "center",
              cursor: "pointer",
              boxShadow: t.accentGlow,
            }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
              <path d="M12 19V5M6 11l6-6 6 6" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
}

function iconBtn(t: ReturnType<typeof kit>): CSSProperties {
  return {
    marginLeft: "auto",
    width: 26,
    height: 26,
    borderRadius: 8,
    border: `1px solid ${t.line}`,
    background: "transparent",
    display: "grid",
    placeItems: "center",
    cursor: "pointer",
  };
}

function Mini({
  children,
  onClick,
  label,
  t,
  hot,
}: {
  children: ReactNode;
  onClick: () => void;
  label: string;
  t: ReturnType<typeof kit>;
  hot?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      style={{
        width: 26,
        height: 26,
        border: 0,
        borderRadius: 7,
        background: hot ? t.accentSoft : "transparent",
        color: hot ? t.accent : t.muted,
        display: "grid",
        placeItems: "center",
        cursor: "pointer",
      }}
    >
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {children}
      </svg>
    </button>
  );
}
