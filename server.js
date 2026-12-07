
const express = require("express");
const path = require("path");
const CONFIG = require("./config");
const { analyzeMarket } = require("./analysis");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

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

app.get("/config", (req, res) => {
  res.json(CONFIG);
});

app.get("/health", (req, res) => {
  res.json({
    status: "HEALTHY",
    timestamp: new Date().toISOString()
  });
});

// Endpoint mesin analisis
app.post("/analyze", (req, res) => {
  try {
    const result = analyzeMarket(req.body.candles);
    res.json({
      success: true,
      analysis: result
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("MAREWAK AI XAU EDITION ONLINE");
  console.log("Port:", PORT);
  console.log("Market:", CONFIG.market.instrument);
  console.log("Timeframe:", CONFIG.market.timeframe);
});
