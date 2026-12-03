
const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");

const {
    addBook,
    getAllBooks,
    getBookById,
    updateBook,
    deleteBook
} = require("../controllers/bookController");

// Add a new book (Protected)
router.post("/", verifyToken, addBook);

// Get all available books (Public)
router.get("/", getAllBooks);

// Get book by ID (Public)
router.get("/:id", getBookById);

// Update book (Protected)
router.put("/:id", verifyToken, updateBook);

// Delete book (Protected)
router.delete("/:id", verifyToken, deleteBook);

module.exports = router;
