import React, { useMemo, useState } from "react";
import { Line } from "react-chartjs-2";
import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import {
  Box,
  Button,
  Paper,
  Skeleton,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import useApi from "../hooks/useApi";
import { fetchMarketChart } from "../api/endpoints";
import { formatCompactCurrency, formatPrice } from "../utils/format";
import { palette, trendColor } from "../theme";
import Change from "./Change";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip);

export const RANGES = [
  { label: "24H", days: 1 },
  { label: "7D", days: 7 },
  { label: "30D", days: 30 },
  { label: "90D", days: 90 },
  { label: "1Y", days: 365 },
];

/** Vertical crosshair that follows the tooltip. */
const crosshair = {
  id: "crosshair",
  afterDatasetsDraw(chart) {
    const active = chart.tooltip?.getActiveElements?.();
    if (!active?.length) return;
    const { ctx, chartArea } = chart;
    const x = active[0].element.x;
    ctx.save();
    ctx.strokeStyle = "rgba(230,234,240,0.25)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(x, chartArea.top);
    ctx.lineTo(x, chartArea.bottom);
    ctx.stroke();
    ctx.restore();
  },
};

function labelFor(ts, days) {
  const d = new Date(ts);
  if (days <= 1) return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  if (days <= 90) return d.toLocaleDateString([], { month: "short", day: "numeric" });
  return d.toLocaleDateString([], { month: "short", year: "2-digit" });
}

export default function PriceChart({ coinId, currency }) {
  const [days, setDays] = useState(7);
  const { data, loading, error, refresh } = useApi(
    (opts) => fetchMarketChart(coinId, days, currency, opts),
    [coinId, days, currency]
  );

  const prices = useMemo(() => data?.prices || [], [data]);
  const volumes = useMemo(() => data?.total_volumes || [], [data]);

  const summary = useMemo(() => {
    if (prices.length < 2) return null;
    const values = prices.map((p) => p[1]);
    const first = values[0];
    const last = values[values.length - 1];
    return {
      change: ((last - first) / first) * 100,
      high: Math.max(...values),
      low: Math.min(...values),
      trend: last >= first ? "up" : "down",
    };
  }, [prices]);

  const color = trendColor(summary?.trend);

  const chartData = useMemo(
    () => ({
      labels: prices.map((p) => labelFor(p[0], days)),
      datasets: [
        {
          data: prices.map((p) => p[1]),
          borderColor: color,
          borderWidth: 2,
          pointRadius: 0,
          pointHoverRadius: 4,
          pointHoverBackgroundColor: color,
          tension: 0.25,
          fill: true,
          backgroundColor: (ctx) => {
            const { chart } = ctx;
            const area = chart.chartArea;
            if (!area) return "transparent";
            const g = chart.ctx.createLinearGradient(0, area.top, 0, area.bottom);
            g.addColorStop(0, `${color}55`);
            g.addColorStop(1, `${color}00`);
            return g;
          },
        },
      ],
    }),
    [prices, days, color]
  );

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 400 },
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: "#222B36",
          borderColor: palette.rule,
          borderWidth: 1,
          padding: 10,
          displayColors: false,
          callbacks: {
            title: (items) => {
              const ts = prices[items[0].dataIndex]?.[0];
              return ts ? new Date(ts).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "";
            },
            label: (item) => formatPrice(item.parsed.y, currency),
            afterLabel: (item) => {
              const v = volumes[item.dataIndex]?.[1];
              return v ? `Volume ${formatCompactCurrency(v, currency)}` : "";
            },
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: palette.muted, maxTicksLimit: 7, maxRotation: 0 },
        },
        y: {
          position: "right",
          grid: { color: "rgba(36,48,64,0.6)" },
          border: { display: false },
          ticks: {
            color: palette.muted,
            maxTicksLimit: 6,
            callback: (v) => formatCompactCurrency(v, currency),
          },
        },
      },
    }),
    [prices, volumes, currency]
  );

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
      <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 2, mb: 2 }}>
        <Box sx={{ mr: "auto", display: "flex", gap: 3, flexWrap: "wrap" }}>
          {summary ? (
            <>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Change
                </Typography>
                <Change value={summary.change} size={18} />
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  High
                </Typography>
                <Typography sx={{ fontWeight: 600 }}>{formatPrice(summary.high, currency)}</Typography>
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Low
                </Typography>
                <Typography sx={{ fontWeight: 600 }}>{formatPrice(summary.low, currency)}</Typography>
              </Box>
            </>
          ) : (
            <Skeleton width={260} height={44} />
          )}
        </Box>
        <ToggleButtonGroup
          size="small"
          exclusive
          value={days}
          onChange={(_, v) => v && setDays(v)}
          aria-label="Chart time range"
        >
          {RANGES.map((r) => (
            <ToggleButton key={r.days} value={r.days} sx={{ px: 1.5 }}>
              {r.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Box>

      <Box sx={{ height: { xs: 260, md: 380 }, position: "relative" }}>
        {error && !prices.length ? (
          <Box sx={{ height: "100%", display: "grid", placeItems: "center", textAlign: "center" }}>
            <Box>
              <Typography sx={{ mb: 2 }}>{error}</Typography>
              <Button variant="outlined" onClick={refresh}>
                Try again
              </Button>
            </Box>
          </Box>
        ) : loading || !prices.length ? (
          <Skeleton variant="rounded" height="100%" />
        ) : (
          <Line data={chartData} options={options} plugins={[crosshair]} aria-label="Price chart" role="img" />
        )}
      </Box>
    </Paper>
  );
}
