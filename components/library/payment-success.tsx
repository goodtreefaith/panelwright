"use client";

// Payment Success — single file, no dependencies besides React 18+.
// Copy this file into your app as components/payment-success.tsx and render <PaymentSuccess />.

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

const ITEMS = [
  { label: "Team plan · 12 seats", amount: 216 },
  { label: "Annual discount", amount: -43.2 },
  { label: "Tax (VAT 12%)", amount: 20.7 },
];

export default function PaymentSuccess({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const total = ITEMS.reduce((a, i) => a + i.amount, 0);

  return (
    <div
      style={{
        width: 330,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 18,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* perforation */}
      <div style={{ position: "absolute", left: -6, top: 128, width: 12, height: 12, borderRadius: 999, background: t.panel, border: `1px solid ${t.line}` }} />
      <div style={{ position: "absolute", right: -6, top: 128, width: 12, height: 12, borderRadius: 999, background: t.panel, border: `1px solid ${t.line}` }} />

      <div style={{ display: "grid", placeItems: "center", paddingTop: 2 }}>
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: 999,
            background: `${t.ok}16`,
            display: "grid",
            placeItems: "center",
            animation: "pspop 0.45s cubic-bezier(.2,1.3,.4,1)",
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={t.ok} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="m20 6-11 11-5-5" strokeDasharray="24" strokeDashoffset="0">
              <animate attributeName="stroke-dashoffset" from="24" to="0" dur="0.45s" fill="freeze" />
            </path>
          </svg>
        </div>
        <div style={{ fontSize: 13.5, fontWeight: 600, marginTop: 9 }}>Payment successful</div>
        <div style={{ fontSize: 10.5, color: t.muted, marginTop: 2 }}>Receipt sent to faith@acme.com</div>
      </div>

      <div style={{ marginTop: 14, paddingTop: 12, borderTop: `1px dashed ${t.line}`, display: "grid", gap: 6 }}>
        {ITEMS.map((i) => (
          <div key={i.label} style={{ display: "flex", fontSize: 10.5 }}>
            <span style={{ color: t.ink2 }}>{i.label}</span>
            <span
              style={{
                marginLeft: "auto",
                fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
                color: i.amount < 0 ? t.ok : t.muted,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {i.amount < 0 ? "−" : ""}${Math.abs(i.amount).toFixed(2)}
            </span>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "baseline", marginTop: 10, paddingTop: 10, borderTop: `1px solid ${t.line}` }}>
        <span style={{ fontSize: 11.5, color: t.ink2 }}>Total paid</span>
        <span style={{ marginLeft: "auto", fontSize: 20, fontWeight: 600, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums" }}>
          ${total.toFixed(2)}
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 10, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 9, color: t.muted }}>
        <span style={{ border: `1px solid ${t.line}`, borderRadius: 3, padding: "1px 4px" }}>visa ··4242</span>
        <span>·</span>
        <span>inv_1Qx8fA2e</span>
        <span>·</span>
        <span>Nov 29, 2026</span>
      </div>

      <div style={{ display: "flex", gap: 6, marginTop: 13 }}>
        <button
          style={{
            flex: 1,
            border: 0,
            background: t.ink,
            color: t.bg,
            borderRadius: 7,
            padding: "8px 0",
            fontSize: 11.5,
            fontWeight: 550,
            font: "inherit",
            cursor: "pointer",
          }}
        >
          Download receipt
        </button>
        <button
          style={{
            border: `1px solid ${t.line}`,
            background: "transparent",
            color: t.ink2,
            borderRadius: 7,
            padding: "8px 11px",
            fontSize: 11.5,
            font: "inherit",
            cursor: "pointer",
          }}
        >
          Done
        </button>
      </div>

      <style>{`@keyframes pspop{from{transform:scale(.6);opacity:0}to{transform:scale(1);opacity:1}}`}</style>
    </div>
  );
}
