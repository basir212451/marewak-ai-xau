
const express = require("express");
const { analyzeMarket } = require("./analysis");

const router = express.Router();

let latestAnalysis = null;

router.post("/tradingview", (req, res) => {
  try {
    const secret = process.env.TRADINGVIEW_WEBHOOK_SECRET;

    if (!secret) {
      return res.status(503).json({
        success: false,
        error: "Webhook secret belum dikonfigurasi"
      });
    }

    if (req.body.secret !== secret) {
      return res.status(401).json({
        success: false,
        error: "Unauthorized"
      });
    }

    const result = analyzeMarket(req.body.candles);

    latestAnalysis = {
      receivedAt: new Date().toISOString(),
      analysis: result
    };

    console.log("TradingView data received");

    res.json({
      success: true,
      message: "Market data received",
      analysis: result
    });

  } catch (error) {
    res.status(400).json({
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
