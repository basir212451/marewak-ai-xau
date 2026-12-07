
function calculateRisk({
  balance,
  riskPercent,
  entry,
  stopLoss,
  takeProfit,
  contractSize = 100
}) {
  const values = [
    balance,
    riskPercent,
    entry,
    stopLoss,
    takeProfit,
    contractSize
  ];

  if (!values.every(Number.isFinite)) {
    throw new Error("Semua parameter harus berupa angka");
  }

  if (
    balance <= 0 ||
    riskPercent <= 0 ||
    riskPercent > 100 ||
    entry <= 0 ||
    stopLoss <= 0 ||
    takeProfit <= 0 ||
    contractSize <= 0
  ) {
    throw new Error("Parameter risiko tidak valid");
  }

  const direction =
    takeProfit > entry ? "LONG" :
    takeProfit < entry ? "SHORT" : null;

  if (!direction) {
    throw new Error("Arah trading tidak valid");
  }

  if (
    (direction === "LONG" && stopLoss >= entry) ||
    (direction === "SHORT" && stopLoss <= entry)
  ) {
    throw new Error("Stop Loss berada di sisi yang salah");
  }

  const stopDistance = Math.abs(entry - stopLoss);
  const targetDistance = Math.abs(takeProfit - entry);

  const riskAmount = balance * (riskPercent / 100);

  const lotSize = riskAmount /
    (stopDistance * contractSize);

  const rewardAmount =
    lotSize * targetDistance * contractSize;

  const riskReward =
    targetDistance / stopDistance;

  return {
    direction,
    riskAmount,
    rewardAmount,
    stopDistance,
    targetDistance,
    lotSize,
    riskReward,
    riskPercent
  };
}

module.exports = { calculateRisk };
