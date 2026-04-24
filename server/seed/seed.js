/**
 * Database Seeder — Populates SQLite with Indian water body data.
 * Run with: node seed/seed.js
 */
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const path = require('path');

// ── Seed Data: 12 Indian Water Bodies ────────────────────────────
const LOCATIONS = [
  { name: "Dal Lake, Srinagar", latitude: 34.12, longitude: 74.85, type: "lake" },
  { name: "Yamuna River, Delhi", latitude: 28.68, longitude: 77.22, type: "river" },
  { name: "Hussain Sagar, Hyderabad", latitude: 17.42, longitude: 78.47, type: "lake" },
  { name: "Ganga River, Varanasi", latitude: 25.32, longitude: 83.01, type: "river" },
  { name: "Vembanad Lake, Kerala", latitude: 9.58, longitude: 76.39, type: "lake" },
  { name: "Chilika Lake, Odisha", latitude: 19.72, longitude: 85.32, type: "lake" },
  { name: "Sabarmati River, Ahmedabad", latitude: 23.04, longitude: 72.57, type: "river" },
  { name: "Powai Lake, Mumbai", latitude: 19.13, longitude: 72.91, type: "lake" },
  { name: "Brahmaputra River, Guwahati", latitude: 26.18, longitude: 91.75, type: "river" },
  { name: "Pichola Lake, Udaipur", latitude: 24.57, longitude: 73.68, type: "lake" },
  { name: "Cauvery River, Mysuru", latitude: 12.30, longitude: 76.64, type: "river" },
  { name: "Wular Lake, J&K", latitude: 34.37, longitude: 74.59, type: "lake" },
];

// Base water parameters for each location (simulates varied conditions)
const BASE_PARAMS = [
  { pH: 7.2, turbidity: 5.0, do: 8.5 },   // Dal Lake — clean
  { pH: 6.8, turbidity: 35.0, do: 3.5 },   // Yamuna Delhi — polluted
  { pH: 8.1, turbidity: 20.0, do: 5.0 },   // Hussain Sagar — moderate
  { pH: 7.5, turbidity: 28.0, do: 4.2 },   // Ganga Varanasi — moderate-bad
  { pH: 6.9, turbidity: 8.0, do: 7.8 },    // Vembanad — clean
  { pH: 7.8, turbidity: 6.0, do: 9.0 },    // Chilika — clean
  { pH: 5.8, turbidity: 40.0, do: 3.0 },   // Sabarmati — polluted
  { pH: 7.0, turbidity: 18.0, do: 5.5 },   // Powai — moderate
  { pH: 7.3, turbidity: 12.0, do: 7.0 },   // Brahmaputra — mildly elevated
  { pH: 7.6, turbidity: 4.0, do: 8.2 },    // Pichola — clean
  { pH: 7.1, turbidity: 9.0, do: 7.5 },    // Cauvery — clean
  { pH: 6.5, turbidity: 15.0, do: 6.0 },   // Wular — mild
];

function randomVariation(base, range) {
  return Math.round((base + (Math.random() * range * 2 - range)) * 10) / 10;
}

async function seed() {
  const dbPath = process.env.DB_PATH || './aquawatch.db';
  const db = await open({
    filename: path.resolve(__dirname, '..', dbPath),
    driver: sqlite3.Database
  });

  console.log("🌊 SQLite connected for seeding");

  // Create tables
  await db.exec(`
    DROP TABLE IF EXISTS water_data;
    DROP TABLE IF EXISTS locations;
    
    CREATE TABLE locations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      type TEXT NOT NULL
    );

    CREATE TABLE water_data (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      locationId INTEGER NOT NULL,
      pH REAL NOT NULL,
      turbidity REAL NOT NULL,
      dissolvedOxygen REAL NOT NULL,
      timestamp TEXT NOT NULL,
      FOREIGN KEY (locationId) REFERENCES locations(id)
    );
  `);
  console.log("🗑️  Cleared and recreated tables");

  // Insert locations
  const locationIds = [];
  for (const loc of LOCATIONS) {
    const result = await db.run(
      "INSERT INTO locations (name, latitude, longitude, type) VALUES (?, ?, ?, ?)",
      [loc.name, loc.latitude, loc.longitude, loc.type]
    );
    locationIds.push(result.lastID);
  }
  console.log(`📍 Inserted ${locationIds.length} locations`);

  // Generate ~30 historical readings per location
  const now = new Date();
  for (let i = 0; i < locationIds.length; i++) {
    const locId = locationIds[i];
    const base = BASE_PARAMS[i];

    for (let day = 29; day >= 0; day--) {
      const timestamp = new Date(now.getTime() - day * 24 * 60 * 60 * 1000).toISOString();
      await db.run(
        "INSERT INTO water_data (locationId, pH, turbidity, dissolvedOxygen, timestamp) VALUES (?, ?, ?, ?, ?)",
        [
          locId,
          Math.max(2.0, Math.min(12.0, randomVariation(base.pH, 0.4))),
          Math.max(0, randomVariation(base.turbidity, 3.0)),
          Math.max(0, Math.min(14.0, randomVariation(base.do, 0.6))),
          timestamp
        ]
      );
    }
  }

  const readingsCount = await db.get("SELECT COUNT(*) as count FROM water_data");
  console.log(`📊 Inserted ${readingsCount.count} water readings`);
  console.log("✅ Database seeded successfully!");

  await db.close();
  process.exit(0);
}

seed().catch((err) => {
  console.error("❌ Seeding failed:", err);
  process.exit(1);
});
