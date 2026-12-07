
function calculatePerformance(trades) {
  if (!Array.isArray(trades)) {
    throw new Error("Data trade harus berupa array");
  }

  const completed = trades.filter(
    trade => ["WIN", "LOSS", "BREAKEVEN"].includes(trade.outcome)
  );

  const wins = completed.filter(
    trade => trade.outcome === "WIN"
  ).length;

  const losses = completed.filter(
    trade => trade.outcome === "LOSS"
  ).length;

  const breakeven = completed.filter(
    trade => trade.outcome === "BREAKEVEN"
  ).length;

  const total = completed.length;

  const winRate = total > 0
    ? Number((wins / total * 100).toFixed(2))
    : 0;

  const lossRate = total > 0
    ? Number((losses / total * 100).toFixed(2))
    : 0;

  const averageRR = total > 0
    ? Number((
        completed.reduce(
          (sum, trade) => sum +
            (Number.isFinite(trade.riskReward)
              ? trade.riskReward
              : 0),
          0
        ) / total
      ).toFixed(2))
    : 0;

  return {
    totalTrades: trades.length,
    completedTrades: total,
    wins,
    losses,
    breakeven,
    winRate,
    lossRate,
    averageRR,
    status: total === 0 ? "NO_TRADE_DATA" : "PERFORMANCE_READY"
  };
}

module.exports = {
  calculatePerformance
};
