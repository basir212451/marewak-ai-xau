
function validateCandles(candles) {
  if (!Array.isArray(candles) || candles.length < 10) {
    throw new Error("Minimal 10 candle diperlukan");
  }

  for (const [index, c] of candles.entries()) {
    const values = [c.open, c.high, c.low, c.close];

    if (
      !values.every(Number.isFinite) ||
      c.high < c.low ||
      c.high < Math.max(c.open, c.close) ||
      c.low > Math.min(c.open, c.close)
    ) {
      throw new Error(`Candle tidak valid pada index ${index}`);
    }
  }
}

function detectSupportResistance(candles, tolerance = 0.5) {
  validateCandles(candles);

  if (!Number.isFinite(tolerance) || tolerance < 0) {
    throw new Error("Tolerance tidak valid");
  }

  const swingHighs = [];
  const swingLows = [];

  for (let i = 2; i < candles.length - 2; i++) {
    const current = candles[i];

    if (
      current.high > candles[i - 1].high &&
      current.high > candles[i - 2].high &&
      current.high > candles[i + 1].high &&
      current.high > candles[i + 2].high
    ) {
      swingHighs.push(current.high);
    }

    if (
      current.low < candles[i - 1].low &&
      current.low < candles[i - 2].low &&
      current.low < candles[i + 1].low &&
      current.low < candles[i + 2].low
    ) {
      swingLows.push(current.low);
    }
  }

  function groupLevels(prices, type) {
    const levels = [];

    for (const price of prices) {
      let level = levels.find(
        item => Math.abs(item.price - price) <= tolerance
      );

      if (!level) {
        level = {
          type,
          price,
          touches: 0
        };

        levels.push(level);
      }

      level.touches++;
      level.price =
        ((level.price * (level.touches - 1)) + price) /
        level.touches;
    }

    return levels.sort((a, b) => b.touches - a.touches);
  }

  return {
    support: groupLevels(swingLows, "SUPPORT"),
    resistance: groupLevels(swingHighs, "RESISTANCE"),
    currentPrice: candles[candles.length - 1].close
  };
}

module.exports = {
  detectSupportResistance
};
