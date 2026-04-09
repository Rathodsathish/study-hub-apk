const Homework = require('../models/Homework');
const ActivityLog = require('../models/ActivityLog');

// ── @desc   Create homework (teacher only)
// ── @route  POST /api/homework
// ── @access Private/Teacher
const createHomework = async (req, res) => {
    try {
        const { title, description, subject, deadline } = req.body;

        if (!title || !subject || !deadline) {
            return res.status(400).json({ success: false, message: 'Title, subject, and deadline are required' });
        }

        const hw = await Homework.create({
            title,
            description,
            subject,
            assignedBy: req.user._id,
            collegeDomain: req.user.collegeDomain,
            deadline: new Date(deadline),
        });

        await ActivityLog.create({
            userId: req.user._id,
            actionType: 'HOMEWORK_CREATE',
            details: { homeworkId: hw._id, title },
            ipAddress: req.ip,
        });

        res.status(201).json({ success: true, message: 'Homework created', homework: hw });
    } catch (error) {
        console.error('Create homework error:', error);
        res.status(500).json({ success: false, message: 'Server error creating homework' });
    }
};

// ── @desc   Get all homework (college-scoped)
// ── @route  GET /api/homework
// ── @access Private
const getHomework = async (req, res) => {
    try {
        const { subject, page = 1, limit = 20 } = req.query;
        const filter = { collegeDomain: req.user.collegeDomain };

        if (subject) filter.subject = new RegExp(subject, 'i');

        const homework = await Homework.find(filter)
            .populate('assignedBy', 'name teacherId')
            .sort({ deadline: 1 })
            .skip((page - 1) * limit)
            .limit(Number(limit));

        const total = await Homework.countDocuments(filter);

        res.json({ success: true, total, page: Number(page), homework });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error fetching homework' });
    }
};

// ── @desc   Submit homework (student)
// ── @route  POST /api/homework/:id/submit
// ── @access Private/Student
const submitHomework = async (req, res) => {
    try {
        const hw = await Homework.findById(req.params.id);
        if (!hw || hw.collegeDomain !== req.user.collegeDomain) {
            return res.status(404).json({ success: false, message: 'Homework not found' });
        }

        if (new Date() > hw.deadline) {
            return res.status(400).json({ success: false, message: 'Submission deadline has passed' });
        }

        // Check already submitted
        const alreadySubmitted = hw.submissions.some(
            (s) => s.studentId.toString() === req.user._id.toString()
        );
        if (alreadySubmitted) {
            return res.status(409).json({ success: false, message: 'You have already submitted this homework' });
        }

        if (!req.file) {
            return res.status(400).json({ success: false, message: 'Submission file is required' });
        }

        hw.submissions.push({
            studentId: req.user._id,
            fileUrl: req.file.path,
            filePublicId: req.file.filename,
            submittedAt: new Date(),
        });

        await hw.save();

        await ActivityLog.create({
            userId: req.user._id,
            actionType: 'HOMEWORK_SUBMIT',
            details: { homeworkId: hw._id },
            ipAddress: req.ip,
        });

        res.json({ success: true, message: 'Homework submitted successfully' });
    } catch (error) {
        console.error('Submit homework error:', error);
        res.status(500).json({ success: false, message: 'Server error submitting homework' });
    }
};

// ── @desc   Add feedback to a submission (teacher)
// ── @route  PUT /api/homework/:id/feedback/:studentId
// ── @access Private/Teacher
const addFeedback = async (req, res) => {
    try {
        const { feedback, grade } = req.body;
        const hw = await Homework.findById(req.params.id);

        if (!hw || hw.collegeDomain !== req.user.collegeDomain) {
            return res.status(404).json({ success: false, message: 'Homework not found' });
        }

        const submission = hw.submissions.find(
            (s) => s.studentId.toString() === req.params.studentId
        );

        if (!submission) {
            return res.status(404).json({ success: false, message: 'Submission not found' });
        }

        submission.feedback = feedback || null;
        submission.grade = grade || null;
        await hw.save();

        await ActivityLog.create({
            userId: req.user._id,
            actionType: 'HOMEWORK_FEEDBACK',
            details: { homeworkId: hw._id, studentId: req.params.studentId },
            ipAddress: req.ip,
        });

        res.json({ success: true, message: 'Feedback added successfully', submission });
    } catch (error) {
        console.error('Feedback error:', error);
        res.status(500).json({ success: false, message: 'Server error adding feedback' });
    }
};

module.exports = { createHomework, getHomework, submitHomework, addFeedback };
