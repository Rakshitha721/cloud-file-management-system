const express = require("express");
const router = express.Router();
const {
  uploadFile,
  listFiles,
  deleteFile,
} = require("../controllers/fileController");
const verifyToken = require("../middleware/authMiddleware");

// ==================== FILE MANAGEMENT ROUTES ====================

// 📤 Upload a file (Local or AWS)
router.post("/upload", verifyToken, uploadFile);

// 📜 List all files of the logged-in user
router.get("/", verifyToken, listFiles);

// 🗑 Delete a file by its MongoDB ID
router.delete("/:id", verifyToken, deleteFile);

// ================================================================

module.exports = router;
