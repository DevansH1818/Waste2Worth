const express = require("express");
const cors = require("cors");
const pool = require("./config/db");

const multer = require("multer");
const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");

const authRoutes = require("./routes/auth");

const app = express();

app.use(cors());
app.use(express.json());

/* ================= FILE UPLOAD CONFIG ================= */

const upload = multer({ dest: "uploads/" });

/* ================= AUTH ROUTES ================= */

app.use("/api/auth", authRoutes);

/* ================= HISTORY ROUTE ================= */

app.get("/history/:id", async (req, res) => {

  const userId = req.params.id;

  try {

    const result = await pool.query(
      "SELECT * FROM waste_history WHERE user_id=$1 ORDER BY id DESC",
      [userId]
    );

    res.json(result.rows);

  } catch (err) {

    console.error(err);
    res.status(500).json({ error: "Error fetching history" });

  }

});

/* ================= UPLOAD WASTE IMAGE ================= */

app.post("/upload/:id", upload.single("file"), async (req, res) => {

  const userId = req.params.id;

  try {

    const formData = new FormData();
    formData.append("file", fs.createReadStream(req.file.path));

    /* ===== Send image to AI model ===== */

    const aiResponse = await axios.post(
      "http://127.0.0.1:5001/predict",
      formData,
      { headers: formData.getHeaders() }
    );

    const waste = aiResponse.data;

    /* ===== Save result in history ===== */

    await pool.query(
      "INSERT INTO waste_history (user_id, waste_type, price) VALUES ($1,$2,$3)",
      [userId, waste.waste_type, waste.estimated_price]
    );

    /* ===== Add reward points ===== */

    await pool.query(
      "UPDATE users SET points = points + $1 WHERE id=$2",
      [waste.estimated_price, userId]
    );

    res.json(waste);

  } catch (error) {

    console.error(error);
    res.status(500).json({ error: "Error processing image" });

  }

});
/* ================= REQUEST PICKUP ================= */

app.post("/pickup/:id", async (req, res) => {

  const userId = req.params.id;
  const { waste_type, price } = req.body;

  try {

    await pool.query(
      "INSERT INTO pickups (user_id, waste_type, price) VALUES ($1,$2,$3)",
      [userId, waste_type, price]
    );

    res.json({ message: "Pickup requested successfully" });

  } catch (err) {

    console.error(err);
    res.status(500).json({ error: "Error requesting pickup" });

  }

});

/* ================= VIEW PICKUPS ================= */

app.get("/pickups", async (req, res) => {

  try {

    const result = await pool.query(
      "SELECT * FROM pickups WHERE status='pending' ORDER BY id DESC"
    );

    res.json(result.rows);

  } catch (err) {

    console.error(err);
    res.status(500).json({ error: "Error fetching pickups" });

  }

});

/* ================= ACCEPT PICKUP ================= */

app.post("/pickup/accept/:id", async (req, res) => {

  const pickupId = req.params.id;

  try {

    await pool.query(
      "UPDATE pickups SET status='accepted' WHERE id=$1",
      [pickupId]
    );

    res.json({ message: "Pickup accepted" });

  } catch (err) {

    console.error(err);
    res.status(500).json({ error: "Error accepting pickup" });

  }

});
/* ================= START SERVER ================= */

app.listen(5000, () => {
  console.log("Backend running on http://localhost:5000");
});