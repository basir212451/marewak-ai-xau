
function detectStructure(candles, lookback = 2) {
  if (!Array.isArray(candles) || candles.length < 10) {
    throw new Error("Minimal 10 candle diperlukan");
  }

  if (!Number.isInteger(lookback) || lookback < 1) {
    throw new Error("Lookback tidak valid");
  }

  for (const c of candles) {
    if (
      !c ||
      ![c.open, c.high, c.low, c.close].every(Number.isFinite) ||
      c.high < Math.max(c.open, c.close) ||
      c.low > Math.min(c.open, c.close) ||
      c.high < c.low
    ) {
      throw new Error("Data OHLC tidak valid");
    }
  }

  const highs = [];
  const lows = [];

  // Mencari swing high dan swing low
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
      ) isHigh = false;

      if (
        current.low >= candles[i - j].low ||
        current.low >= candles[i + j].low
      ) isLow = false;
    }

    if (isHigh) {
      highs.push({ index: i, price: current.high });
    }

    if (isLow) {
      lows.push({ index: i, price: current.low });
    }
  }

  const lastHigh = highs.at(-1) || null;
  const previousHigh = highs.at(-2) || null;
  const lastLow = lows.at(-1) || null;
  const previousLow = lows.at(-2) || null;

  const price = candles.at(-1).close;

  let bias = "NEUTRAL";
  let event = "NONE";

  if (lastHigh && lastLow && previousHigh && previousLow) {
    const higherHigh = lastHigh.price > previousHigh.price;
    const higherLow = lastLow.price > previousLow.price;
    const lowerHigh = lastHigh.price < previousHigh.price;
    const lowerLow = lastLow.price < previousLow.price;

    if (higherHigh && higherLow) bias = "BULLISH";
    if (lowerHigh && lowerLow) bias = "BEARISH";

    // Konfirmasi break berdasarkan penutupan candle
    if (price > lastHigh.price) {
      event = bias === "BEARISH" ? "BULLISH_CHOCH" : "BULLISH_BOS";
    } else if (price < lastLow.price) {
      event = bias === "BULLISH" ? "BEARISH_CHOCH" : "BEARISH_BOS";
    }
  }

  return {
    timeframe: "1H",
    bias,
    event,
    currentPrice: price,
    swingHigh: lastHigh,
    swingLow: lastLow,
    previousSwingHigh: previousHigh,
    previousSwingLow: previousLow
  };
}

module.exports = { detectStructure };
