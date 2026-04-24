import { useState, useEffect } from "react";
import ParamCard from "./ParamCard";
import HistoryChart from "./HistoryChart";
import InsightsSection from "./InsightsSection";
import { getLocationData } from "../utils/api";
import "./DetailPanel.css";

const TREND_ARROWS = {
  increasing: "↑",
  decreasing: "↓",
  stable: "→",
};

const TREND_COLORS = {
  increasing: "var(--status-moderate)",
  decreasing: "var(--accent-secondary)",
  stable: "var(--text-muted)",
};

export default function DetailPanel({ locationId, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!locationId) {
      return;
    }
    let cancelled = false;
    setLoading(true);
    getLocationData(locationId)
      .then((d) => {
        if (!cancelled) setData(d);
      })
      .catch((err) => console.error("Detail fetch error:", err))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [locationId]);

  // Empty state
  if (!locationId) {
    return (
      <aside className="detail-panel" id="detail-panel">
        <div className="panel-empty">
          <div className="empty-icon">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
          </div>
          <h3>Select a Location</h3>
          <p>Click on any marker on the map to view detailed water quality data, trends, and recommendations.</p>
        </div>
      </aside>
    );
  }

  // Loading state
  if (loading || !data) {
    return (
      <aside className="detail-panel" id="detail-panel">
        <div className="panel-loading">
          <div className="loader" />
          <p>Loading data…</p>
        </div>
      </aside>
    );
  }

  const { location, readings, latestReading, classification, trends } = data;
  const lr = latestReading;
  const cls = classification;

  // Bar percentages
  const phPercent = lr ? (lr.pH / 14) * 100 : 0;
  const turbPercent = lr ? Math.min(100, (lr.turbidity / 60) * 100) : 0;
  const doPercent = lr ? (lr.dissolvedOxygen / 14) * 100 : 0;

  return (
    <aside className="detail-panel open" id="detail-panel">
      <div className="panel-content">
        {/* Close */}
        <button className="panel-close" onClick={onClose} title="Close panel">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {/* Header */}
        <div className="location-header">
          <div className="location-type-badge">{location.type}</div>
          <h2 className="location-name">{location.name}</h2>
          <p className="location-coords">
            {location.latitude.toFixed(2)}°N, {location.longitude.toFixed(2)}°E
          </p>
        </div>

        {/* Alert Banner */}
        {cls && cls.alert && (
          <div className="alert-banner">
            <div className="alert-icon">🚨</div>
            <div className="alert-text">
              <strong>POLLUTION ALERT</strong>
              <p>Unsafe water quality detected at this location</p>
            </div>
          </div>
        )}

        {/* Status Card */}
        {cls && (
          <div className={`status-card status-${cls.status}`}>
            <div className="status-indicator">
              <div className={`status-circle ${cls.status}`} />
              <div>
                <span className="status-label">{cls.status.toUpperCase()}</span>
                <span className={`severity-badge sev-${cls.severity?.toLowerCase()}`}>
                  {cls.severity} Severity
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Section: Water Parameters */}
        <div className="section-title">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
          </svg>
          Water Parameters
        </div>
        <div className="params-grid">
          <ParamCard
            label="pH Level"
            value={lr?.pH}
            idealRange="Ideal: 6.5 – 8.5"
            status={cls?.parameterStatus?.pH}
            barPercent={phPercent}
          />
          <ParamCard
            label="Turbidity"
            value={lr?.turbidity}
            unit="NTU"
            idealRange="Ideal: < 10 NTU"
            status={cls?.parameterStatus?.turbidity}
            barPercent={turbPercent}
          />
          <ParamCard
            label="Dissolved Oxygen"
            value={lr?.dissolvedOxygen}
            unit="mg/L"
            idealRange="Ideal: > 6.0 mg/L"
            status={cls?.parameterStatus?.dissolvedOxygen}
            barPercent={doPercent}
          />
        </div>

        {/* Section: Trends */}
        {trends && (
          <>
            <div className="section-title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                <polyline points="17 6 23 6 23 12" />
              </svg>
              Trends
            </div>
            <div className="trends-row">
              {[
                { key: "pH", label: "pH" },
                { key: "turbidity", label: "Turbidity" },
                { key: "dissolvedOxygen", label: "DO" },
              ].map(({ key, label }) => (
                <div key={key} className="trend-chip" style={{ borderColor: TREND_COLORS[trends[key]?.direction] }}>
                  <span className="trend-arrow" style={{ color: TREND_COLORS[trends[key]?.direction] }}>
                    {TREND_ARROWS[trends[key]?.direction] || "—"}
                  </span>
                  {label}
                  <span className="trend-change">
                    ({trends[key]?.change > 0 ? "+" : ""}
                    {trends[key]?.change})
                  </span>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Section: Historical Data */}
        <div className="section-title">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="20" x2="18" y2="10" />
            <line x1="12" y1="20" x2="12" y2="4" />
            <line x1="6" y1="20" x2="6" y2="14" />
          </svg>
          Historical Data
        </div>
        <HistoryChart readings={readings} />

        {/* Section: Insights */}
        <div className="section-title">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
          Smart Insights
        </div>
        <InsightsSection causes={cls?.causes} actions={cls?.actions} />
      </div>
    </aside>
  );
}
