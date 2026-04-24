import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
});

export async function getLocations() {
  const { data } = await api.get("/locations");
  return data.locations;
}

export async function getLocationData(locationId) {
  const { data } = await api.get(`/data/${locationId}`);
  return data;
}

export async function refreshData() {
  const { data } = await api.post("/refresh");
  return data;
}

export async function getStats() {
  const { data } = await api.get("/stats");
  return data;
}
