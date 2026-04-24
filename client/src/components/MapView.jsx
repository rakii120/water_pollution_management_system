import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet";
import { useEffect } from "react";
import "leaflet/dist/leaflet.css";
import "./MapView.css";

const STATUS_COLORS = {
  safe: "#06d6a0",
  moderate: "#fbbf24",
  unsafe: "#ef4444",
  unknown: "#64748b",
};

// Component to fly-to when a location is selected externally
function FlyToLocation({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo(center, 10, { duration: 1.2 });
    }
  }, [center, map]);
  return null;
}

export default function MapView({ locations, selectedId, onSelectLocation, flyTo }) {
  return (
    <div className="map-container" id="map-wrapper">
      <MapContainer
        center={[22.0, 79.0]}
        zoom={5}
        scrollWheelZoom={true}
        className="map"
        id="map"
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />

        <FlyToLocation center={flyTo} />

        {locations.map((loc) => {
          const status = loc.classification?.status || "unknown";
          const color = STATUS_COLORS[status];
          const isSelected = loc._id === selectedId;

          return (
            <CircleMarker
              key={loc._id}
              center={[loc.latitude, loc.longitude]}
              radius={isSelected ? 14 : 10}
              pathOptions={{
                color: color,
                fillColor: color,
                fillOpacity: isSelected ? 0.9 : 0.6,
                weight: isSelected ? 3 : 2,
              }}
              eventHandlers={{
                click: () => onSelectLocation(loc._id, [loc.latitude, loc.longitude]),
              }}
            >
              <Popup className="custom-popup">
                <div className="popup-content">
                  <span className={`popup-status-dot ${status}`} />
                  <div>
                    <strong>{loc.name}</strong>
                    <span className="popup-type">{loc.type}</span>
                    <span className={`popup-status ${status}`}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </span>
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>

      {/* Map Legend */}
      <div className="map-legend" id="map-legend">
        <h4>Water Quality</h4>
        <div className="legend-item">
          <span className="legend-dot safe" />
          <span>Safe</span>
        </div>
        <div className="legend-item">
          <span className="legend-dot moderate" />
          <span>Moderate</span>
        </div>
        <div className="legend-item">
          <span className="legend-dot unsafe" />
          <span>Polluted</span>
        </div>
      </div>

      {/* Loading overlay */}
      {locations.length === 0 && (
        <div className="map-loading" id="map-loading">
          <div className="loader" />
          <p>Loading monitoring stations…</p>
        </div>
      )}
    </div>
  );
}
