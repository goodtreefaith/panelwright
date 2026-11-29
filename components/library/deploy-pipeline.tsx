"use client";

// Deploy Pipeline — single file, no dependencies besides React 18+.
// Copy this file into your app as components/deploy-pipeline.tsx and render <DeployPipeline />.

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

type Stage = {
  name: string;
  state: "done" | "running" | "failed" | "pending";
  time: string;
  detail: string;
};

const STAGES: Stage[] = [
  { name: "Install", state: "done", time: "18s", detail: "pnpm fetch" },
  { name: "Build", state: "done", time: "42s", detail: "next build" },
  { name: "Test", state: "done", time: "1m 04s", detail: "vitest 214" },
  { name: "Migrate", state: "running", time: "0m 12s", detail: "drizzle up" },
  { name: "Deploy", state: "pending", time: "—", detail: "vercel" },
  { name: "Smoke", state: "pending", time: "—", detail: "playwright" },
];

export default function DeployPipeline({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const done = STAGES.filter((s) => s.state === "done").length;

  const colorFor = (s: Stage["state"]) =>
    s === "done" ? t.ok : s === "running" ? t.accent : s === "failed" ? t.bad : t.muted;

  return (
    <div
      style={{
        width: 380,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ fontWeight: 600, fontSize: 13 }}>Deploy pipeline</div>
        <span
          style={{
            fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
            fontSize: 9.5,
            color: t.muted,
            border: `1px solid ${t.line}`,
            borderRadius: 4,
            padding: "1px 5px",
          }}
        >
          main
        </span>
        <span style={{ marginLeft: "auto", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 10, color: t.muted }}>
          a3f19c2
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 14 }}>
        {STAGES.map((s, i) => {
          const c = colorFor(s.state);
          const active = s.state === "running";
          return (
            <div key={s.name} style={{ display: "flex", alignItems: "center", flex: 1, minWidth: 0 }}>
              <div style={{ position: "relative", flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    height: 4,
                    borderRadius: 999,
                    background: s.state === "done" ? c : s.state === "running" ? t.panel : t.panel,
                    overflow: "hidden",
                    position: "relative",
                  }}
                >
                  {s.state === "running" && (
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        width: "55%",
                        background: c,
                        borderRadius: 999,
                        animation: "dp 1.4s ease-in-out infinite",
                      }}
                    />
                  )}
                  {(s.state === "failed") && (
                    <div style={{ position: "absolute", inset: 0, background: c, borderRadius: 999 }} />
                  )}
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                    marginTop: 6,
                    fontSize: 10,
                    color: s.state === "pending" ? t.muted : t.ink2,
                    whiteSpace: "nowrap",
                  }}
                >
                  <span
                    style={{
                      width: 11,
                      height: 11,
                      borderRadius: 999,
                      border: `1.5px solid ${c}`,
                      background: s.state === "done" ? c : t.bg,
                      display: "grid",
                      placeItems: "center",
                      flexShrink: 0,
                    }}
                  >
                    {s.state === "done" && (
                      <svg width="7" height="7" viewBox="0 0 24 24" fill="none" stroke={t.bg} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                        <path d="m20 6-11 11-5-5" />
                      </svg>
                    )}
                    {active && (
                      <span style={{ width: 3.5, height: 3.5, borderRadius: 999, background: c }} />
                    )}
                  </span>
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{s.name}</span>
                </div>
              </div>
              {i < STAGES.length - 1 && <div style={{ width: 4, flexShrink: 0 }} />}
            </div>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 16,
          paddingTop: 12,
          borderTop: `1px solid ${t.line}`,
          display: "grid",
          gap: 6,
        }}
      >
        {STAGES.slice(0, 4).map((s) => (
          <div
            key={s.name}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
              fontSize: 10.5,
            }}
          >
            <span style={{ color: colorFor(s.state), width: 10, display: "grid", placeItems: "center" }} aria-label={s.state}>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {s.state === "done" ? <path d="m20 6-11 11-5-5" /> : s.state === "running" ? <path d="m9 6 6 6-6 6" /> : <circle cx="12" cy="12" r="7" />}
              </svg>
            </span>
            <span style={{ color: t.ink2 }}>{s.name.toLowerCase()}</span>
            <span style={{ color: t.muted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {s.detail}
            </span>
            <span style={{ marginLeft: "auto", color: s.state === "running" ? t.accent : t.muted }}>
              {s.time}
            </span>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 12, fontSize: 11, color: t.muted }}>
        {done} of {STAGES.length} stages complete · triggered by @mara on{" "}
        <span style={{ color: t.ink2 }}>push to main</span>
      </div>

      <style>{`@keyframes dp{0%{transform:translateX(-40%)}100%{transform:translateX(190%)}}`}</style>
    </div>
  );
}
