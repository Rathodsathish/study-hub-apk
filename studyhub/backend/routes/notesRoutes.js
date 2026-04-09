const express = require("express");
const router = express.Router();

const {
  uploadNote,
  getNotes,
  getNoteById,
  deleteNote
} = require("../controllers/notesController");

const { protect } = require("../middleware/authMiddleware");

// Import multer upload middleware
const upload = require("../utils/fileUpload");


// ─────────────────────────────────────────────
// All routes require authentication
// ─────────────────────────────────────────────
router.use(protect);


// ─────────────────────────────────────────────
// Get all notes
// ─────────────────────────────────────────────
router.get("/", getNotes);


// ─────────────────────────────────────────────
// Upload note (PDF / DOC / PPT etc)
// ─────────────────────────────────────────────
router.post(
  "/",
  upload.single("file"),   // "file" must match FormData field in mobile app
  uploadNote
);


// ─────────────────────────────────────────────
// Get single note by ID
// ─────────────────────────────────────────────
router.get("/:id", getNoteById);


// ─────────────────────────────────────────────
// Delete note
// ─────────────────────────────────────────────
router.delete("/:id", deleteNote);


module.exports = router;