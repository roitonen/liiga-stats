import express from "express";
import Database from "better-sqlite3";

const app = express();
const PORT = 3000;

const db = new Database("liiga.db", { readonly: true });

app.use(express.static("public"));
app.use(express.static("build"));

app.get("/api", (_req, res) => {
  res.send("Hello from backend!");
});

app.get("/api/games", (_req, res) => {
  try {
    const games = db.prepare("SELECT * FROM games").raw().all();
    res.json(games);
  } catch (error) {
    console.error("Database error:", error);
    res.status(500).json({ error: "Failed to retrieve games" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
