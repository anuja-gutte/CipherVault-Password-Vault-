const express = require("express");

const pool = require("../db");
const authenticateToken = require("../middleware/authMiddleware");
const { encrypt, decrypt } = require("../utils/encryption");

const router = express.Router();
router.use(authenticateToken);

router.post("/", async (req, res) => {
  try {
    const {
      title,
      username,
      password,
      encrypted_password,
      url,
      category,
      notes
    } = req.body;

    const plainPassword = password || encrypted_password;

    if (!title || !plainPassword) {
      return res.status(400).json({
        message: "Title and password are required"
      });
    }

    // Encrypt the password before storing it
    const encryptedData = encrypt(plainPassword);

    const result = await pool.query(
      `INSERT INTO credentials
       (user_id, title, username, encrypted_password, iv, auth_tag, url, category, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        req.user.userId,
        title,
        username,
        encryptedData.encrypted,
        encryptedData.iv,
        encryptedData.authTag,
        url,
        category,
        notes
      ]
    );

    res.status(201).json({
      message: "Credential created successfully",
      credential: result.rows[0]
    });

  } catch (error) {
    console.error("CREATE CREDENTIAL ERROR:", error);

    res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
});
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
        id,
        user_id,
        title,
        username,
        url,
        category,
        notes,
        created_at,
        updated_at
       FROM credentials
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.user.userId]
    );

    res.json({
      credentials: result.rows
    });

  } catch (error) {
    console.error("GET CREDENTIALS ERROR:", error);

    res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
});
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT *
       FROM credentials
       WHERE id = $1 AND user_id = $2`,
      [id, req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Credential not found"
      });
    }

    const credential = result.rows[0];

    const decryptedPassword = decrypt(
      credential.encrypted_password,
      credential.iv,
      credential.auth_tag
    );

    credential.password = decryptedPassword;

    delete credential.encrypted_password;
    delete credential.iv;
    delete credential.auth_tag;

    res.json({
      credential
    });

  } catch (error) {
    console.error("GET CREDENTIAL ERROR:", error);

    res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
});router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const {
  title,
  username,
  password,
  url,
  category,
  notes
} = req.body;

    if (!title || !password) {
      return res.status(400).json({
        message: "Title and password are required"
      });
    }

    const encryptedData = encrypt(password);

    const result = await pool.query(
      `UPDATE credentials
       SET title = $1,
           username = $2,
           encrypted_password = $3,
           iv = $4,
           auth_tag = $5,
           url = $6,
           category = $7,
           notes = $8,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $9 AND user_id = $10
       RETURNING id, user_id, title, username,
                 url, category, notes, created_at, updated_at`,
      [
        title,
        username,
        encryptedData.encrypted,
        encryptedData.iv,
        encryptedData.authTag,
        url,
        category,
        notes,
        id,
        req.user.userId
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Credential not found"
      });
    }

    res.json({
      message: "Credential updated successfully",
      credential: result.rows[0]
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error"
    });
  }
});
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `DELETE FROM credentials
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [id, req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Credential not found"
      });
    }

    res.json({
      message: "Credential deleted successfully"
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error"
    });
  }
});
module.exports = router;