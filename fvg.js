
function detectFVG(candles) {
  if (!Array.isArray(candles) || candles.length < 3) {
    throw new Error("Minimal 3 candle diperlukan");
  }

  const gaps = [];

  for (let i = 2; i < candles.length; i++) {
    const first = candles[i - 2];
    const middle = candles[i - 1];
    const third = candles[i];

    const values = [first, middle, third];

    for (const c of values) {
      if (
        !c ||
        ![c.open, c.high, c.low, c.close].every(Number.isFinite) ||
        c.high < Math.max(c.open, c.close) ||
        c.low > Math.min(c.open, c.close) ||
        c.high < c.low
      ) {
        throw new Error("Data candle OHLC tidak valid");
      }
    }

    // Bullish FVG
    if (first.high < third.low) {
      gaps.push({
        type: "BULLISH",
        low: first.high,
        high: third.low,
        midpoint: (first.high + third.low) / 2,
        index: i,
        status: "OPEN"
      });
    }

    // Bearish FVG
    if (first.low > third.high) {
      gaps.push({
        type: "BEARISH",
        low: third.high,
        high: first.low,
        midpoint: (third.high + first.low) / 2,
        index: i,
        status: "OPEN"
      });
    }
  }

  return {
    total: gaps.length,
    bullish: gaps.filter(g => g.type === "BULLISH").length,
    bearish: gaps.filter(g => g.type === "BEARISH").length,
    gaps
  };
}

module.exports = { detectFVG };
