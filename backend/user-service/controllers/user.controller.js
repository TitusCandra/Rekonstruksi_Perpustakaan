const pool = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

exports.register = async (req, res) => {
  try {
    const { nama_lengkap, username, password, role = "member" } = req.body;
    if (!nama_lengkap || !username || !password)
      return res.status(400).json({ message: "Semua field wajib diisi." });

    const [existingUser] = await pool.query(
      "SELECT username FROM users WHERE username = ?",
      [username]
    );
    if (existingUser.length > 0)
      return res.status(409).json({ message: "Username sudah terdaftar." });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const sql =
      "INSERT INTO users (nama_lengkap, username, password, role) VALUES (?, ?, ?, ?)";
    await pool.query(sql, [nama_lengkap, username, hashedPassword, role]);

    res.status(201).json({ message: "Pengguna berhasil didaftarkan." });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password)
      return res
        .status(400)
        .json({ message: "Username dan password wajib diisi." });

    const [users] = await pool.query("SELECT * FROM users WHERE username = ?", [
      username,
    ]);
    if (users.length === 0)
      return res.status(401).json({ message: "Username atau password salah." });

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(401).json({ message: "Username atau password salah." });

    const payload = { id: user.id, username: user.username, role: user.role };
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    res.status(200).json({ message: "Login berhasil", token, user: payload });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const [users] = await pool.query(
      "SELECT id, nama_lengkap, username, role, created_at FROM users ORDER BY created_at DESC"
    );
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
