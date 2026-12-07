
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    name: "MAREWAK AI XAU EDITION",
    status: "ONLINE",
    market: "XAUUSD",
    timeframe: "1H",
    message: "MAREWAK AI is running"
  });
});

app.get("/status", (req, res) => {
  res.json({
    status: "ONLINE",
    system: "MAREWAK AI",
    instrument: "XAUUSD",
    mode: "SIGNAL"
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`MAREWAK AI running on port ${PORT}`);
});
