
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
    const values = [
      candle.open,
      candle.high,
      candle.low,
      candle.close
    ];

    if (
      !values.every(Number.isFinite) ||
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
  const bodies = candles.map(getCandleBody);

  return bodies.reduce((total, body) => total + body, 0) /
    bodies.length;
}

function getCandleDirection(candle) {
  if (candle.close > candle.open) return "BULLISH";
  if (candle.close < candle.open) return "BEARISH";

  return "NEUTRAL";
}

function isImpulse(candle, averageBody) {
  const range = candle.high - candle.low;
  const body = getCandleBody(candle);

  if (range <= 0 || averageBody <= 0) {
    return false;
  }

  const bodyRatio = body / range;

  return (
    body >= averageBody * ORIGIN_CONFIG.impulseMultiplier &&
    bodyRatio >= ORIGIN_CONFIG.minimumBodyRatio
  );
}

function detectOriginCandles(candles, direction) {
  validateCandles(candles);

  if (!["LONG", "SHORT"].includes(direction)) {
    throw new Error("Direction harus LONG atau SHORT");
  }

  const data = candles.slice(-ORIGIN_CONFIG.lookback);
  const candidates = [];

  for (let i = 1; i < data.length; i++) {
    const impulse = data[i];
    const origin = data[i - 1];

    const averageBody = getAverageBody(
      data.slice(Math.max(0, i - 5), i)
    );

    const impulseDirection = getCandleDirection(impulse);
    const originDirection = getCandleDirection(origin);

    const correctImpulse =
      direction === "LONG"
        ? impulseDirection === "BULLISH"
        : impulseDirection === "BEARISH";

    const oppositeOrigin =
      direction === "LONG"
        ? originDirection === "BEARISH"
        : originDirection === "BULLISH";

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
      candidates: []
    };
  }

  if (candidates.length > 1) {
    return {
      valid: false,
      status: "MULTIPLE_ORIGIN",
      candidates
    };
  }

  return {
    valid: true,
    status: "SINGLE_ORIGIN",
    candidates
  };
}

module.exports = {
  ORIGIN_CONFIG,
  detectOriginCandles
};
