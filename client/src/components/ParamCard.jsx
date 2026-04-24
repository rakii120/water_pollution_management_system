import "./ParamCard.css";

const STATUS_COLORS = {
  safe: "var(--status-safe)",
  warning: "var(--status-moderate)",
  critical: "var(--status-unsafe)",
};

export default function ParamCard({ label, value, unit, idealRange, status, barPercent }) {
  return (
    <div className={`param-card param-${status}`}>
      <div className="param-header">
        <span className="param-label">{label}</span>
        <span
          className="param-status-dot"
          style={{ background: STATUS_COLORS[status] || "var(--text-muted)" }}
        />
      </div>
      <div className="param-value">
        {value ?? "—"} {unit && <small>{unit}</small>}
      </div>
      <div className="param-range">{idealRange}</div>
      <div className="param-bar-bg">
        <div
          className="param-bar"
          style={{
            width: `${Math.min(100, barPercent || 0)}%`,
            background: STATUS_COLORS[status] || "var(--text-muted)",
          }}
        />
      </div>
    </div>
  );
}
