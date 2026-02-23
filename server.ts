import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";

// Initialize Database
const db = new Database("fintech.db");

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS master_snapshots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    balance REAL,
    equity REAL,
    daily_profit REAL,
    drawdown REAL
  );

  CREATE TABLE IF NOT EXISTS master_trades (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    symbol TEXT,
    type TEXT,
    profit REAL,
    lots REAL
  );

  CREATE TABLE IF NOT EXISTS user_investments (
    id TEXT PRIMARY KEY,
    user_name TEXT,
    initial_capital REAL,
    current_balance REAL,
    api_key_encrypted TEXT,
    last_sync DATETIME
  );
`);

// Seed some data if empty
const userCount = db.prepare("SELECT COUNT(*) as count FROM user_investments").get() as { count: number };
if (userCount.count === 0) {
  db.prepare("INSERT INTO user_investments (id, user_name, initial_capital, current_balance, api_key_encrypted, last_sync) VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)")
    .run("user_1", "Nuvara Investor", 70000, 70000, "enc_pk_12345");
  
  // Seed some mock trades
  const trades = [
    ['EURUSD', 'BUY', 45.20, 0.5],
    ['GBPUSD', 'SELL', 120.50, 1.2],
    ['XAUUSD', 'BUY', -30.10, 0.2],
    ['USDJPY', 'BUY', 85.00, 0.8],
  ];
  trades.forEach(t => {
    db.prepare("INSERT INTO master_trades (symbol, type, profit, lots) VALUES (?, ?, ?, ?)").run(t[0], t[1], t[2], t[3]);
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  
  // Get Master Account Status
  app.get("/api/master/status", (req, res) => {
    const latestSnapshot = db.prepare("SELECT * FROM master_snapshots ORDER BY timestamp DESC LIMIT 1").get() as any;
    const trades = db.prepare("SELECT * FROM master_trades ORDER BY timestamp DESC LIMIT 10").all();
    
    res.json({
      master_account: {
        id: process.env.ROBOFOREX_MASTER_ACCOUNT_ID || "NUVARA_MASTER_01",
        balance: 75420.50,
        equity: 74980.20,
        margin_free: 65000.00,
        daily_yield: 0.2143,
        apy: 54.0,
        drawdown: 2.4,
        status: "active"
      },
      trades,
      last_sync: latestSnapshot?.timestamp || new Date().toISOString()
    });
  });

  // Get User Dashboard Data
  app.get("/api/user/:userId", (req, res) => {
    const { userId } = req.params;
    const user = db.prepare("SELECT * FROM user_investments WHERE id = ?").get(userId) as any;
    
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const masterYield = 0.002143; // 0.2143%
    const dailyProfit = user.current_balance * masterYield;
    
    res.json({
      user,
      metrics: {
        daily_profit: dailyProfit,
        total_profit: user.current_balance - user.initial_capital,
        roi_percentage: ((user.current_balance - user.initial_capital) / user.initial_capital) * 100,
        target_daily: (user.initial_capital / 70000) * 150 
      },
      history: [
        { date: '2024-02-15', value: user.initial_capital },
        { date: '2024-02-16', value: user.initial_capital * 1.0021 },
        { date: '2024-02-17', value: user.initial_capital * 1.0043 },
        { date: '2024-02-18', value: user.initial_capital * 1.0065 },
        { date: '2024-02-19', value: user.initial_capital * 1.0087 },
        { date: '2024-02-20', value: user.current_balance },
      ]
    });
  });

  // Calculator logic
  app.get("/api/calculate", (req, res) => {
    const capital = parseFloat(req.query.capital as string) || 70000;
    const years = parseInt(req.query.years as string) || 1;
    const apy = 0.54;
    
    const results = [];
    let current = capital;
    for (let i = 0; i <= years; i++) {
      results.push({ year: i, value: Math.round(current) });
      current = current * (1 + apy);
    }
    res.json(results);
  });

  // Admin: Sync with RoboForex (Manual trigger for demo)
  app.post("/api/admin/sync", (req, res) => {
    // Logic to fetch from RoboForex and update internal DB
    // This would be a cron job in production
    const mockMasterData = {
      balance: 75420.50,
      equity: 74980.20,
      daily_profit: 161.62,
      drawdown: 2.4
    };

    db.prepare("INSERT INTO master_snapshots (balance, equity, daily_profit, drawdown) VALUES (?, ?, ?, ?)")
      .run(mockMasterData.balance, mockMasterData.equity, mockMasterData.daily_profit, mockMasterData.drawdown);

    // Update user balances proportionally
    const yieldFactor = 1.002143;
    db.prepare("UPDATE user_investments SET current_balance = current_balance * ?, last_sync = CURRENT_TIMESTAMP")
      .run(yieldFactor);

    res.json({ message: "Sync successful", data: mockMasterData });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
