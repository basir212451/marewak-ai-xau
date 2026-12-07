
const REQUIRED_TIMEFRAMES = ["daily", "m15", "m5"];

function validateMarketData(data) {
  const errors = [];

  if (!data || typeof data !== "object") {
    return {
      valid: false,
      errors: ["Data market tidak tersedia"]
    };
  }

  if (data.instrument !== "XAUUSD") {
    errors.push("Instrumen harus XAUUSD");
  }

  for (const timeframe of REQUIRED_TIMEFRAMES) {
    const candles = data[timeframe];

    if (!Array.isArray(candles) || candles.length < 10) {
      errors.push(`Data ${timeframe} tidak lengkap`);
      continue;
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
        errors.push(
          `Candle ${timeframe} index ${index} tidak valid`
        );
      }
    });
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

function validateSignal(signal) {
  const errors = [];

  if (!signal || typeof signal !== "object") {
    return {
      valid: false,
      errors: ["Data sinyal tidak tersedia"]
    };
  }

  if (!["LONG", "SHORT", "WAIT", "NO_SETUP"].includes(signal.direction)) {
    errors.push("Arah sinyal tidak valid");
  }

  if (
    signal.direction === "LONG" ||
    signal.direction === "SHORT"
  ) {
    if (signal.status !== "SETUP_VALID") {
      errors.push("Status setup belum valid");
    }

    if (signal.entryType !== "LIMIT") {
      errors.push("Jenis entry harus LIMIT");
    }

    if (signal.autoTrading !== false) {
      errors.push("Auto trading harus dinonaktifkan");
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

module.exports = {
  validateMarketData,
  validateSignal
};
