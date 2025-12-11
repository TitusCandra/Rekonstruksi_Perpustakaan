const express = require("express");
const router = express.Router();
const bookController = require("../controllers/book.controller");
const { verifyToken, isAdmin } = require("../middleware/auth.middleware");

router.get("/", bookController.getAllBooks);
router.get("/:id", bookController.getBookById);
router.post("/", verifyToken, isAdmin, bookController.createBook);
router.put("/:id", verifyToken, isAdmin, bookController.updateBook);
router.delete("/:id", verifyToken, isAdmin, bookController.deleteBook);

module.exports = router;
