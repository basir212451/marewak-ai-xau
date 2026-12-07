
function calculateTrend(candles) {
  if (!Array.isArray(candles) || candles.length < 10) {
    throw new Error("Minimal 10 candle diperlukan untuk analisis trend");
  }

  const recent = candles.slice(-5);
  const previous = candles.slice(-10, -5);

  const recentAverage =
    recent.reduce((sum, c) => sum + c.close, 0) / recent.length;

  const previousAverage =
    previous.reduce((sum, c) => sum + c.close, 0) / previous.length;

  if (recentAverage > previousAverage) {
    return "BULLISH";
  }

  if (recentAverage < previousAverage) {
    return "BEARISH";
  }

  return "NEUTRAL";
}

function analyzeMarket(marketData) {
  if (!marketData || typeof marketData !== "object") {
    throw new Error("Data market tidak tersedia");
  }

  const { daily, m15, m5 } = marketData;

  if (
    !Array.isArray(daily) ||
    !Array.isArray(m15) ||
    !Array.isArray(m5)
  ) {
    throw new Error("Data Daily, M15, dan M5 wajib tersedia");
  }

  const dailyBias = calculateTrend(daily);

  const m15Trend = calculateTrend(m15);
  const m5Trend = calculateTrend(m5);

  const latestDaily = daily[daily.length - 1];
  const latestM15 = m15[m15.length - 1];
  const latestM5 = m5[m5.length - 1];

  let direction = "WAIT";

  if (dailyBias === "BULLISH") {
    direction = "LONG";
  } else if (dailyBias === "BEARISH") {
    direction = "SHORT";
  }

  return {
    instrument: "XAUUSD",

    timeframes: {
      bias: "1D",
      confirmation: "15M",
      execution: "5M"
    },

    daily: {
      bias: dailyBias,
      latestPrice: latestDaily.close
    },

    m15: {
      trend: m15Trend,
      latestPrice: latestM15.close,
      candleClosed: latestM15.closed === true
    },

    m5: {
      trend: m5Trend,
      latestPrice: latestM5.close,
      candleClosed: latestM5.closed === true
    },

    direction,

    signal: "WAITING_CONFIRMATION",

    note: direction === "WAIT"
      ? "Menunggu bias Daily yang lebih jelas"
      : "Bias Daily terbaca. Menunggu konfirmasi M15 dan setup M5."
  };
}

module.exports = {
  calculateTrend,
  analyzeMarket
};
