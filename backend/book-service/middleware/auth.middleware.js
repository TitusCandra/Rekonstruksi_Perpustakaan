const jwt = require("jsonwebtoken");
require("dotenv").config();

const verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Token tidak disediakan atau tidak valid." });
  }

  const token = authHeader.split(" ")[1];

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: "Token tidak valid." });
    req.user = user;
    next();
  });
};

const isAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "Akses ditolak. Admin diperlukan." });
  }
  next();
};

const isMember = (req, res, next) => {
  if (!req.user || req.user.role !== "member") {
    return res.status(403).json({ message: "Akses ditolak. Hanya member yang bisa meminjam buku." });
  }
  next();
};

const allowRoles = (roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Akses ditolak. Role tidak diizinkan." });
    }
    next();
  };
};

module.exports = { verifyToken, isAdmin, isMember, allowRoles };