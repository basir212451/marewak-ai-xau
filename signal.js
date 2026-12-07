
function generateSignal({
  structure,
  fvg,
  confirmation,
  news
}) {
  if (!structure || !fvg || !confirmation || !news) {
    throw new Error("Data analisis belum lengkap");
  }

  const bias = structure.bias;

  if (!["BULLISH", "BEARISH"].includes(bias)) {
    return {
      status: "WAIT",
      reason: "Market belum memiliki arah yang jelas"
    };
  }

  const direction = bias === "BULLISH" ? "LONG" : "SHORT";
  const requiredFVG = bias;

  // Cari FVG yang searah dengan bias market
  const relevantFVG = fvg.gaps?.filter(
    gap => gap.type === requiredFVG
  ) || [];

  if (relevantFVG.length === 0) {
    return {
      status: "WAIT",
      reason: "Belum ditemukan FVG yang sesuai arah market"
    };
  }

  // Wick rejection hanya menjadi peringatan awal
  if (!confirmation.wickRejection) {
    return {
      status: "WAIT",
      reason: "Menunggu wick rejection"
    };
  }

  // Konfirmasi struktur harus sudah terjadi
  if (!confirmation.structureBreakConfirmed) {
    return {
      status: "WAIT",
      reason: "Menunggu konfirmasi struktur"
    };
  }

  // Harga tidak boleh masih tertahan pada FVG M5
  if (confirmation.m5FvgHeld !== false) {
    return {
      status: "WAIT",
      reason: "Menunggu harga lepas dari FVG M5"
    };
  }

  if (news.blocked === true) {
    return {
      status: "WAIT",
      reason: "Sinyal ditahan oleh filter berita"
    };
  }

  if (news.blocked !== false) {
    return {
      status: "WAIT",
      reason: "Status filter berita belum diketahui"
    };
  }

  const selectedFVG = relevantFVG[relevantFVG.length - 1];

  return {
    status: "SETUP_VALID",
    direction,
    entryType: "LIMIT",
    entryZone: {
      low: selectedFVG.low,
      high: selectedFVG.high,
      midpoint: selectedFVG.midpoint
    },
    timeframe: "1H",
    confirmationTimeframe: "M5",
    riskMode: "MANUAL",
    autoExecution: false,
    message: "Setup terkonfirmasi. Menunggu harga kembali ke zona entry."
  };
}

module.exports = { generateSignal };
