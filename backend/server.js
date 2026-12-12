const express = require("express");
require("dotenv").config();
const cors = require("cors");
const pool = require("./db");

const app = express();
app.use(express.json());
app.use(cors());
const PORT = process.env.PORT || 5000;
const authRoutes = require("./routes/authRoutes");
const credentialRoutes = require("./routes/credentialRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/credentials", credentialRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "Password Vault API is running"
  });
});

app.get("/api/test-db", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");

    res.json({
      message: "Database connected successfully",
      time: result.rows[0].now
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Database connection failed"
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});