"use client";

// GPU Monitor — single file, no dependencies besides React 18+.
// Copy this file into your app as components/gpu-monitor.tsx and render <GpuMonitor />.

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

const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';
const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';

type Gpu = { id: number; util: number; temp: number; mem: number; memTotal: number; fan: number; spark: number[] };

const GPUS: Gpu[] = [
  { id: 0, util: 94, temp: 78, mem: 71.2, memTotal: 80, fan: 4120, spark: [70, 78, 84, 90, 88, 93, 91, 95, 92, 94, 96, 94] },
  { id: 1, util: 88, temp: 74, mem: 66.8, memTotal: 80, fan: 3880, spark: [60, 72, 80, 85, 82, 86, 90, 87, 89, 91, 87, 88] },
  { id: 2, util: 97, temp: 83, mem: 77.4, memTotal: 80, fan: 4640, spark: [82, 88, 92, 95, 94, 96, 98, 97, 99, 96, 97, 97] },
  { id: 3, util: 31, temp: 52, mem: 22.1, memTotal: 80, fan: 1960, spark: [22, 18, 30, 44, 38, 29, 25, 33, 40, 28, 30, 31] },
];

export default function GpuMonitor({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const tempColor = (v: number) => (v >= 80 ? t.bad : v >= 70 ? t.warn : t.ok);
  const avg = Math.round(GPUS.reduce((a, g) => a + g.util, 0) / (GPUS.length || 1));

  const label = { fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase" as const, fontFamily: MONO, color: t.muted };

  const bar = (value: number, max: number, color: string) => (
    <div style={{ height: 4, borderRadius: 999, background: t.panel, overflow: "hidden" }}>
      <div style={{ width: `${Math.min(100, (value / (max || 1)) * 100)}%`, height: "100%", background: color, borderRadius: 999 }} />
    </div>
  );

  return (
    <div
      style={{
        width: 380,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        fontSize: 12,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontWeight: 600, fontSize: 13 }}>GPU cluster</span>
        <span style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted, border: `1px solid ${t.line}`, borderRadius: 4, padding: "1px 5px" }}>
          4× H100
        </span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          avg <span style={{ color: t.ink }}>{avg}%</span>
        </span>
      </div>

      <div style={{ display: "grid", gap: 12, marginTop: 14 }}>
        {GPUS.map((g, i) => (
          <div
            key={g.id}
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 72px",
              gap: 12,
              paddingTop: i === 0 ? 0 : 12,
              borderTop: i === 0 ? "none" : `1px solid ${t.line}`,
            }}
          >
            <div style={{ display: "grid", gap: 7 }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                <span style={{ fontFamily: MONO, fontSize: 11, fontWeight: 600 }}>GPU {g.id}</span>
                <span style={{ fontFamily: MONO, fontSize: 10, color: tempColor(g.temp), fontVariantNumeric: "tabular-nums" }}>{g.temp}°C</span>
                <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
                  fan {g.fan.toLocaleString("en-US")} rpm
                </span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "34px 1fr 36px", alignItems: "center", gap: 8 }}>
                <span style={label}>util</span>
                {bar(g.util, 100, t.accent)}
                <span style={{ fontFamily: MONO, fontSize: 10, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{g.util}%</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "34px 1fr 36px", alignItems: "center", gap: 8 }}>
                <span style={label}>mem</span>
                {bar(g.mem, g.memTotal, g.mem / g.memTotal > 0.9 ? t.warn : t.ink2)}
                <span style={{ fontFamily: MONO, fontSize: 10, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{Math.round(g.mem)}G</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "34px 1fr 36px", alignItems: "center", gap: 8 }}>
                <span style={label}>temp</span>
                {bar(g.temp, 95, tempColor(g.temp))}
                <span style={{ fontFamily: MONO, fontSize: 10, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{g.temp}°</span>
              </div>
            </div>
            <Spark values={g.spark} color={tempColor(g.temp)} />
          </div>
        ))}
      </div>
    </div>
  );
}

function Spark({ values, color }: { values: number[]; color: string }) {
  const w = 72;
  const h = 56;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1 || 1)) * w;
    const y = h - 4 - ((v - min) / (max - min || 1)) * (h - 8);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  return (
    <svg width={w} height={h} style={{ display: "block", alignSelf: "center" }}>
      <polyline points={`0,${h} ${pts.join(" ")} ${w},${h}`} fill={color} opacity="0.12" />
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
