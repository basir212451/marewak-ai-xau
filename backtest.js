
function validateInput(candles, trades) {
  if (!Array.isArray(candles) || candles.length < 10) {
    throw new Error("Minimal 10 candle historis diperlukan");
  }

  if (!Array.isArray(trades)) {
    throw new Error("Data trade harus berupa array");
  }

  candles.forEach((c, i) => {
    const values = [c.open, c.high, c.low, c.close];

    if (
      !values.every(Number.isFinite) ||
      c.high < c.low ||
      c.high < Math.max(c.open, c.close) ||
      c.low > Math.min(c.open, c.close)
    ) {
      throw new Error(`Candle tidak valid pada index ${i}`);
    }
  });
}

function backtestStrategy({ candles, trades }) {
  validateInput(candles, trades);

  const results = [];

  for (const trade of trades) {
    const {
      entryIndex,
      direction,
      entry,
      stopLoss,
      takeProfit
    } = trade;

    if (
      !Number.isInteger(entryIndex) ||
      entryIndex < 0 ||
      entryIndex >= candles.length ||
      !["LONG", "SHORT"].includes(direction) ||
      ![entry, stopLoss, takeProfit].every(Number.isFinite)
    ) {
      throw new Error("Data trade tidak valid");
    }

    if (
      (direction === "LONG" &&
        !(stopLoss < entry && takeProfit > entry)) ||
      (direction === "SHORT" &&
        !(takeProfit < entry && stopLoss > entry))
    ) {
      throw new Error("Posisi entry, SL, dan TP tidak sesuai arah");
    }

    let outcome = "OPEN";
    let exitPrice = null;
    let exitIndex = null;

    for (let i = entryIndex + 1; i < candles.length; i++) {
      const candle = candles[i];

      const stopHit = direction === "LONG"
        ? candle.low <= stopLoss
        : candle.high >= stopLoss;

      const targetHit = direction === "LONG"
        ? candle.high >= takeProfit
        : candle.low <= takeProfit;

      // Jika SL dan TP tersentuh pada candle yang sama,
      // gunakan asumsi konservatif: SL terkena lebih dahulu.
      if (stopHit) {
        outcome = "LOSS";
        exitPrice = stopLoss;
        exitIndex = i;
        break;
      }

      if (targetHit) {
        outcome = "WIN";
        exitPrice = takeProfit;
        exitIndex = i;
        break;
      }
    }

    const risk = Math.abs(entry - stopLoss);
    const reward = Math.abs(takeProfit - entry);

    results.push({
      direction,
      entry,
      stopLoss,
      takeProfit,
      outcome,
      exitPrice,
      exitIndex,
      riskReward: reward / risk
    });
  }

  const wins = results.filter(r => r.outcome === "WIN").length;
  const losses = results.filter(r => r.outcome === "LOSS").length;
  const open = results.filter(r => r.outcome === "OPEN").length;
  const completed = wins + losses;

  return {
    totalTrades: results.length,
    completedTrades: completed,
    wins,
    losses,
    open,
    winRate: completed > 0
      ? Number((wins / completed * 100).toFixed(2))
      : 0,
    results
  };
}

module.exports = {
  backtestStrategy
};
