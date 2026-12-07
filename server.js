const express = require("express");
const path = require("path");

const CONFIG = require("./config");

const { processMarketData } = require("./market");
const { analyzeMarket } = require("./analysis");
const { detectStructure } = require("./structure");
const { detectFVG } = require("./fvg");
const { detectOriginCandles } = require("./origin");
const { checkRetest } = require("./retest");
const {
  checkM15Confirmation,
  checkM5Confirmation
} = require("./confirmation");
const { generateSignal } = require("./signal");
const { analyzeNews } = require("./news");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "2mb" }));
app.use(express.static(path.join(__dirname, "public")));

// =====================================
// STATUS SERVER
// =====================================

app.get("/status", (req, res) => {
  res.json({
    status: "ONLINE",
    app: CONFIG.app.name,
    edition: CONFIG.app.edition,
    version: CONFIG.app.version,
    instrument: "XAUUSD",
    source: "TRADINGVIEW",
    timeframes: {
      bias: "1D",
      confirmation: "15M",
      execution: "5M"
    },
    mode: "SIGNAL",
    autoTrading: false
  });
});

app.get("/health", (req, res) => {
  res.json({
    status: "HEALTHY",
    timestamp: new Date().toISOString()
  });
});

app.get("/config", (req, res) => {
  res.json(CONFIG);
});

// =====================================
// MESIN ANALISIS MAREWAK AI
// =====================================

function runAnalysis(payload) {
  // 1. Validasi dan proses data market
  const market = processMarketData(payload);

  // 2. Analisis Daily, M15, dan M5
  const analysis = analyzeMarket(market);

  const direction = analysis.direction;

  // Jika Daily belum memiliki arah
  if (direction === "WAIT") {
    return {
      success: true,
      analysis,
      signal: {
        status: "WAIT",
        reason: "Menunggu bias Daily"
      }
    };
  }

  // 3. Deteksi struktur M5
  const structure = detectStructure(
    market.m5,
    2,
    "5M"
  );

  // 4. Analisis FVG M15
  const m15FVG = detectFVG(market.m15);

  const m15Check = checkM15Confirmation(
    market.m15,
    direction
  );

  const m15 = {
    ...m15Check,

    // FVG hanya diteruskan jika konfirmasi
    // tiga candle terakhir memenuhi aturan M15
    fvg: m15Check.fvgConfirmed
      ? m15FVG.gaps
      : []
  };

  // 5. Deteksi origin candle M5
  const origin = detectOriginCandles(
    market.m5,
    direction
  );

  // 6. Pemeriksaan retest origin
  let retest = {
    retested: false,
    status: "WAITING_RETEST"
  };

  if (
    origin.status === "SINGLE_ORIGIN" &&
    origin.origin
  ) {
    retest = checkRetest({
      origin: origin.origin,
      candles: market.m5,
      direction
    });
  }

  // 7. Analisis FVG M5
  const m5FVG = detectFVG(market.m5);

  const matchingM5Gaps = m5FVG.gaps.filter(
    gap => gap.type === (
      direction === "LONG" ? "BULLISH" : "BEARISH"
    )
  );

  const latestM5Gap =
    matchingM5Gaps[matchingM5Gaps.length - 1];

  // FVG dianggap tidak lagi menahan harga
  // jika zona FVG yang relevan sudah FAILED
  const fvgHeld = latestM5Gap
    ? latestM5Gap.status !== "FAILED"
    : true;

  // 8. Konfirmasi struktur dan FVG M5
  const m5Check = checkM5Confirmation({
    direction,
    structureBreakConfirmed:
      structure.structureBreakConfirmed,
    structureDirection: structure.direction,
    fvgHeld,
    retestedOrigin: retest.retested
  });

  const m5 = {
    ...m5Check,
    latestPrice: market.m5[market.m5.length - 1].close
  };

  // 9. Filter berita
  const news = Array.isArray(payload.newsEvents)
    ? analyzeNews(payload.newsEvents)
    : {
        status: "NEWS_DATA_MISSING",
        blocked: null
      };

  // 10. Hasil akhir sinyal
  const signal = generateSignal({
    daily: analysis.daily,
    m15,
    m5,
    origin,
    retest,
    news
  });

  return {
    success: true,

    instrument: "XAUUSD",

    market: {
      source: "TRADINGVIEW",
      latestPrices: market.latestPrices,
      candleCounts: market.candleCounts
    },

    analysis,

    confirmations: {
      m15,
      structure,
      origin,
      retest,
      m5,
      news
    },

    signal,

    timestamp: new Date().toISOString()
  };
}

// =====================================
// ENDPOINT ANALISIS
// =====================================

app.post("/analyze", (req, res) => {
  try {
    const result = runAnalysis(req.body);

    res.json(result);

  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// =====================================
// TRADINGVIEW WEBHOOK
// =====================================

app.post("/webhook/tradingview", (req, res) => {
  try {
    const secret = process.env.TRADINGVIEW_WEBHOOK_SECRET;

    if (!secret || req.body.secret !== secret) {
      return res.status(401).json({
        success: false,
        error: "Webhook tidak terotorisasi"
      });
    }

    const result = runAnalysis(req.body);

    res.json({
      success: true,
      status: "ANALYSIS_COMPLETED",
      result
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// =====================================
// HALAMAN TIDAK DITEMUKAN
// =====================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "Endpoint tidak ditemukan"
  });
});

// =====================================
// START SERVER
// =====================================

app.listen(PORT, "0.0.0.0", () => {
  console.log("================================");
  console.log("MAREWAK AI XAU EDITION ONLINE");
  console.log("================================");
  console.log("Port:", PORT);
  console.log("Instrument: XAUUSD");
  console.log("Source: TRADINGVIEW");
  console.log("Bias: DAILY");
  console.log("Confirmation: M15");
  console.log("Execution: M5");
  console.log("Mode: SIGNAL ONLY");
  console.log("Auto Trading: DISABLED");
  console.log("================================");
});
