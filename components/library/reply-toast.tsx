"use client";

// Reply Toast — single file, no dependencies besides React 18+.
// Copy this file into your app as components/reply-toast.tsx and render <ReplyToast />.

import { useState } from "react";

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

const Ico = ({ d, s = 12, w = 2 }: { d: string; s?: number; w?: number }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0, display: "block" }}>
    <path d={d} />
  </svg>
);
const CHECK = "M5 12.5l4.5 4.5L19 7.5";
const XMARK = "M6 6l12 12M18 6L6 18";

const QUICK: string[] = ["On it 👍", "Give me 10 min", "Let's sync at 3"];

export default function ReplyToast({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [draft, setDraft] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const [closed, setClosed] = useState(false);

  const send = (text: string) => {
    const v = text.trim();
    if (!v) return;
    setSent(v);
    setDraft("");
  };

  const reset = () => {
    setSent(null);
    setClosed(false);
  };

  if (closed) {
    return (
      <div style={{ width: 340, padding: 22, border: `1px dashed ${t.line}`, borderRadius: 14, textAlign: "center", color: t.muted, fontSize: 11.5, fontFamily: MONO, boxSizing: "border-box" }}>
        notification dismissed ·{" "}
        <button onClick={reset} style={{ border: 0, background: "transparent", color: t.accent, cursor: "pointer", font: "inherit" }}>
          show again
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        width: 340,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 13,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
        animation: "rtin .32s cubic-bezier(.2,.9,.25,1)",
      }}
    >
      <div style={{ display: "flex", gap: 10 }}>
        <div style={{ position: "relative", flexShrink: 0, alignSelf: "flex-start", height: 34 }}>
          <div style={{ width: 34, height: 34, borderRadius: 999, background: "hsl(196 54% 46%)", color: "#fff", display: "grid", placeItems: "center", fontSize: 11, fontWeight: 700 }}>
            JP
          </div>
          <span style={{ position: "absolute", right: -1, bottom: -1, width: 10, height: 10, borderRadius: 999, background: t.ok, border: `2px solid ${t.bg}`, boxSizing: "content-box" }} />
        </div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 600 }}>Jonah Park</span>
            <span style={{ fontSize: 9.5, color: t.muted, fontFamily: MONO }}>#design-crit · now</span>
          </div>
          <div style={{ fontSize: 11.5, color: t.ink2, marginTop: 2, lineHeight: 1.45 }}>
            Can you take a look at the new onboarding flow before standup? I moved the plan picker to step 2.
          </div>
        </div>
        <button aria-label="Dismiss notification" onClick={() => setClosed(true)} style={{ alignSelf: "flex-start", border: 0, background: "transparent", color: t.muted, cursor: "pointer", padding: 0 }}>
          <Ico d={XMARK} s={13} />
        </button>
      </div>

      {sent ? (
        <div style={{ marginTop: 11, display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", background: `${t.ok}12`, border: `1px solid ${t.ok}40`, borderRadius: 9 }}>
          <span style={{ color: t.ok }}><Ico d={CHECK} s={13} /></span>
          <span style={{ fontSize: 11, color: t.ink2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", flex: 1 }}>
            Sent: {sent}
          </span>
          <button onClick={reset} style={{ border: 0, background: "transparent", color: t.muted, fontFamily: MONO, fontSize: 10, cursor: "pointer" }}>
            reset
          </button>
        </div>
      ) : (
        <>
          <div style={{ display: "flex", gap: 5, marginTop: 10, flexWrap: "wrap" }}>
            {QUICK.map((q) => (
              <button
                key={q}
                aria-label={`Quick reply: ${q}`}
                onClick={() => send(q)}
                style={{ border: `1px solid ${t.line}`, background: t.panel, color: t.ink2, borderRadius: 6, padding: "3px 9px", fontSize: 10.5, fontFamily: "inherit", cursor: "pointer" }}
              >
                {q}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(draft);
            }}
            style={{ display: "flex", gap: 6, marginTop: 8 }}
          >
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Reply to Jonah…"
              aria-label="Reply message"
              style={{ flex: 1, minWidth: 0, height: 30, boxSizing: "border-box", borderRadius: 8, border: `1px solid ${t.line}`, background: t.panel, color: t.ink, padding: "0 10px", fontSize: 11.5, fontFamily: "inherit", outline: "none" }}
            />
            <button
              type="submit"
              aria-label="Send reply"
              disabled={!draft.trim()}
              style={{
                width: 30,
                height: 30,
                borderRadius: 8,
                border: 0,
                background: draft.trim() ? t.ink : t.line,
                color: draft.trim() ? t.bg : t.muted,
                cursor: draft.trim() ? "pointer" : "default",
                display: "grid",
                placeItems: "center",
                transition: "background .15s",
              }}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 19V5m0 0l-6 6m6-6l6 6" />
              </svg>
            </button>
          </form>
        </>
      )}

      <style>{`@keyframes rtin{from{opacity:0;transform:translateY(-8px) scale(.98)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}
