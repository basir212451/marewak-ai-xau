
const ORIGIN_CONFIG = {
  lookback: 30,
  impulseMultiplier: 1.8,
  minimumBodyRatio: 0.6
};

function validateCandles(candles) {
  if (!Array.isArray(candles) || candles.length < 5) {
    throw new Error("Minimal 5 candle diperlukan");
  }

  candles.forEach((candle, index) => {
    if (
      !candle ||
      ![
        candle.open,
        candle.high,
        candle.low,
        candle.close
      ].every(Number.isFinite) ||
      candle.high < candle.low ||
      candle.high < Math.max(candle.open, candle.close) ||
      candle.low > Math.min(candle.open, candle.close)
    ) {
      throw new Error(`Candle tidak valid pada index ${index}`);
    }
  });
}

function getCandleBody(candle) {
  return Math.abs(candle.close - candle.open);
}

function getAverageBody(candles) {
  if (candles.length === 0) return 0;

  return candles.reduce(
    (total, candle) => total + getCandleBody(candle),
    0
  ) / candles.length;
}

function getCandleDirection(candle) {
  if (candle.close > candle.open) return "BULLISH";
  if (candle.close < candle.open) return "BEARISH";
  return "NEUTRAL";
}

function isImpulse(candle, averageBody) {
  const range = candle.high - candle.low;
  const body = getCandleBody(candle);

  if (range <= 0 || averageBody <= 0) return false;

  return (
    body >= averageBody * ORIGIN_CONFIG.impulseMultiplier &&
    body / range >= ORIGIN_CONFIG.minimumBodyRatio
  );
}

function detectOriginCandles(candles, direction) {
  validateCandles(candles);

  if (!["LONG", "SHORT"].includes(direction)) {
    throw new Error("Direction harus LONG atau SHORT");
  }

  const data = candles.slice(-ORIGIN_CONFIG.lookback);
  const candidates = [];

  for (let i = 5; i < data.length; i++) {
    const impulse = data[i];
    const origin = data[i - 1];

    const averageBody = getAverageBody(data.slice(i - 5, i));

    const correctImpulse =
      direction === "LONG"
        ? getCandleDirection(impulse) === "BULLISH"
        : getCandleDirection(impulse) === "BEARISH";

    const oppositeOrigin =
      direction === "LONG"
        ? getCandleDirection(origin) === "BEARISH"
        : getCandleDirection(origin) === "BULLISH";

    if (
      correctImpulse &&
      oppositeOrigin &&
      isImpulse(impulse, averageBody)
    ) {
      candidates.push({
        index: i - 1,
        direction,
        origin: {
          open: origin.open,
          high: origin.high,
          low: origin.low,
          close: origin.close
        },
        impulse: {
          open: impulse.open,
          high: impulse.high,
          low: impulse.low,
          close: impulse.close
        }
      });
    }
  }

  if (candidates.length === 0) {
    return {
      valid: false,
      status: "NO_ORIGIN",
      origin: null,
      candidates: []
    };
  }

  if (candidates.length > 1) {
    return {
      valid: false,
      status: "MULTIPLE_ORIGIN",
      origin: null,
      candidates
    };
  }

  return {
    valid: true,
    status: "SINGLE_ORIGIN",
    origin: candidates[0].origin,
    candidates
  };
}

module.exports = {
  ORIGIN_CONFIG,
  detectOriginCandles
};
