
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

    if (
      candle.timestamp !== undefined &&
      !Number.isFinite(candle.timestamp)
    ) {
      throw new Error(
        `Timestamp ${timeframe} tidak valid pada index ${index}`
      );
    }
  }

  return candles.slice(-500);
}

function getLatestTimestamp(candles) {
  const latest = candles[candles.length - 1];

  return Number.isFinite(latest.timestamp)
    ? latest.timestamp
    : null;
}

function checkSynchronization(daily, m15, m5) {
  const dailyTime = getLatestTimestamp(daily);
  const m15Time = getLatestTimestamp(m15);
  const m5Time = getLatestTimestamp(m5);

  // Jika timestamp tidak tersedia, sinkronisasi
  // tidak boleh dianggap sudah terverifikasi.
  if (
    dailyTime === null ||
    m15Time === null ||
    m5Time === null
  ) {
    return {
      synchronized: false,
      verified: false,
      reason: "Timestamp belum tersedia pada semua timeframe"
    };
  }

  const synchronized =
    dailyTime >= m15Time &&
    m15Time >= m5Time;

  return {
    synchronized,
    verified: true,
    timestamps: {
      daily: dailyTime,
      m15: m15Time,
      m5: m5Time
    },
    reason: synchronized
      ? "Urutan timestamp timeframe valid"
      : "Urutan timestamp timeframe tidak sesuai"
  };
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

  const synchronization =
    checkSynchronization(daily, m15, m5);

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

    synchronization,
    synchronized: synchronization.synchronized,
    status: synchronization.synchronized
      ? "DATA_READY"
      : "SYNC_NOT_VERIFIED"
  };
}

module.exports = {
  TIMEFRAMES,
  validateTimeframeCandles,
  checkSynchronization,
  processTimeframes
};
