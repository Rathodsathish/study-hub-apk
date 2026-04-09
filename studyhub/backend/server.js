require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const connectDB = require("./config/db");

// ─────────────────────────────────────────
// Connect MongoDB
// ─────────────────────────────────────────
connectDB();

const app = express();


// ─────────────────────────────────────────
// Middleware
// ─────────────────────────────────────────
app.use(cors({
  origin: "*",
  methods: ["GET","POST","PUT","DELETE"],
  allowedHeaders: ["Content-Type","Authorization"]
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// ─────────────────────────────────────────
// Static File Access (Uploaded PDFs)
// IMPORTANT: allows phone to open uploaded files
// http://YOUR-IP:5000/uploads/filename.pdf
// ─────────────────────────────────────────
const uploadsPath = path.join(__dirname, "uploads");
app.use("/uploads", express.static(uploadsPath));


// ─────────────────────────────────────────
// API Routes
// ─────────────────────────────────────────
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/notes", require("./routes/notesRoutes"));
app.use("/api/homework", require("./routes/homeworkRoutes"));
app.use("/api/attendance", require("./routes/attendanceRoutes"));
app.use("/api/report", require("./routes/reportRoutes"));


// ─────────────────────────────────────────
// Health Check
// ─────────────────────────────────────────
app.get("/api", (req, res) => {
  res.json({
    success: true,
    message: "🎓 StudyHub API is running"
  });
});


// ─────────────────────────────────────────
// Root Route
// ─────────────────────────────────────────
app.get("/", (req, res) => {
  res.send("StudyHub Backend Running 🚀");
});


// ─────────────────────────────────────────
// 404 Handler
// ─────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found"
  });
});


// ─────────────────────────────────────────
// Global Error Handler
// ─────────────────────────────────────────
app.use((err, req, res, next) => {

  console.error("SERVER ERROR:", err);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error"
  });

});


// ─────────────────────────────────────────
// Start Server
// ─────────────────────────────────────────
const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {

  console.log("─────────────────────────────");
  console.log(`🚀 StudyHub server running`);
  console.log(`🌐 http://localhost:${PORT}`);
  console.log("─────────────────────────────");

});