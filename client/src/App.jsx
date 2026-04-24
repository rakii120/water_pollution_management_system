import { useState, useEffect, useCallback } from "react";
import Navbar from "./components/Navbar";
import MapView from "./components/MapView";
import DetailPanel from "./components/DetailPanel";
import Toast from "./components/Toast";
import { getLocations, getStats, refreshData } from "./utils/api";
import "./App.css";

let toastIdCounter = 0;

export default function App() {
  const [locations, setLocations] = useState([]);
  const [stats, setStats] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [flyTo, setFlyTo] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Toast helpers
  const addToast = useCallback((message, type = "info") => {
    const id = ++toastIdCounter;
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Fetch initial data
  const fetchData = useCallback(async () => {
    try {
      const [locs, st] = await Promise.all([getLocations(), getStats()]);
      setLocations(locs);
      setStats(st);
    } catch (err) {
      console.error("Failed to fetch data:", err);
      addToast("Failed to load data. Is the server running?", "error");
    }
  }, [addToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Refresh handler
  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const result = await refreshData();
      addToast(
        `Data refreshed — ${result.readingsAdded} new readings added`,
        "success"
      );
      // Re-fetch everything
      await fetchData();
      // If a location is selected, re-trigger detail panel refresh
      if (selectedId) {
        const currentId = selectedId;
        setSelectedId(null);
        setTimeout(() => setSelectedId(currentId), 50);
      }
    } catch (err) {
      console.error("Refresh failed:", err);
      addToast("Failed to refresh data", "error");
    } finally {
      setRefreshing(false);
    }
  };

  // Select location
  const handleSelectLocation = (id, coords) => {
    setSelectedId(id);
    if (coords) setFlyTo(coords);
  };

  // Close detail panel
  const handleClosePanel = () => {
    setSelectedId(null);
    setFlyTo(null);
  };

  return (
    <>
      <Navbar stats={stats} onRefresh={handleRefresh} refreshing={refreshing} />
      <main className="main-content">
        <MapView
          locations={locations}
          selectedId={selectedId}
          onSelectLocation={handleSelectLocation}
          flyTo={flyTo}
        />
        <DetailPanel locationId={selectedId} onClose={handleClosePanel} />
      </main>
      <Toast toasts={toasts} removeToast={removeToast} />
    </>
  );
}
