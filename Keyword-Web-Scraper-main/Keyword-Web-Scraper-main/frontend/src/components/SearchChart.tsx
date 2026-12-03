import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useTheme } from "../contexts/ThemeContext";

interface Props {
  data: any[];
}

function SearchChart({ data }: Props) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const gridColor = isDark ? "rgba(255,255,255,0.06)" : "rgba(124,58,237,0.08)";
  const axisColor = isDark ? "#6b6785" : "#8985a0";
  const tooltipBg = isDark ? "rgba(15, 14, 26, 0.95)" : "rgba(255, 255, 255, 0.95)";
  const tooltipBorder = isDark ? "rgba(255,255,255,0.06)" : "rgba(124,58,237,0.1)";
  const tooltipColor = isDark ? "#f0eef6" : "#1e1b3a";

  return (
    <ResponsiveContainer width="100%" height={350}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
        <XAxis dataKey="date" tick={{ fill: axisColor, fontSize: 12 }} stroke={gridColor} />
        <YAxis tick={{ fill: axisColor, fontSize: 12 }} stroke={gridColor} />
        <Tooltip
          contentStyle={{
            background: tooltipBg,
            border: `1px solid ${tooltipBorder}`,
            borderRadius: "10px",
            color: tooltipColor,
            fontSize: "13px",
            backdropFilter: "blur(8px)",
          }}
        />
        <Line
          type="monotone"
          dataKey="count"
          stroke="#7c3aed"
          strokeWidth={3}
          dot={{ fill: "#7c3aed", strokeWidth: 0, r: 4 }}
          activeDot={{ r: 6, fill: "#a78bfa", strokeWidth: 0 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

export default SearchChart;