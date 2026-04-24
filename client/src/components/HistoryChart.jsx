import { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";
import "./HistoryChart.css";

const PARAMS = [
  { key: "pH", label: "pH", color: "#06d6a0" },
  { key: "turbidity", label: "Turbidity", color: "#fbbf24" },
  { key: "dissolvedOxygen", label: "Dissolved O₂", color: "#00b4d8" },
];

export default function HistoryChart({ readings }) {
  const [activeParam, setActiveParam] = useState("pH");

  if (!readings || readings.length === 0) {
    return (
      <div className="chart-empty">
        <p>No historical data available</p>
      </div>
    );
  }

  const param = PARAMS.find((p) => p.key === activeParam);

  const chartData = readings.map((r, i) => ({
    index: i,
    label: new Date(r.timestamp).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    }),
    value: r[activeParam],
  }));

  return (
    <div className="history-chart">
      <div className="chart-tabs">
        {PARAMS.map((p) => (
          <button
            key={p.key}
            className={`chart-tab ${activeParam === p.key ? "active" : ""}`}
            onClick={() => setActiveParam(p.key)}
            style={
              activeParam === p.key
                ? { borderColor: p.color, color: p.color }
                : {}
            }
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="chart-wrapper">
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
            <defs>
              <linearGradient id={`gradient-${activeParam}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={param.color} stopOpacity={0.3} />
                <stop offset="100%" stopColor={param.color} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 10, fill: "#64748b" }}
              axisLine={{ stroke: "rgba(148,163,184,0.1)" }}
              tickLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fontSize: 10, fill: "#64748b" }}
              axisLine={{ stroke: "rgba(148,163,184,0.1)" }}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                background: "rgba(17,24,39,0.95)",
                border: "1px solid rgba(148,163,184,0.15)",
                borderRadius: "8px",
                fontSize: "0.8rem",
                boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
              }}
              labelStyle={{ color: "#94a3b8", fontWeight: 500 }}
              itemStyle={{ color: param.color }}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke={param.color}
              strokeWidth={2}
              fill={`url(#gradient-${activeParam})`}
              dot={false}
              activeDot={{ r: 4, fill: param.color, stroke: "#0a0e17", strokeWidth: 2 }}
              animationDuration={800}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
