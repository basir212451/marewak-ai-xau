
function detectStructure(candles, lookback = 2, timeframe = "5M") {
  if (!Array.isArray(candles) || candles.length < 10) {
    throw new Error("Minimal 10 candle diperlukan");
  }

  if (!Number.isInteger(lookback) || lookback < 1) {
    throw new Error("Lookback tidak valid");
  }

  if (!["1D", "15M", "5M"].includes(timeframe)) {
    throw new Error("Timeframe tidak didukung");
  }

  for (const [index, c] of candles.entries()) {
    if (
      !c ||
      ![c.open, c.high, c.low, c.close].every(Number.isFinite) ||
      c.high < Math.max(c.open, c.close) ||
      c.low > Math.min(c.open, c.close) ||
      c.high < c.low
    ) {
      throw new Error(`Data OHLC tidak valid pada index ${index}`);
    }
  }

  const highs = [];
  const lows = [];

  for (
    let i = lookback;
    i < candles.length - lookback;
    i++
  ) {
    const current = candles[i];
    let isHigh = true;
    let isLow = true;

    for (let j = 1; j <= lookback; j++) {
      if (
        current.high <= candles[i - j].high ||
        current.high <= candles[i + j].high
      ) {
        isHigh = false;
      }

      if (
        current.low >= candles[i - j].low ||
        current.low >= candles[i + j].low
      ) {
        isLow = false;
      }
    }

    if (isHigh) {
      highs.push({
        index: i,
        price: current.high
      });
    }

    if (isLow) {
      lows.push({
        index: i,
        price: current.low
      });
    }
  }

  const lastHigh = highs.at(-1) || null;
  const previousHigh = highs.at(-2) || null;
  const lastLow = lows.at(-1) || null;
  const previousLow = lows.at(-2) || null;

  const latestCandle = candles.at(-1);
  const price = latestCandle.close;
  const candleClosed = latestCandle.closed === true;

  let bias = "NEUTRAL";
  let event = "NONE";
  let direction = "WAIT";

  if (lastHigh && lastLow && previousHigh && previousLow) {
    const higherHigh = lastHigh.price > previousHigh.price;
    const higherLow = lastLow.price > previousLow.price;

    const lowerHigh = lastHigh.price < previousHigh.price;
    const lowerLow = lastLow.price < previousLow.price;

    if (higherHigh && higherLow) {
      bias = "BULLISH";
    } else if (lowerHigh && lowerLow) {
      bias = "BEARISH";
    }

    if (candleClosed) {
      if (price > lastHigh.price) {
        direction = "LONG";

        event = bias === "BEARISH"
          ? "BULLISH_CHOCH"
          : "BULLISH_BOS";

      } else if (price < lastLow.price) {
        direction = "SHORT";

        event = bias === "BULLISH"
          ? "BEARISH_CHOCH"
          : "BEARISH_BOS";
      }
    }
  }

  return {
    timeframe,
    bias,
    event,
    direction,
    currentPrice: price,
    candleClosed,

    structureBreakConfirmed:
      candleClosed && direction !== "WAIT",

    swingHigh: lastHigh,
    swingLow: lastLow,
    previousSwingHigh: previousHigh,
    previousSwingLow: previousLow
  };
}

module.exports = { detectStructure };
