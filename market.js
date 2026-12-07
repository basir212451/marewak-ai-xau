
const MARKET_CONFIG = {
  instrument: "XAUUSD",
  source: "TRADINGVIEW",
  timeframe: "1H",
  maxCandles: 500
};

function validateCandles(candles) {
  if (!Array.isArray(candles) || candles.length < 10) {
    throw new Error("Minimal 10 candle diperlukan");
  }

  const normalized = candles.map((c, index) => {
    const values = [
      c.open,
      c.high,
      c.low,
      c.close
    ];

    if (
      !values.every(Number.isFinite) ||
      c.high < c.low ||
      c.high < Math.max(c.open, c.close) ||
      c.low > Math.min(c.open, c.close)
    ) {
      throw new Error(`Candle tidak valid pada index ${index}`);
    }

    return {
      timestamp: c.timestamp ?? null,
      open: c.open,
      high: c.high,
      low: c.low,
      close: c.close,
      volume: Number.isFinite(c.volume) ? c.volume : null
    };
  });

  return normalized.slice(-MARKET_CONFIG.maxCandles);
}

function processMarketData(payload) {
  if (!payload || typeof payload !== "object") {
    throw new Error("Payload market tidak valid");
  }

  if (
    payload.instrument !== MARKET_CONFIG.instrument ||
    payload.timeframe !== MARKET_CONFIG.timeframe
  ) {
    throw new Error("Instrumen atau timeframe tidak sesuai");
  }

  const candles = validateCandles(payload.candles);

  return {
    source: MARKET_CONFIG.source,
    instrument: MARKET_CONFIG.instrument,
    timeframe: MARKET_CONFIG.timeframe,
    totalCandles: candles.length,
    latestPrice: candles[candles.length - 1].close,
    latestCandle: candles[candles.length - 1],
    candles
  };
}

module.exports = {
  MARKET_CONFIG,
  validateCandles,
  processMarketData
};
