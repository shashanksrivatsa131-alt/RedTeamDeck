"use client";

/**
 * Octagonal (or any n>=3) skill radar rendered as inline SVG.
 * Pure client component — no deps, colors come from CSS variables so it
 * themes automatically. Axis values are 0..100 (percent).
 */
export function Radar({ axes, size = 260 }: { axes: { label: string; value: number }[]; size?: number }) {
  const n = axes.length;
  if (n < 3) return null;

  const R = 100; // plot radius in viewBox units
  const angle = (i: number) => ((-90 + (360 / n) * i) * Math.PI) / 180;
  const point = (i: number, r: number): [number, number] => [
    Number((Math.cos(angle(i)) * r).toFixed(2)),
    Number((Math.sin(angle(i)) * r).toFixed(2)),
  ];
  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
  const val = (v: number) => clamp(Number.isFinite(v) ? v : 0, 0, 100);

  const ring = (f: number) => axes.map((_, i) => point(i, R * f).join(",")).join(" ");
  const dataPoints = axes.map((a, i) => point(i, (val(a.value) / 100) * R));

  return (
    <svg
      viewBox="-140 -140 280 280"
      width={size}
      height={size}
      role="img"
      aria-label="Skill radar"
      className="max-w-full"
    >
      {/* grid rings at 25/50/75/100% */}
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <polygon
          key={f}
          points={ring(f)}
          fill="none"
          stroke="var(--edge)"
          strokeWidth={f === 1 ? 1.2 : 0.8}
          opacity={f === 1 ? 0.9 : 0.55}
        />
      ))}

      {/* axis spokes */}
      {axes.map((_, i) => {
        const [x, y] = point(i, R);
        return <line key={i} x1={0} y1={0} x2={x} y2={y} stroke="var(--edge)" strokeWidth={0.8} />;
      })}

      {/* data polygon */}
      <polygon
        points={dataPoints.map((p) => p.join(",")).join(" ")}
        fill="var(--accent)"
        fillOpacity={0.16}
        stroke="var(--accent)"
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      {dataPoints.map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r={2.6} fill="var(--accent)" />
      ))}

      {/* axis labels — clamped inside the padded viewBox */}
      {axes.map((a, i) => {
        const [x, y] = point(i, R + 17);
        const cos = Math.cos(angle(i));
        const sin = Math.sin(angle(i));
        const anchor = cos > 0.35 ? "start" : cos < -0.35 ? "end" : "middle";
        const lx = clamp(x, -132, 132);
        const ly = clamp(y + (sin > 0.4 ? 3 : sin < -0.4 ? -3 : 3), -134, 132);
        return (
          <text
            key={i}
            x={lx}
            y={ly}
            textAnchor={anchor}
            dominantBaseline="middle"
            fontSize={9.5}
            fill="var(--muted)"
            style={{ textTransform: "uppercase", letterSpacing: "0.06em" }}
          >
            {a.label}
          </text>
        );
      })}
    </svg>
  );
}
