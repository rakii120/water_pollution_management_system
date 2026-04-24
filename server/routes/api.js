const express = require("express");
const router = express.Router();
const { classifyWater } = require("../utils/pollutionLogic");

// ─── GET /api/locations ─────────────────────────────────────────
// All locations with latest reading + classification
router.get("/locations", async (req, res) => {
  try {
    const locations = await req.db.all("SELECT * FROM locations ORDER BY id");

    const result = await Promise.all(
      locations.map(async (loc) => {
        const latest = await req.db.get(
          "SELECT pH, turbidity, dissolvedOxygen, timestamp FROM water_data WHERE locationId = ? ORDER BY timestamp DESC LIMIT 1",
          [loc.id]
        );

        if (latest) {
          const classification = classifyWater(
            latest.pH,
            latest.turbidity,
            latest.dissolvedOxygen
          );
          return {
            ...loc,
            _id: loc.id, // Compatibility with React frontend expecting _id
            latestReading: {
              pH: latest.pH,
              turbidity: latest.turbidity,
              dissolvedOxygen: latest.dissolvedOxygen,
              timestamp: latest.timestamp,
            },
            classification,
          };
        }

        return {
          ...loc,
          _id: loc.id,
          latestReading: null,
          classification: { status: "unknown", color: "gray", alert: false },
        };
      })
    );

    res.json({ locations: result });
  } catch (err) {
    console.error("GET /locations error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ─── GET /api/data/:locationId ──────────────────────────────────
// Detailed data for one location
router.get("/data/:locationId", async (req, res) => {
  try {
    const location = await req.db.get("SELECT * FROM locations WHERE id = ?", [req.params.locationId]);
    if (!location) {
      return res.status(404).json({ error: "Location not found" });
    }

    const readings = await req.db.all(
      "SELECT pH, turbidity, dissolvedOxygen, timestamp FROM water_data WHERE locationId = ? ORDER BY timestamp ASC",
      [location.id]
    );

    const latest = readings.length
      ? readings[readings.length - 1]
      : null;

    const classification = latest
      ? classifyWater(latest.pH, latest.turbidity, latest.dissolvedOxygen)
      : null;

    let trends = null;
    if (readings.length >= 2) {
      trends = calculateTrends(readings);
    }

    res.json({
      location: { ...location, _id: location.id },
      readings: readings,
      latestReading: latest,
      classification,
      trends,
      readingCount: readings.length,
    });
  } catch (err) {
    console.error("GET /data/:locationId error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ─── POST /api/refresh ──────────────────────────────────────────
// Simulate new sensor readings
router.post("/refresh", async (req, res) => {
  try {
    const locations = await req.db.all("SELECT * FROM locations");
    const now = new Date().toISOString();
    const newReadingsResult = [];

    for (const loc of locations) {
      const latest = await req.db.get(
        "SELECT pH, turbidity, dissolvedOxygen FROM water_data WHERE locationId = ? ORDER BY timestamp DESC LIMIT 1",
        [loc.id]
      );

      if (latest) {
        const newPH = Math.round(
          Math.max(2.0, Math.min(12.0, latest.pH + (Math.random() * 0.6 - 0.3))) * 10
        ) / 10;
        const newTurbidity = Math.round(
          Math.max(0, latest.turbidity + (Math.random() * 10 - 5)) * 10
        ) / 10;
        const newDO = Math.round(
          Math.max(0, Math.min(14.0, latest.dissolvedOxygen + (Math.random() * 1.0 - 0.5))) * 10
        ) / 10;

        await req.db.run(
          "INSERT INTO water_data (locationId, pH, turbidity, dissolvedOxygen, timestamp) VALUES (?, ?, ?, ?, ?)",
          [loc.id, newPH, newTurbidity, newDO, now]
        );

        const classification = classifyWater(newPH, newTurbidity, newDO);
        newReadingsResult.push({
          locationId: loc.id,
          pH: newPH,
          turbidity: newTurbidity,
          dissolvedOxygen: newDO,
          timestamp: now,
          status: classification.status,
        });
      }
    }

    res.json({
      message: "Data refreshed successfully",
      timestamp: now,
      readingsAdded: newReadingsResult.length,
      newReadings: newReadingsResult,
    });
  } catch (err) {
    console.error("POST /refresh error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ─── GET /api/stats ─────────────────────────────────────────────
// Dashboard-wide statistics
router.get("/stats", async (req, res) => {
  try {
    const locations = await req.db.all("SELECT id FROM locations");
    let safeCount = 0;
    let moderateCount = 0;
    let unsafeCount = 0;

    for (const loc of locations) {
      const latest = await req.db.get(
        "SELECT pH, turbidity, dissolvedOxygen FROM water_data WHERE locationId = ? ORDER BY timestamp DESC LIMIT 1",
        [loc.id]
      );

      if (latest) {
        const classification = classifyWater(
          latest.pH,
          latest.turbidity,
          latest.dissolvedOxygen
        );
        if (classification.status === "safe") safeCount++;
        else if (classification.status === "moderate") moderateCount++;
        else unsafeCount++;
      }
    }

    const totalReadingsRow = await req.db.get("SELECT COUNT(*) as count FROM water_data");
    const latestEntry = await req.db.get("SELECT timestamp FROM water_data ORDER BY timestamp DESC LIMIT 1");

    res.json({
      totalLocations: locations.length,
      safeCount,
      moderateCount,
      unsafeCount,
      totalReadings: totalReadingsRow.count,
      latestUpdate: latestEntry ? latestEntry.timestamp : null,
    });
  } catch (err) {
    console.error("GET /stats error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ─── Helper: Calculate Trends ───────────────────────────────────
function calculateTrends(readings) {
  if (readings.length < 2) return null;

  const recent = readings[readings.length - 1];
  const previous = readings[readings.length - 2];

  function trend(current, prev) {
    const diff = current - prev;
    if (Math.abs(diff) < 0.1) return "stable";
    return diff > 0 ? "increasing" : "decreasing";
  }

  return {
    pH: {
      direction: trend(recent.pH, previous.pH),
      change: Math.round((recent.pH - previous.pH) * 100) / 100,
    },
    turbidity: {
      direction: trend(recent.turbidity, previous.turbidity),
      change: Math.round((recent.turbidity - previous.turbidity) * 100) / 100,
    },
    dissolvedOxygen: {
      direction: trend(recent.dissolvedOxygen, previous.dissolvedOxygen),
      change:
        Math.round((recent.dissolvedOxygen - previous.dissolvedOxygen) * 100) /
        100,
    },
  };
}

module.exports = router;
