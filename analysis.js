
function analyzeMarket(candles) {
  if (!Array.isArray(candles) || candles.length < 10) {
    throw new Error("Minimal 10 candle diperlukan");
  }

  for (const candle of candles) {
    const values = [
      candle.open,
      candle.high,
      candle.low,
      candle.close
    ];

    if (
      values.some(v => typeof v !== "number" || !Number.isFinite(v)) ||
      candle.high < candle.low ||
      candle.high < Math.max(candle.open, candle.close) ||
      candle.low > Math.min(candle.open, candle.close)
    ) {
      throw new Error("Format candle OHLC tidak valid");
    }
  }

  const recent = candles.slice(-5);
  const previous = candles.slice(-10, -5);

  const recentAverage =
    recent.reduce((sum, c) => sum + c.close, 0) / recent.length;

  const previousAverage =
    previous.reduce((sum, c) => sum + c.close, 0) / previous.length;

  let bias = "NEUTRAL";

  if (recentAverage > previousAverage) {
    bias = "BULLISH";
  } else if (recentAverage < previousAverage) {
    bias = "BEARISH";
  }

  // Deteksi Fair Value Gap tiga candle
  const fvg = [];

  for (let i = 2; i < candles.length; i++) {
    const first = candles[i - 2];
    const third = candles[i];

    // Bullish FVG
    if (first.high < third.low) {
      fvg.push({
        type: "BULLISH",
        low: first.high,
        high: third.low,
        index: i
      });
    }

    // Bearish FVG
    if (first.low > third.high) {
      fvg.push({
        type: "BEARISH",
        low: third.high,
        high: first.low,
        index: i
      });
    }
  }

  const latestFVG = fvg.length
    ? fvg[fvg.length - 1]
    : null;

  return {
    instrument: "XAUUSD",
    timeframe: "1H",
    bias,
    latestPrice: candles[candles.length - 1].close,
    fvg: latestFVG,
    detectedFVG: fvg.length,
    signal: "WAITING_CONFIRMATION",
    note: "Bias dan FVG bukan sinyal entry otomatis."
  };
}

module.exports = { analyzeMarket };
