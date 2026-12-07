
function detectFVG(candles) {
  if (!Array.isArray(candles) || candles.length < 3) {
    throw new Error("Minimal 3 candle diperlukan");
  }

  for (const c of candles) {
    if (
      !c ||
      ![c.open, c.high, c.low, c.close].every(Number.isFinite) ||
      c.high < Math.max(c.open, c.close) ||
      c.low > Math.min(c.open, c.close) ||
      c.high < c.low
    ) {
      throw new Error("Data candle OHLC tidak valid");
    }
  }

  const gaps = [];

  for (let i = 2; i < candles.length; i++) {
    const first = candles[i - 2];
    const middle = candles[i - 1];
    const third = candles[i];

    // Bullish FVG
    if (first.high < third.low && middle.close > middle.open) {
      gaps.push({
        type: "BULLISH",
        low: first.high,
        high: third.low,
        midpoint: (first.high + third.low) / 2,
        index: i,
        status: "OPEN"
      });
    }

    // Bearish FVG
    if (first.low > third.high && middle.close < middle.open) {
      gaps.push({
        type: "BEARISH",
        low: third.high,
        high: first.low,
        midpoint: (third.high + first.low) / 2,
        index: i,
        status: "OPEN"
      });
    }
  }

  // Periksa apakah FVG sudah disentuh atau ditembus
  for (const gap of gaps) {
    const laterCandles = candles.slice(gap.index + 1);

    for (const candle of laterCandles) {
      if (gap.type === "BULLISH") {
        if (candle.low <= gap.low) {
          gap.status = "FAILED";
          break;
        }

        if (candle.low <= gap.high) {
          gap.status = "MITIGATED";
        }
      }

      if (gap.type === "BEARISH") {
        if (candle.high >= gap.high) {
          gap.status = "FAILED";
          break;
        }

        if (candle.high >= gap.low) {
          gap.status = "MITIGATED";
        }
      }
    }
  }

  return {
    total: gaps.length,
    bullish: gaps.filter(g => g.type === "BULLISH").length,
    bearish: gaps.filter(g => g.type === "BEARISH").length,
    open: gaps.filter(g => g.status === "OPEN").length,
    mitigated: gaps.filter(g => g.status === "MITIGATED").length,
    failed: gaps.filter(g => g.status === "FAILED").length,
    gaps
  };
}

module.exports = { detectFVG };
