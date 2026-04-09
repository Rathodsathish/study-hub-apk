const Attendance = require('../models/Attendance');
const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');

// ── @desc   Mark attendance for a session (teacher only)
// ── @route  POST /api/attendance
// ── @access Private/Teacher
const markAttendance = async (req, res) => {
    try {
        const { subject, date, records } = req.body;
        // records: [{ studentId: "226F1A6732", status: "present" }]

        if (!subject || !records || !Array.isArray(records) || records.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Subject and records are required',
            });
        }

        const sessionDate = date ? new Date(date) : new Date();

        const startOfDay = new Date(new Date(sessionDate).setHours(0, 0, 0, 0));
        const endOfDay = new Date(new Date(sessionDate).setHours(23, 59, 59, 999));

        const exists = await Attendance.findOne({
            teacherId: req.user._id,
            subject,
            date: { $gte: startOfDay, $lte: endOfDay },
        });

        if (exists) {
            return res.status(409).json({
                success: false,
                message: 'Attendance already marked for this session today',
            });
        }

        // 🔥 Convert roll numbers → ObjectIds
        const formattedRecords = [];

        for (const record of records) {
            const student = await User.findOne({
                studentId: record.studentId,
                collegeDomain: req.user.collegeDomain,
                role: 'student',
            });

            if (!student) {
                return res.status(404).json({
                    success: false,
                    message: `Student not found with ID: ${record.studentId}`,
                });
            }

            formattedRecords.push({
                studentId: student._id, // Store Mongo ObjectId internally
                status: record.status,
            });
        }

        const attendance = await Attendance.create({
            subject,
            teacherId: req.user._id,
            collegeDomain: req.user.collegeDomain,
            date: sessionDate,
            records: formattedRecords,
        });

        await ActivityLog.create({
            userId: req.user._id,
            actionType: 'ATTENDANCE_MARK',
            details: {
                attendanceId: attendance._id,
                subject,
                date: sessionDate,
                count: formattedRecords.length,
            },
            ipAddress: req.ip,
        });

        res.status(201).json({
            success: true,
            message: 'Attendance marked successfully',
            attendance,
        });

    } catch (error) {
        console.error('Mark attendance error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error marking attendance',
        });
    }
};

// ── @desc   Get attendance summary per student
// ── @route  GET /api/attendance/summary
// ── @access Private
const getAttendanceSummary = async (req, res) => {
    try {
        const { subject } = req.query;
        const filter = { collegeDomain: req.user.collegeDomain };
        if (subject) filter.subject = new RegExp(subject, 'i');

        if (req.user.role === 'student') {
            const sessions = await Attendance.find(filter).select('subject date records');
            const summary = {};

            sessions.forEach((session) => {
                if (!summary[session.subject]) {
                    summary[session.subject] = { total: 0, present: 0 };
                }

                const myRecord = session.records.find(
                    (r) => r.studentId.toString() === req.user._id.toString()
                );

                if (myRecord) {
                    summary[session.subject].total += 1;
                    if (myRecord.status === 'present') {
                        summary[session.subject].present += 1;
                    }
                }
            });

            const result = Object.entries(summary).map(([sub, data]) => ({
                subject: sub,
                totalClasses: data.total,
                present: data.present,
                percentage:
                    data.total > 0
                        ? ((data.present / data.total) * 100).toFixed(1)
                        : '0.0',
            }));

            return res.json({ success: true, summary: result });
        }

        const sessions = await Attendance.find({
            ...filter,
            teacherId: req.user._id,
        })
            .populate('records.studentId', 'name studentId')
            .sort({ date: -1 });

        res.json({ success: true, sessions });

    } catch (error) {
        console.error('Attendance summary error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching attendance summary',
        });
    }
};

// ── @desc   Full attendance report
// ── @route  GET /api/attendance/report
// ── @access Private/Teacher+Admin
const getAttendanceReport = async (req, res) => {
    try {
        const { subject } = req.query;
        const filter = { collegeDomain: req.user.collegeDomain };
        if (subject) filter.subject = new RegExp(subject, 'i');

        const sessions = await Attendance.find(filter)
            .populate('records.studentId', 'name studentId email')
            .sort({ date: -1 });

        const studentMap = {};

        sessions.forEach((session) => {
            session.records.forEach((record) => {
                const sid =
                    record.studentId?._id?.toString() ||
                    record.studentId?.toString();

                if (!studentMap[sid]) {
                    studentMap[sid] = {
                        student: record.studentId,
                        subjects: {},
                    };
                }

                if (!studentMap[sid].subjects[session.subject]) {
                    studentMap[sid].subjects[session.subject] = {
                        total: 0,
                        present: 0,
                    };
                }

                studentMap[sid].subjects[session.subject].total += 1;

                if (record.status === 'present') {
                    studentMap[sid].subjects[session.subject].present += 1;
                }
            });
        });

        const report = Object.values(studentMap).map((entry) => ({
            student: entry.student,
            subjectSummary: Object.entries(entry.subjects).map(
                ([sub, data]) => ({
                    subject: sub,
                    totalClasses: data.total,
                    present: data.present,
                    percentage:
                        data.total > 0
                            ? ((data.present / data.total) * 100).toFixed(1)
                            : '0.0',
                })
            ),
        }));

        res.json({ success: true, report });

    } catch (error) {
        console.error('Attendance report error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching report',
        });
    }
};

module.exports = {
    markAttendance,
    getAttendanceSummary,
    getAttendanceReport,
};