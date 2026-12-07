
const express = require("express");
const router = express.Router();

const { processMarketData } = require("./market");
const { analyzeMarket } = require("./analysis");
const { evaluateSetup } = require("./strategy");
const { detectOriginCandles } = require("./origin");
const { checkM15Confirmation } = require("./confirmation");
const { checkRetest } = require("./retest");

let latestAnalysis = null;

router.post("/tradingview", (req, res) => {
  try {
    const secret = process.env.TRADINGVIEW_WEBHOOK_SECRET;

    if (!secret || req.body.secret !== secret) {
      return res.status(401).json({
        success: false,
        error: "Webhook tidak terotorisasi"
      });
    }

    const market = processMarketData(req.body);

    const analysis = analyzeMarket(market);

    latestAnalysis = {
      receivedAt: new Date().toISOString(),
      market,
      analysis
    };

    return res.json({
      success: true,
      status: "DATA_RECEIVED",
      analysis
    });

  } catch (error) {
    return res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

router.get("/latest", (req, res) => {
  res.json({
    success: true,
    data: latestAnalysis
  });
});

module.exports = router;
