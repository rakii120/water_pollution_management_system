require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const apiRoutes = require("./routes/api");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());

// Start
const start = async () => {
  const db = await connectDB();
  
  // Attach db to request
  app.use((req, res, next) => {
    req.db = db;
    next();
  });

  // Routes
  app.use("/api", apiRoutes);

  // Health check
  app.get("/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date() });
  });

  app.listen(PORT, () => {
    console.log(`🌊 AquaWatch API running on http://localhost:${PORT}`);
  });
};

start();
