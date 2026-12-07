
const STRATEGY = {
  instrument: "XAUUSD",

  timeframes: {
    bias: "1D",
    confirmation: "15M",
    execution: "5M"
  },

  direction: ["LONG", "SHORT"],

  rules: {
    // 1. Daily menentukan arah utama market
    dailyBias: true,

    // 2. M15 mencari wick rejection dan FVG
    m15: {
      wickRejectionRequired: true,
      fvgRequired: true,
      candleCloseRequired: true
    },

    // 3. M5 mencari origin candle sebelum impuls
    m5: {
      originCandleRequired: true,
      originMustBeSingle: true,
      retestRequired: true,
      waitIfOriginIsFar: true
    },

    // 4. Konfirmasi struktur
    structure: {
      requireConfirmation: true,
      wickRejectionIsConfirmation: false,
      m5FvgFailureConfirmsStructure: true
    },

    // 5. Manajemen posisi
    tradeManagement: {
      entryType: "LIMIT",
      riskMode: "MANUAL",
      autoTrading: false
    }
  }
};

// Membaca bias Daily
function getDailyBias(dailyTrend) {
  if (dailyTrend === "BULLISH") return "LONG";
  if (dailyTrend === "BEARISH") return "SHORT";

  return "WAIT";
}

// Memastikan arah setup mengikuti bias Daily
function validateDirection(dailyBias, direction) {
  if (!["LONG", "SHORT"].includes(direction)) {
    return false;
  }

  return dailyBias === direction;
}

// Memeriksa kandidat origin candle
function validateOriginCandles(origins) {
  if (!Array.isArray(origins)) {
    throw new Error("Data origin candle tidak valid");
  }

  if (origins.length === 0) {
    return {
      valid: false,
      status: "NO_ORIGIN"
    };
  }

  if (origins.length > 1) {
    return {
      valid: false,
      status: "MULTIPLE_ORIGIN"
    };
  }

  return {
    valid: true,
    status: "SINGLE_ORIGIN",
    origin: origins[0]
  };
}

// Memeriksa kelayakan setup
function evaluateSetup(data) {
  if (!data || typeof data !== "object") {
    throw new Error("Data setup tidak valid");
  }

  const {
    dailyTrend,
    direction,
    wickRejection,
    m15FvgConfirmed,
    m15CandleClosed,
    originCandles,
    priceRetestedOrigin,
    m5FvgHeld
  } = data;

  const bias = getDailyBias(dailyTrend);

  if (bias === "WAIT") {
    return {
      status: "WAIT",
      reason: "Bias Daily belum jelas"
    };
  }

  if (!validateDirection(bias, direction)) {
    return {
      status: "NO_SETUP",
      reason: "Arah setup tidak sesuai bias Daily"
    };
  }

  if (!wickRejection) {
    return {
      status: "WAIT",
      reason: "Menunggu wick rejection M15"
    };
  }

  if (!m15FvgConfirmed || !m15CandleClosed) {
    return {
      status: "WAIT",
      reason: "Menunggu FVG M15 terkonfirmasi setelah candle close"
    };
  }

  const origin = validateOriginCandles(originCandles);

  if (!origin.valid) {
    return {
      status: "WAIT",
      reason: origin.status === "MULTIPLE_ORIGIN"
        ? "Lebih dari satu origin candle ditemukan"
        : "Origin candle belum ditemukan"
    };
  }

  if (!priceRetestedOrigin) {
    return {
      status: "WAIT",
      reason: "Menunggu harga retest ke origin candle"
    };
  }

  if (m5FvgHeld !== false) {
    return {
      status: "WAIT",
      reason: "Konfirmasi struktur M5 belum terpenuhi"
    };
  }

  return {
    status: "SETUP_VALID",
    direction,
    bias,
    timeframe: "5M",
    entryType: "LIMIT",
    origin: origin.origin,
    riskMode: "MANUAL",
    autoTrading: false
  };
}

module.exports = {
  STRATEGY,
  getDailyBias,
  validateDirection,
  validateOriginCandles,
  evaluateSetup
};
