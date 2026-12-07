function generateSignal({
  daily,
  m15,
  m5,
  origin,
  retest,
  news
}) {
  if (!daily || !m15 || !m5 || !origin || !retest || !news) {
    throw new Error("Data analisis belum lengkap");
  }

  // 1. DAILY: menentukan arah utama
  if (!["BULLISH", "BEARISH"].includes(daily.bias)) {
    return {
      status: "WAIT",
      reason: "Daily belum memiliki arah yang jelas"
    };
  }

  const direction =
    daily.bias === "BULLISH" ? "LONG" : "SHORT";

  const requiredFVG =
    direction === "LONG" ? "BULLISH" : "BEARISH";

  // 2. M15: validasi wick rejection dan FVG
  if (m15.candleClosed !== true) {
    return {
      status: "WAIT",
      reason: "Menunggu candle M15 ditutup"
    };
  }

  if (m15.wickRejection !== true) {
    return {
      status: "WAIT",
      reason: "Menunggu wick rejection M15"
    };
  }

  if (
    !Array.isArray(m15.fvg) ||
    !m15.fvg.some(gap =>
      gap.type === requiredFVG &&
      gap.status !== "FAILED"
    )
  ) {
    return {
      status: "WAIT",
      reason: "Belum ada FVG M15 yang sesuai arah Daily"
    };
  }

  // 3. M5: harus memiliki satu origin candle
  if (origin.status !== "SINGLE_ORIGIN" || !origin.origin) {
    return {
      status: "WAIT",
      reason: "Origin candle belum tunggal dan valid"
    };
  }

  // 4. M5: menunggu retest origin
  if (retest.retested !== true) {
    return {
      status: "WAIT",
      reason: "Menunggu retest origin candle M5"
    };
  }

  // 5. M5: konfirmasi struktur
  if (m5.structureBreakConfirmed !== true) {
    return {
      status: "WAIT",
      reason: "Menunggu konfirmasi struktur M5"
    };
  }

  // Wick rejection hanya aba-aba, bukan konfirmasi akhir
  if (m5.m5FvgHeld !== false) {
    return {
      status: "WAIT",
      reason: "Menunggu harga tidak lagi tertahan pada FVG M5"
    };
  }

  // 6. Filter berita
  if (news.blocked !== false) {
    return {
      status: "WAIT",
      reason: news.blocked === true
        ? "Sinyal ditahan oleh filter berita"
        : "Status filter berita belum diketahui"
    };
  }

  return {
    status: "SETUP_VALID",
    instrument: "XAUUSD",
    direction,
    timeframes: {
      bias: "1D",
      confirmation: "15M",
      execution: "5M"
    },
    entryType: "LIMIT",
    origin: origin.origin,
    retestConfirmed: true,
    structureConfirmed: true,
    riskMode: "MANUAL",
    autoExecution: false,
    message: "Setup valid. Entry LIMIT menunggu harga sesuai zona origin."
  };
}

module.exports = { generateSignal };
