const express = require('express');
const router = express.Router();

const {
    markAttendance,
    getAttendanceSummary,
    getAttendanceReport,
} = require('../controllers/attendanceController');

const { protect, authorize } = require('../middleware/authMiddleware');

// All attendance routes require login
router.use(protect);

// Only teachers (and admins if you want) can mark attendance
router.post('/', authorize('teacher', 'admin'), markAttendance);

// Students can view summary (their own)
router.get('/summary', getAttendanceSummary);

// Only teachers/admins can view full report
router.get('/report', authorize('teacher', 'admin'), getAttendanceReport);

module.exports = router;