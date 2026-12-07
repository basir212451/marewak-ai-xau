
const express = require("express");
const path = require("path");
const CONFIG = require("./config");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Dashboard frontend
app.use(express.static(path.join(__dirname, "public")));

// Status server
app.get("/status", (req, res) => {
  res.json({
    status: "ONLINE",
    app: CONFIG.app.name,
    edition: CONFIG.app.edition,
    version: CONFIG.app.version,
    market: CONFIG.market.instrument,
    timeframe: CONFIG.market.timeframe,
    mode: CONFIG.trading.mode
  });
});

// Konfigurasi sistem
app.get("/config", (req, res) => {
  res.json(CONFIG);
});

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "HEALTHY",
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("--------------------------------");
  console.log(" MAREWAK AI XAU EDITION");
  console.log("--------------------------------");
  console.log("Server running on port:", PORT);
  console.log("Instrument:", CONFIG.market.instrument);
  console.log("Timeframe:", CONFIG.market.timeframe);
});
