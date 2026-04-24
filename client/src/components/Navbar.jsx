import "./Navbar.css";

export default function Navbar({ stats, onRefresh, refreshing }) {
  const formatTime = (ts) => {
    if (!ts) return "—";
    const d = new Date(ts);
    return d.toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <nav className="navbar" id="navbar">
      <div className="navbar-brand">
        <div className="brand-icon">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
          </svg>
        </div>
        <div>
          <h1 className="brand-name">AquaWatch</h1>
          <p className="brand-tagline">Water Pollution Monitoring</p>
        </div>
      </div>

      {stats && (
        <div className="navbar-stats" id="navbar-stats">
          <div className="stat-chip stat-safe">
            <span className="stat-dot safe" />
            <span className="stat-value">{stats.safeCount}</span>
            <span className="stat-label">Safe</span>
          </div>
          <div className="stat-chip stat-moderate">
            <span className="stat-dot moderate" />
            <span className="stat-value">{stats.moderateCount}</span>
            <span className="stat-label">Moderate</span>
          </div>
          <div className="stat-chip stat-unsafe">
            <span className="stat-dot unsafe" />
            <span className="stat-value">{stats.unsafeCount}</span>
            <span className="stat-label">Unsafe</span>
          </div>
          <div className="stat-chip stat-total">
            <span className="stat-value">{stats.totalLocations}</span>
            <span className="stat-label">Stations</span>
          </div>
        </div>
      )}

      <div className="navbar-actions">
        <button
          className={`btn btn-refresh ${refreshing ? "spinning" : ""}`}
          id="btn-refresh"
          title="Refresh Data"
          onClick={onRefresh}
          disabled={refreshing}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="refresh-icon">
            <polyline points="23 4 23 10 17 10" />
            <polyline points="1 20 1 14 7 14" />
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
          </svg>
          <span>{refreshing ? "Refreshing…" : "Refresh"}</span>
        </button>
        <div className="last-updated" id="last-updated">
          <span className="pulse-dot" />
          <span id="update-time">
            {stats ? formatTime(stats.latestUpdate) : "Loading…"}
          </span>
        </div>
      </div>
    </nav>
  );
}
