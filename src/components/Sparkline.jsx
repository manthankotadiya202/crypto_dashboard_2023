import React, { memo, useMemo } from "react";
import { trendColor } from "../theme";

/** Lightweight SVG sparkline; no chart library needed for 100 table rows. */
function Sparkline({ data, width = 120, height = 36, label }) {
  const { path, area, trend } = useMemo(() => {
    const pts = (data || []).filter((n) => Number.isFinite(n));
    if (pts.length < 2) return { path: "", area: "", trend: "flat" };
    // Downsample to ~60 points to keep the DOM small.
    const step = Math.max(1, Math.floor(pts.length / 60));
    const sampled = pts.filter((_, i) => i % step === 0);
    if (sampled[sampled.length - 1] !== pts[pts.length - 1]) sampled.push(pts[pts.length - 1]);
    const min = Math.min(...sampled);
    const max = Math.max(...sampled);
    const span = max - min || 1;
    const coords = sampled.map((v, i) => [
      (i / (sampled.length - 1)) * width,
      height - 2 - ((v - min) / span) * (height - 4),
    ]);
    const d = coords
      .map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`)
      .join(" ");
    const first = pts[0];
    const last = pts[pts.length - 1];
    return {
      path: d,
      area: `${d} L${width},${height} L0,${height} Z`,
      trend: last > first ? "up" : last < first ? "down" : "flat",
    };
  }, [data, width, height]);

  if (!path) return null;
  const color = trendColor(trend);
  const gradId = `spark-${trend}`;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={label || `7-day trend ${trend}`}
    >
      <defs>
        <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gradId})`} />
      <path d={path} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

export default memo(Sparkline);
