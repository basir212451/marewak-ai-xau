
function validateOrigin(origin) {
  if (
    !origin ||
    !Number.isFinite(origin.high) ||
    !Number.isFinite(origin.low) ||
    origin.high <= origin.low
  ) {
    throw new Error("Zona origin tidak valid");
  }
}

function checkRetest({
  origin,
  candles,
  direction,
  tolerance = 0
}) {
  validateOrigin(origin);

  if (!Array.isArray(candles) || candles.length === 0) {
    throw new Error("Data candle retest tidak tersedia");
  }

  if (!["LONG", "SHORT"].includes(direction)) {
    throw new Error("Direction harus LONG atau SHORT");
  }

  if (!Number.isFinite(tolerance) || tolerance < 0) {
    throw new Error("Tolerance tidak valid");
  }

  for (const candle of candles) {
    if (
      !candle ||
      ![candle.open, candle.high, candle.low, candle.close]
        .every(Number.isFinite) ||
      candle.high < candle.low ||
      candle.high < Math.max(candle.open, candle.close) ||
      candle.low > Math.min(candle.open, candle.close)
    ) {
      throw new Error("Data candle retest tidak valid");
    }
  }

  const latest = candles[candles.length - 1];

  const zoneHigh = origin.high + tolerance;
  const zoneLow = origin.low - tolerance;

  const touched =
    latest.low <= zoneHigh &&
    latest.high >= zoneLow;

  return {
    direction,
    originZone: {
      high: origin.high,
      low: origin.low
    },
    latestPrice: latest.close,
    retestPriceRange: {
      high: latest.high,
      low: latest.low
    },
    retested: touched,
    status: touched ? "ORIGIN_RETESTED" : "WAITING_RETEST",
    entryAllowed: false
  };
}

module.exports = {
  checkRetest
};
