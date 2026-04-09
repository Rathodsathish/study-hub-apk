const User = require('../models/User');
const Notes = require('../models/Notes');
const Homework = require('../models/Homework');
const Attendance = require('../models/Attendance');
const ActivityLog = require('../models/ActivityLog');
const { sendWeeklyReport } = require('../utils/emailService');

// ── @desc   Trigger weekly report email
// ── @route  GET /api/report/weekly
// ── @access Private/Admin
const sendWeeklyReportEmail = async (req, res) => {
    try {
        const domain = req.user.collegeDomain;

        const [
            totalStudents,
            totalTeachers,
            totalNotes,
            totalHomework,
            attendanceSessions,
        ] = await Promise.all([
            User.countDocuments({ collegeDomain: domain, role: 'student' }),
            User.countDocuments({ collegeDomain: domain, role: 'teacher' }),
            Notes.countDocuments({ collegeDomain: domain }),
            Homework.countDocuments({ collegeDomain: domain }),
            Attendance.find({ collegeDomain: domain }).select('records'),
        ]);

        // Compute overall attendance percentage
        let totalMarks = 0;
        let totalPresent = 0;
        attendanceSessions.forEach((session) => {
            session.records.forEach((r) => {
                totalMarks += 1;
                if (r.status === 'present') totalPresent += 1;
            });
        });
        const attendancePercentage =
            totalMarks > 0 ? ((totalPresent / totalMarks) * 100).toFixed(1) : '0.0';

        const reportData = {
            collegeDomain: domain,
            generatedAt: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
            totalStudents,
            totalTeachers,
            totalNotes,
            totalHomework,
            attendancePercentage,
        };

        const to = process.env.COLLEGE_OFFICIAL_EMAIL;
        await sendWeeklyReport(to, reportData);

        await ActivityLog.create({
            userId: req.user._id,
            actionType: 'REPORT_SENT',
            details: { to, reportData },
            ipAddress: req.ip,
        });

        res.json({ success: true, message: `Weekly report sent to ${to}`, reportData });
    } catch (error) {
        console.error('Report error:', error);
        res.status(500).json({ success: false, message: 'Failed to send weekly report' });
    }
};

// ── @desc   Get dashboard stats
// ── @route  GET /api/report/stats
// ── @access Private
const getDashboardStats = async (req, res) => {
    try {
        const domain = req.user.collegeDomain;

        const [totalStudents, totalTeachers, totalNotes, totalHomework] = await Promise.all([
            User.countDocuments({ collegeDomain: domain, role: 'student' }),
            User.countDocuments({ collegeDomain: domain, role: 'teacher' }),
            Notes.countDocuments({ collegeDomain: domain }),
            Homework.countDocuments({ collegeDomain: domain }),
        ]);

        res.json({ success: true, stats: { totalStudents, totalTeachers, totalNotes, totalHomework } });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching stats' });
    }
};

module.exports = { sendWeeklyReportEmail, getDashboardStats };
