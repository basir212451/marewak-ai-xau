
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
  "INFLATION",
  "NONFARM PAYROLL",
  "FEDERAL RESERVE"
];

function analyzeNews(events, options = {}) {
  if (!Array.isArray(events)) {
    throw new Error("News harus berupa array");
  }

  const beforeMinutes = options.beforeMinutes ?? 30;
  const afterMinutes = options.afterMinutes ?? 30;
  const now = options.now ?? Date.now();

  if (
    !Number.isFinite(beforeMinutes) ||
    !Number.isFinite(afterMinutes) ||
    beforeMinutes < 0 ||
    afterMinutes < 0 ||
    !Number.isFinite(now)
  ) {
    throw new Error("Pengaturan waktu berita tidak valid");
  }

  const relevantNews = events.filter(event => {
    if (
      !event ||
      typeof event.title !== "string" ||
      !Number.isFinite(event.timestamp)
    ) {
      return false;
    }

    const title = event.title.toUpperCase();

    return HIGH_IMPACT_KEYWORDS.some(keyword =>
      title.includes(keyword)
    );
  });

  const activeNews = relevantNews.filter(event => {
    const differenceMinutes =
      (event.timestamp - now) / 60000;

    return (
      differenceMinutes <= beforeMinutes &&
      differenceMinutes >= -afterMinutes
    );
  });

  return {
    status: "ANALYZED",
    blocked: activeNews.length > 0,
    impact: activeNews.length > 0 ? "HIGH" : "NONE",
    totalRelevantNews: relevantNews.length,
    totalActiveNews: activeNews.length,
    blockWindow: {
      beforeMinutes,
      afterMinutes
    },
    events: activeNews
  };
}

module.exports = { analyzeNews };
