import "./InsightsSection.css";

export default function InsightsSection({ causes, actions }) {
  if (!causes && !actions) return null;

  return (
    <div className="insights-section">
      {causes && causes.length > 0 && (
        <div className="insight-group">
          <h5 className="insight-title">💡 Possible Causes</h5>
          <ul className="insight-list">
            {causes.map((c, i) => (
              <li key={i} className="insight-item" style={{ animationDelay: `${i * 0.08}s` }}>
                {c}
              </li>
            ))}
          </ul>
        </div>
      )}
      {actions && actions.length > 0 && (
        <div className="insight-group">
          <h5 className="insight-title">🎯 Recommended Actions</h5>
          <ul className="insight-list">
            {actions.map((a, i) => (
              <li key={i} className="insight-item" style={{ animationDelay: `${(i + (causes?.length || 0)) * 0.08}s` }}>
                {a}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
