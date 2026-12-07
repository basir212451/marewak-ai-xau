
function validateCandles(candles) {
  if (!Array.isArray(candles) || candles.length < 10) {
    throw new Error("Minimal 10 candle diperlukan");
  }

  candles.forEach((c, i) => {
    const values = [c.open, c.high, c.low, c.close];

    if (
      !values.every(Number.isFinite) ||
      c.high < c.low ||
      c.high < Math.max(c.open, c.close) ||
      c.low > Math.min(c.open, c.close)
    ) {
      throw new Error(`Candle tidak valid pada index ${i}`);
    }
  });
}

function detectLiquidity(candles, tolerance = 0.5) {
  validateCandles(candles);

  if (!Number.isFinite(tolerance) || tolerance < 0) {
    throw new Error("Tolerance tidak valid");
  }

  const highs = [];
  const lows = [];

  for (let i = 2; i < candles.length - 2; i++) {
    const current = candles[i];

    const isSwingHigh =
      current.high > candles[i - 1].high &&
      current.high > candles[i - 2].high &&
      current.high > candles[i + 1].high &&
      current.high > candles[i + 2].high;

    const isSwingLow =
      current.low < candles[i - 1].low &&
      current.low < candles[i - 2].low &&
      current.low < candles[i + 1].low &&
      current.low < candles[i + 2].low;

    if (isSwingHigh) {
      highs.push({
        index: i,
        price: current.high
      });
    }

    if (isSwingLow) {
      lows.push({
        index: i,
        price: current.low
      });
    }
  }

  const pools = [];

  function groupPools(points, type) {
    const groups = [];

    for (const point of points) {
      let group = groups.find(
        item => Math.abs(item.price - point.price) <= tolerance
      );

      if (!group) {
        group = {
          type,
          price: point.price,
          touches: 0,
          indexes: []
        };

        groups.push(group);
      }

      group.touches++;
      group.indexes.push(point.index);
      group.price =
        group.indexes.reduce(
          (sum, index) => sum + (
            type === "BUY_SIDE"
              ? candles[index].high
              : candles[index].low
          ), 0
        ) / group.touches;
    }

    return groups;
  }

  pools.push(
    ...groupPools(highs, "BUY_SIDE"),
    ...groupPools(lows, "SELL_SIDE")
  );

  return {
    buySideLiquidity: pools.filter(p => p.type === "BUY_SIDE"),
    sellSideLiquidity: pools.filter(p => p.type === "SELL_SIDE"),
    totalPools: pools.length
  };
}

module.exports = {
  detectLiquidity
};
