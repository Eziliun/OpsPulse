import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { analystLoad, slaTrend } from "./mock-data";

export default function OperationalChart({ variant }: { variant: "sla" | "load" }) {
  if (variant === "sla") {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={slaTrend} margin={{ top: 12, right: 22, left: -14, bottom: 0 }}>
          <CartesianGrid stroke="#eef0f2" vertical={false} />
          <XAxis dataKey="time" tickLine={false} axisLine={false} tick={{ fill: "#6b7280", fontSize: 11 }} />
          <YAxis domain={[92, 100]} tickLine={false} axisLine={false} tick={{ fill: "#6b7280", fontSize: 11 }} tickFormatter={(value) => `${value}%`} />
          <Tooltip contentStyle={{ border: "1px solid #e5e7eb", borderRadius: 8, boxShadow: "0 8px 24px rgba(17,24,39,.08)", fontSize: 12 }} formatter={(value) => [`${value}%`, "Attainment"]} />
          <ReferenceLine y={97} stroke="#d97706" strokeDasharray="4 4" label={{ value: "97% target", position: "insideTopRight", fill: "#92400e", fontSize: 10 }} />
          <Line type="monotone" dataKey="attainment" stroke="#0f766e" strokeWidth={2.5} dot={{ r: 3, fill: "#ffffff", strokeWidth: 2 }} activeDot={{ r: 5 }} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={analystLoad} layout="vertical" margin={{ top: 4, right: 20, left: 4, bottom: 0 }}>
        <CartesianGrid stroke="#eef0f2" horizontal={false} />
        <XAxis type="number" domain={[0, 20]} hide />
        <YAxis dataKey="name" type="category" width={63} axisLine={false} tickLine={false} tick={{ fill: "#374151", fontSize: 11 }} />
        <Tooltip cursor={{ fill: "#f6f7f9" }} contentStyle={{ border: "1px solid #e5e7eb", borderRadius: 8, fontSize: 12 }} formatter={(value) => [`${value} active cases`, "Load"]} />
        <ReferenceLine x={16} stroke="#d97706" strokeDasharray="3 3" />
        <Bar dataKey="active" fill="#0f766e" radius={[0, 4, 4, 0]} barSize={13} background={{ fill: "#edf1f2", radius: 4 }} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  );
}
