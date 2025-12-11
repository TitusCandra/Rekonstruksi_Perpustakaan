const express = require("express");
const router = express.Router();
const transactionController = require("../controllers/transaction.controller");
const { verifyToken, isAdmin } = require("../middleware/auth.middleware");

// Semua rute di sini memerlukan token yang valid
router.use(verifyToken);

// Rute ini hanya untuk member melihat transaksinya sendiri
router.get("/my-transactions", transactionController.getUserTransactions);

// Rute-rute ini hanya untuk admin
router.post("/borrow", isAdmin, transactionController.borrowBook);
router.post("/return", isAdmin, transactionController.returnBook);
router.get("/", isAdmin, transactionController.getAllTransactions);

module.exports = router;
