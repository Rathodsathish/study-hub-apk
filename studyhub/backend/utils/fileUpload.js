const multer = require("multer");
const path = require("path");
const fs = require("fs");

// ─────────────────────────────────────────
// Create uploads folder if not exists
// ─────────────────────────────────────────
const uploadDir = path.join(__dirname, "../uploads");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// ─────────────────────────────────────────
// Allowed file types
// ─────────────────────────────────────────
const allowedTypes = [
  "pdf",
  "doc",
  "docx",
  "ppt",
  "pptx",
  "xls",
  "xlsx",
  "jpg",
  "jpeg",
  "png"
];

// ─────────────────────────────────────────
// Multer Storage Configuration
// ─────────────────────────────────────────
const storage = multer.diskStorage({

  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },

  filename: function (req, file, cb) {

    const uniqueName =
      Date.now() + "-" + file.originalname.replace(/\s+/g, "_");

    cb(null, uniqueName);
  }

});

// ─────────────────────────────────────────
// File Filter
// ─────────────────────────────────────────
const fileFilter = (req, file, cb) => {

  const ext = path.extname(file.originalname)
    .replace(".", "")
    .toLowerCase();

  if (allowedTypes.includes(ext)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        `File type .${ext} not allowed. Allowed types: ${allowedTypes.join(
          ", "
        )}`
      ),
      false
    );
  }
};

// ─────────────────────────────────────────
// Multer Upload Setup
// ─────────────────────────────────────────
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024 // 100MB
  }
});

module.exports = upload;