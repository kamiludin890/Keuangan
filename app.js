/** @format */

const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

// ================= DATABASE SETUP =================

// Pastikan folder database ada
const dbDir = path.join(__dirname, "database");
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir);
}

// Path database
const dbPath = path.join(dbDir, "database.db");

// Koneksi SQLite
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Database error:", err.message);
  } else {
    console.log("Connected to SQLite:", dbPath);
  }
});

// Buat tabel (AUTO)
db.run(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT
  )
`);

// ================= ROUTES =================

// TEST
app.get("/api", (req, res) => {
  res.json({ message: "API jalan" });
});

// CREATE
app.post("/users", (req, res) => {
  const { name, email } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: "Nama & Email wajib diisi" });
  }

  db.run(
    `INSERT INTO users (name, email) VALUES (?, ?)`,
    [name, email],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({
        message: "Data berhasil ditambah",
        id: this.lastID,
      });
    },
  );
});

// READ
app.get("/users", (req, res) => {
  db.all(`SELECT * FROM users ORDER BY id DESC`, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// UPDATE
app.put("/users/:id", (req, res) => {
  const { name, email } = req.body;
  const { id } = req.params;

  db.run(
    `UPDATE users SET name = ?, email = ? WHERE id = ?`,
    [name, email, id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      res.json({
        message: "Data berhasil diupdate",
        updated: this.changes,
      });
    },
  );
});

// DELETE
app.delete("/users/:id", (req, res) => {
  const { id } = req.params;

  db.run(`DELETE FROM users WHERE id = ?`, [id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json({
      message: "Data berhasil dihapus",
      deleted: this.changes,
    });
  });
});

// ================= START SERVER =================

app.listen(PORT, () => {
  console.log(`Server jalan di port ${PORT}`);
});
app.get("/test", (req, res) => {
  res.send("OK");
});
