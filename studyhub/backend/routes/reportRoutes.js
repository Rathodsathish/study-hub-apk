const express = require('express');
const router = express.Router();
const { sendWeeklyReportEmail, getDashboardStats } = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

router.use(protect);

router.get('/weekly', requireRole('admin', 'teacher'), sendWeeklyReportEmail);
router.get('/stats', getDashboardStats);

module.exports = router;
