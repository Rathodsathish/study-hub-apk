const express = require("express");
const router = express.Router();
const {
  createHomework,
  getHomework,
  submitHomework,
  addFeedback
} = require("../controllers/homeworkController");

const { protect, requireRole } = require("../middleware/authMiddleware");

const upload = require("../utils/fileUpload");

router.use(protect);

// Teacher creates homework
router.post("/", requireRole("teacher"), createHomework);

// Get homework
router.get("/", getHomework);

// Student submits homework
router.post(
  "/:id/submit",
  requireRole("student"),
  upload.single("file"),
  submitHomework
);

// Teacher gives feedback
router.put(
  "/:id/feedback/:studentId",
  requireRole("teacher"),
  addFeedback
);

module.exports = router;