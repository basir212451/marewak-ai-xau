
const CONFIG = {
  app: {
    name: "MAREWAK AI",
    edition: "XAU EDITION",
    version: "1.0.0"
  },

  market: {
    instrument: "XAUUSD",
    source: "TRADINGVIEW",

    timeframes: {
      bias: "1D",
      confirmation: "15M",
      execution: "5M"
    },

    maxCandles: 500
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
    originCandle: true,
    singleOriginOnly: true,
    retestRequired: true,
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
