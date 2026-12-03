import "./StatsCard.css";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: string;
  color: string;
}

function StatsCard({ title, value, icon, color }: StatsCardProps) {
  return (
    <div className="stats-card">
      <div className="stats-card-top">
        <div className="stats-card-icon-box" style={{ background: `${color}15`, color: color }}>
          {icon}
        </div>
        <span className="stats-card-title">{title}</span>
      </div>
      <div className="stats-card-value">{value}</div>
      <div className="stats-card-bar">
        <div className="stats-card-bar-fill" style={{ background: color, width: "70%" }}></div>
      </div>
    </div>
  );
}

export default StatsCard;