
const MARKET_CONFIG = {
  instrument: "XAUUSD",
  source: "TRADINGVIEW",

  timeframes: {
    daily: "1D",
    m15: "15M",
    m5: "5M"
  },

  maxCandles: 500
};

function validateCandles(candles, timeframe) {
  if (!Array.isArray(candles) || candles.length < 10) {
    throw new Error(`Data ${timeframe} minimal 10 candle`);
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
      throw new Error(
        `Candle ${timeframe} tidak valid pada index ${index}`
      );
    }

    if (
      c.timestamp !== undefined &&
      c.timestamp !== null &&
      !Number.isFinite(c.timestamp)
    ) {
      throw new Error(
        `Timestamp ${timeframe} tidak valid pada index ${index}`
      );
    }

    return {
      timestamp: c.timestamp ?? null,
      open: c.open,
      high: c.high,
      low: c.low,
      close: c.close,
      volume: Number.isFinite(c.volume) ? c.volume : null,
      closed: c.closed === true
    };
  });

  return normalized.slice(-MARKET_CONFIG.maxCandles);
}

function processMarketData(payload) {
  if (!payload || typeof payload !== "object") {
    throw new Error("Payload market tidak valid");
  }

  if (payload.instrument !== MARKET_CONFIG.instrument) {
    throw new Error("Instrumen harus XAUUSD");
  }

  const daily = validateCandles(
    payload.daily,
    MARKET_CONFIG.timeframes.daily
  );

  const m15 = validateCandles(
    payload.m15,
    MARKET_CONFIG.timeframes.m15
  );

  const m5 = validateCandles(
    payload.m5,
    MARKET_CONFIG.timeframes.m5
  );

  return {
    source: MARKET_CONFIG.source,
    instrument: MARKET_CONFIG.instrument,

    daily,
    m15,
    m5,

    latestPrices: {
      daily: daily[daily.length - 1].close,
      m15: m15[m15.length - 1].close,
      m5: m5[m5.length - 1].close
    },

    candleCounts: {
      daily: daily.length,
      m15: m15.length,
      m5: m5.length
    },

    status: "DATA_READY"
  };
}

module.exports = {
  MARKET_CONFIG,
  validateCandles,
  processMarketData
};

