
const CONFIG = {
  app: {
    name: "MAREWAK AI",
    edition: "XAU EDITION",
    version: "1.0.0"
  },

  market: {
    instrument: "XAUUSD",
    source: "TRADINGVIEW",
    timeframe: "1H"
  },

  trading: {
    mode: "SIGNAL",
    direction: "BOTH",
    entry: "LIMIT",
    risk: "MANUAL"
  },

  strategy: {
    fvg: "BOTH",
    confirmation: "COMBINATION",
    newsFilter: "BOTH",
    structureAnalysis: true,
    supportResistance: true,
    liquidityAnalysis: true
  },

  safety: {
    allowAutoTrading: false,
    requireConfirmation: true
  }
};

module.exports = CONFIG;
