
function validateCandles(candles, timeframe) {
  if (!Array.isArray(candles) || candles.length < 3) {
    throw new Error(`Data candle ${timeframe} minimal 3 candle`);
  }

  for (const [index, candle] of candles.entries()) {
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
      throw new Error(
        `Candle ${timeframe} tidak valid pada index ${index}`
      );
    }
  }
}

function detectWickRejection(candle, direction) {
  const body = Math.abs(candle.close - candle.open);
  const upperWick =
    candle.high - Math.max(candle.open, candle.close);
  const lowerWick =
    Math.min(candle.open, candle.close) - candle.low;

  const minimumBody = Math.max(body, 0.0000001);

  if (direction === "LONG") {
    return lowerWick >= minimumBody * 2 &&
      lowerWick > upperWick;
  }

  if (direction === "SHORT") {
    return upperWick >= minimumBody * 2 &&
      upperWick > lowerWick;
  }

  return false;
}

function detectFVGConfirmation(candles, direction) {
  const first = candles[candles.length - 3];
  const middle = candles[candles.length - 2];
  const third = candles[candles.length - 1];

  if (direction === "LONG") {
    return first.high < third.low &&
      middle.close > middle.open;
  }

  if (direction === "SHORT") {
    return first.low > third.high &&
      middle.close < middle.open;
  }

  return false;
}

function checkM15Confirmation(candles, direction) {
  validateCandles(candles, "M15");

  if (!["LONG", "SHORT"].includes(direction)) {
    throw new Error("Direction M15 tidak valid");
  }

  const latest = candles[candles.length - 1];

  const wickRejection =
    detectWickRejection(latest, direction);

  const fvgConfirmed =
    detectFVGConfirmation(candles, direction);

  const candleClosed = latest.closed === true;

  return {
    timeframe: "15M",
    direction,
    wickRejection,
    fvgConfirmed,
    candleClosed,
    confirmed:
      wickRejection &&
      fvgConfirmed &&
      candleClosed
  };
}

function checkM5Confirmation(data) {
  if (!data || typeof data !== "object") {
    throw new Error("Data konfirmasi M5 tidak valid");
  }

  const {
    direction,
    structureBreakConfirmed,
    structureDirection,
    fvgHeld,
    retestedOrigin
  } = data;

  if (!["LONG", "SHORT"].includes(direction)) {
    throw new Error("Direction M5 tidak valid");
  }

  const correctStructure =
    structureDirection === direction;

  const structureConfirmed =
    structureBreakConfirmed === true &&
    correctStructure;

  const confirmed =
    structureConfirmed &&
    fvgHeld === false &&
    retestedOrigin === true;

  return {
    timeframe: "5M",
    direction,
    structureBreakConfirmed: structureConfirmed,
    structureDirection: structureDirection || "UNKNOWN",
    fvgHeld: fvgHeld === true,
    retestedOrigin: retestedOrigin === true,
    confirmed
  };
}

module.exports = {
  detectWickRejection,
  detectFVGConfirmation,
  checkM15Confirmation,
  checkM5Confirmation
};
