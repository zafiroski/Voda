"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type ChartPoint = { date: string; value: number | null };

const ParameterChart = ({
  title,
  unit,
  data,
  min,
  max,
}: {
  title: string;
  unit: string;
  data: ChartPoint[];
  min?: number | null;
  max?: number | null;
}) => (
  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
    <div className="mb-2 flex items-baseline justify-between">
      <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
      <span className="text-xs text-slate-400">{unit}</span>
    </div>
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={data} margin={{ top: 5, right: 10, bottom: 5, left: -10 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#64748b" }} />
        <YAxis tick={{ fontSize: 11, fill: "#64748b" }} width={40} />
        <Tooltip
          contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e2e8f0" }}
          labelStyle={{ color: "#0f172a" }}
        />
        {typeof min === "number" && (
          <ReferenceLine y={min} stroke="#f59e0b" strokeDasharray="4 4" />
        )}
        {typeof max === "number" && (
          <ReferenceLine y={max} stroke="#ef4444" strokeDasharray="4 4" />
        )}
        <Line
          type="monotone"
          dataKey="value"
          stroke="#0ea5e9"
          strokeWidth={2}
          dot={{ r: 3 }}
          connectNulls
        />
      </LineChart>
    </ResponsiveContainer>
  </div>
);

export default ParameterChart;
