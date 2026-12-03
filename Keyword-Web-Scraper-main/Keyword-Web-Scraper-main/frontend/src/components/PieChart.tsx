import { PieChart as RePieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { useTheme } from "../contexts/ThemeContext";

const COLORS = ["#7c3aed", "#2563eb", "#10b981", "#f97316", "#ec4899"];

interface Props {
  data: { name: string; value: number }[];
}

function PieChart({ data }: Props) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const tooltipBg = isDark ? "rgba(15, 14, 26, 0.95)" : "rgba(255, 255, 255, 0.95)";
  const tooltipBorder = isDark ? "rgba(255,255,255,0.06)" : "rgba(124,58,237,0.1)";
  const tooltipColor = isDark ? "#f0eef6" : "#1e1b3a";
  const legendColor = isDark ? "#a09cb0" : "#64607a";

  return (
    <ResponsiveContainer width="100%" height={300}>
      <RePieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={4}
          dataKey="value"
          stroke="none"
        >
          {data.map((_entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            background: tooltipBg,
            border: `1px solid ${tooltipBorder}`,
            borderRadius: "10px",
            color: tooltipColor,
            fontSize: "13px",
          }}
        />
        <Legend
          wrapperStyle={{ fontSize: "13px", color: legendColor }}
          iconType="circle"
          iconSize={10}
        />
      </RePieChart>
    </ResponsiveContainer>
  );
}

export default PieChart;
