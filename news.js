
const HIGH_IMPACT_KEYWORDS = [
  "CPI",
  "NFP",
  "FOMC",
  "FED RATE",
  "INTEREST RATE",
  "PCE",
  "GDP",
  "POWELL",
  "UNEMPLOYMENT",
  "INFLATION"
];

function analyzeNews(events) {
  if (!Array.isArray(events)) {
    throw new Error("News harus berupa array");
  }

  const relevantNews = events.filter(event => {
    if (
      !event ||
      typeof event.title !== "string" ||
      typeof event.timestamp !== "number"
    ) {
      return false;
    }

    const title = event.title.toUpperCase();

    return HIGH_IMPACT_KEYWORDS.some(keyword =>
      title.includes(keyword)
    );
  });

  return {
    status: "ANALYZED",
    blocked: relevantNews.length > 0,
    impact: relevantNews.length > 0 ? "HIGH" : "UNKNOWN",
    totalRelevantNews: relevantNews.length,
    events: relevantNews
  };
}

module.exports = { analyzeNews };
