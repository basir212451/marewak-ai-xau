
const TIMEFRAMES = {
  bias: "1D",
  confirmation: "15M",
  execution: "5M"
};

function validateTimeframeCandles(candles, timeframe) {
  if (!Array.isArray(candles) || candles.length < 10) {
    throw new Error(
      `Data ${timeframe} minimal membutuhkan 10 candle`
    );
  }

  for (const [index, candle] of candles.entries()) {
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
      throw new Error(
        `Candle ${timeframe} tidak valid pada index ${index}`
      );
    }
  }

  return candles.slice(-500);
}

function processTimeframes(data) {
  if (!data || typeof data !== "object") {
    throw new Error("Data multi-timeframe tidak valid");
  }

  const daily = validateTimeframeCandles(
    data.daily,
    TIMEFRAMES.bias
  );

  const m15 = validateTimeframeCandles(
    data.m15,
    TIMEFRAMES.confirmation
  );

  const m5 = validateTimeframeCandles(
    data.m5,
    TIMEFRAMES.execution
  );

  return {
    instrument: "XAUUSD",

    timeframes: {
      daily: {
        name: TIMEFRAMES.bias,
        candles: daily,
        latestPrice: daily[daily.length - 1].close
      },

      confirmation: {
        name: TIMEFRAMES.confirmation,
        candles: m15,
        latestPrice: m15[m15.length - 1].close
      },

      execution: {
        name: TIMEFRAMES.execution,
        candles: m5,
        latestPrice: m5[m5.length - 1].close
      }
    },

    synchronized: true,
    status: "DATA_READY"
  };
}

module.exports = {
  TIMEFRAMES,
  validateTimeframeCandles,
  processTimeframes
};
