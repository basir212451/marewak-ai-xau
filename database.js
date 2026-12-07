
const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = process.env.DATA_FILE ||
  path.join(DATA_DIR, "marewak-database.json");

function initializeDatabase() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(DATA_FILE)) {
    saveDatabase({
      version: 1,
      createdAt: new Date().toISOString(),
      analyses: [],
      signals: [],
      journal: []
    });
  }
}

function readDatabase() {
  initializeDatabase();

  try {
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    const data = JSON.parse(raw);

    if (
      !Array.isArray(data.analyses) ||
      !Array.isArray(data.signals) ||
      !Array.isArray(data.journal)
    ) {
      throw new Error("Struktur database tidak valid");
    }

    return data;
  } catch (error) {
    throw new Error("Gagal membaca database: " + error.message);
  }
}

function saveDatabase(data) {
  const directory = path.dirname(DATA_FILE);

  if (!fs.existsSync(directory)) {
    fs.mkdirSync(directory, { recursive: true });
  }

  const temporaryFile = DATA_FILE + ".tmp";

  fs.writeFileSync(
    temporaryFile,
    JSON.stringify(data, null, 2),
    "utf8"
  );

  fs.renameSync(temporaryFile, DATA_FILE);
}

function saveAnalysis(analysis) {
  if (!analysis || typeof analysis !== "object") {
    throw new Error("Data analisis tidak valid");
  }

  const db = readDatabase();

  const record = {
    id: Date.now().toString(),
    timestamp: new Date().toISOString(),
    ...analysis
  };

  db.analyses.push(record);
  saveDatabase(db);

  return record;
}

function saveSignal(signal) {
  if (!signal || typeof signal !== "object") {
    throw new Error("Data sinyal tidak valid");
  }

  const db = readDatabase();

  const record = {
    id: Date.now().toString(),
    timestamp: new Date().toISOString(),
    ...signal
  };

  db.signals.push(record);
  saveDatabase(db);

  return record;
}

function saveJournal(entry) {
  if (!entry || typeof entry !== "object") {
    throw new Error("Data jurnal tidak valid");
  }

  const db = readDatabase();

  const record = {
    id: Date.now().toString(),
    timestamp: new Date().toISOString(),
    ...entry
  };

  db.journal.push(record);
  saveDatabase(db);

  return record;
}

function getHistory(type = "all", limit = 50) {
  const db = readDatabase();

  const allowed = ["analyses", "signals", "journal"];

  if (type === "all") {
    return {
      analyses: db.analyses.slice(-limit).reverse(),
      signals: db.signals.slice(-limit).reverse(),
      journal: db.journal.slice(-limit).reverse()
    };
  }

  if (!allowed.includes(type)) {
    throw new Error("Jenis riwayat tidak dikenal");
  }

  return db[type].slice(-limit).reverse();
}

module.exports = {
  initializeDatabase,
  readDatabase,
  saveAnalysis,
  saveSignal,
  saveJournal,
  getHistory
};
