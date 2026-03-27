const pool = require("../config/db");

/* ================= REGISTER ================= */

exports.register = async (req, res) => {
  console.log("REGISTER BODY:", req.body);

  const { name, email, password, role } = req.body;

  try {
    const result = await pool.query(
      "INSERT INTO users (name, email, password, role) VALUES ($1,$2,$3,$4) RETURNING *",
      [name, email, password, role]
    );

    res.json(result.rows[0]);

  } catch (err) {
    console.error("REGISTER ERROR:", err.message);
    res.status(400).json({ error: err.message });
  }
};

/* ================= LOGIN ================= */

exports.login = async (req, res) => {
  console.log("LOGIN BODY:", req.body);

  const { email, password } = req.body;

  try {
    const result = await pool.query(
      "SELECT * FROM users WHERE email=$1 AND password=$2",
      [email, password]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    res.json(result.rows[0]);

  } catch (err) {
    console.error("LOGIN ERROR:", err.message);
    res.status(500).json({ error: err.message });
  }
};