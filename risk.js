
function calculateRisk({
  balance,
  riskPercent,
  entry,
  stopLoss,
  takeProfit,
  contractSize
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

  let direction;

  if (takeProfit > entry) {
    direction = "LONG";
  } else if (takeProfit < entry) {
    direction = "SHORT";
  } else {
    throw new Error("Target profit tidak menentukan arah");
  }

  if (
    (direction === "LONG" && stopLoss >= entry) ||
    (direction === "SHORT" && stopLoss <= entry)
  ) {
    throw new Error("Stop Loss berada di sisi yang salah");
  }

  const stopDistance = Math.abs(entry - stopLoss);
  const targetDistance = Math.abs(takeProfit - entry);

  const riskAmount = balance * riskPercent / 100;

  const lotSize =
    riskAmount / (stopDistance * contractSize);

  const rewardAmount =
    lotSize * targetDistance * contractSize;

  const riskReward = targetDistance / stopDistance;

  return {
    instrument: "XAUUSD",
    direction,
    balance,
    riskPercent,
    riskAmount,
    rewardAmount,
    entry,
    stopLoss,
    takeProfit,
    stopDistance,
    targetDistance,
    contractSize,
    lotSize,
    riskReward,
    autoTrading: false
  };
}

module.exports = { calculateRisk };
