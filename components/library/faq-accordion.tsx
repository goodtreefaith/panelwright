"use client";

// FAQ Accordion — single file, no dependencies besides React 18+.
// Copy this file into your app as components/faq-accordion.tsx and render <FaqAccordion />.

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

const FAQ = [
  {
    id: "commercial",
    q: "Can I use the widgets in commercial projects?",
    a: "Yes. Your license covers unlimited commercial projects for you or your clients. Reselling the widgets on their own isn't allowed.",
  },
  {
    id: "frameworks",
    q: "Do they work with Next.js and Remix?",
    a: "Yes. They are React 18 components with no framework lock-in. Drop one into the Next.js app directory or a Remix route and it renders on the server.",
  },
  {
    id: "colours",
    q: "How do I change the colours?",
    a: "Pass an accent with hue, saturation, and value. Fills, glows, and the open state all come from that hue, so one number recolors the card.",
  },
  {
    id: "refund",
    q: "Is there a refund policy?",
    a: "Unused seats are refunded in full within 14 days of purchase. After that, the license can move to another team on the same account.",
  },
  {
    id: "updates",
    q: "Will there be updates?",
    a: "Yes. Fixes ship as they are ready, and a larger release lands each quarter. A license includes a year of updates.",
  },
];

function Thumb({ down }: { down?: boolean }) {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transform: down ? "rotate(180deg)" : undefined }} aria-hidden>
      <path d="M7 11v9H4a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h3z" />
      <path d="M7 11 11 3.4A2.2 2.2 0 0 1 14.4 5V11h4.6a2 2 0 0 1 2 2.3l-.9 6A2 2 0 0 1 18.1 21H7" />
    </svg>
  );
}

export default function FaqAccordion({
  theme = "dark",
  accent = { h: 253, s: 0.56, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const onAccent = t.dark ? "#141414" : "#ffffff";
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>("commercial");
  const [votes, setVotes] = useState<Record<string, "yes" | "no" | undefined>>({});

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return FAQ;
    return FAQ.filter((item) => `${item.q} ${item.a}`.toLowerCase().includes(q));
  }, [query]);

  const vote = (id: string, next: "yes" | "no") => {
    setVotes((prev) => ({ ...prev, [id]: prev[id] === next ? undefined : next }));
  };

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

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <circle cx="12" cy="12" r="9" />
          <path d="M9.5 9a2.5 2.5 0 1 1 3.4 2.3c-.8.4-1.4 1-1.4 1.9V14" />
          <circle cx="12" cy="17" r="0.8" fill={t.accent} stroke="none" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Questions</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
          {shown.length} OF {FAQ.length}
        </span>
      </div>

      <div style={{ position: "relative", marginTop: 12 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.muted} strokeWidth="2" style={{ position: "absolute", left: 10, top: 9 }} aria-hidden>
          <circle cx="11" cy="11" r="6" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search questions..."
          aria-label="Search questions"
          style={{
            width: "100%",
            boxSizing: "border-box",
            border: `1px solid ${t.line}`,
            background: t.sunken,
            color: t.ink,
            borderRadius: 8,
            padding: "8px 10px 8px 30px",
            font: "inherit",
            fontSize: 12.5,
            outline: "none",
          }}
        />
      </div>

      <div style={{ marginTop: 6, position: "relative" }}>
        {shown.length === 0 && (
          <div style={{ padding: "18px 4px", fontSize: 12.5, color: t.muted }}>No questions match that.</div>
        )}
        {shown.map((item) => {
          const isOpen = open === item.id;
          const choice = votes[item.id];
          return (
            <div key={item.id} style={{ borderTop: `1px solid ${t.line}` }}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : item.id)}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 10,
                  border: 0,
                  background: "transparent",
                  color: t.ink,
                  font: "inherit",
                  textAlign: "left",
                  padding: "11px 0",
                  cursor: "pointer",
                }}
              >
                <span style={{ flex: 1, fontSize: 13, fontWeight: 640, letterSpacing: "-0.01em", lineHeight: 1.35 }}>{item.q}</span>
                <IconButton open={isOpen} t={t} onAccent={onAccent}>
                  {isOpen ? (
                    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden><path d="M2 5h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
                  ) : (
                    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden><path d="M5 2v6M2 5h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
                  )}
                </IconButton>
              </button>
              {isOpen && (
                <div style={{ padding: "0 2px 12px" }}>
                  <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.5, color: t.ink2 }}>{item.a}</p>
                  <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ fontSize: 11, color: t.muted, marginRight: 2 }}>Helpful?</span>
                    {([
                      ["yes", "Yes", false],
                      ["no", "No", true],
                    ] as const).map(([id, label, down]) => {
                      const on = choice === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={on}
                          onClick={() => vote(item.id, id)}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                            borderRadius: 8,
                            border: `1px solid ${on ? t.accent : t.line}`,
                            background: on ? t.accentSoft : t.raised,
                            color: on ? t.accent : t.ink2,
                            font: "inherit",
                            fontSize: 11,
                            fontWeight: 600,
                            padding: "4px 8px",
                            cursor: "pointer",
                          }}
                        >
                          <Thumb down={down} />
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function IconButton({
  open,
  t,
  onAccent,
  children,
}: {
  open: boolean;
  t: ReturnType<typeof kit>;
  onAccent: string;
  children: ReactNode;
}) {
  return (
    <span
      style={{
        width: 22,
        height: 22,
        borderRadius: 11,
        flex: "0 0 auto",
        display: "grid",
        placeItems: "center",
        background: open ? t.accent : t.raised,
        color: open ? onAccent : t.ink2,
        boxShadow: open ? t.accentGlow : `inset 0 0 0 1px ${t.line}`,
      }}
    >
      {children}
    </span>
  );
}
