const jwt = require('jsonwebtoken');
const User = require('../models/User');
const College = require('../models/College');
const ActivityLog = require('../models/ActivityLog');

// ── Helper: generate JWT ──────────────────────────────────────────────────────
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    });
};

// ── Helper: log activity ──────────────────────────────────────────────────────
const logActivity = async (userId, actionType, details = {}, ip = null) => {
    try {
        await ActivityLog.create({ userId, actionType, details, ipAddress: ip });
    } catch (err) {
        console.error('Activity log error:', err.message);
    }
};

// ── @desc   Register a new user
// ── @route  POST /api/auth/register
// ── @access Public
const register = async (req, res) => {
    try {
        const { name, email, password, role, collegeName, studentId, teacherId } = req.body;

        // ── Basic validation ──────────────────────────────────────────────────────
        if (!name || !email || !password || !role || !collegeName) {
            return res.status(400).json({ success: false, message: 'All fields are required' });
        }

        if (!['student', 'teacher'].includes(role)) {
            return res.status(400).json({ success: false, message: 'Role must be student or teacher' });
        }

        // ── Extract domain from email ─────────────────────────────────────────────
        const emailDomain = email.split('@')[1]?.toLowerCase();
        if (!emailDomain) {
            return res.status(400).json({ success: false, message: 'Invalid email format' });
        }

        // ── Validate against registered college domains ───────────────────────────
        const college = await College.findOne({ collegeDomain: emailDomain });
        if (!college) {
            return res.status(403).json({
                success: false,
                message:
                    'This platform is restricted to verified members of registered colleges only. Please use your official college email ID to continue.',
            });
        }

        // ── Check if user already exists ──────────────────────────────────────────
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ success: false, message: 'Email already registered' });
        }

        // ── Role-specific ID validation ───────────────────────────────────────────
        if (role === 'student' && !studentId) {
            return res.status(400).json({ success: false, message: 'Student ID is required for students' });
        }
        if (role === 'teacher' && !teacherId) {
            return res.status(400).json({ success: false, message: 'Teacher ID is required for teachers' });
        }

        // ── Create user ───────────────────────────────────────────────────────────
        const user = await User.create({
            name,
            email,
            password,
            role,
            collegeName: college.collegeName,
            collegeDomain: emailDomain,
            studentId: role === 'student' ? studentId : null,
            teacherId: role === 'teacher' ? teacherId : null,
        });

        await logActivity(user._id, 'REGISTER', { role, collegeName: college.collegeName }, req.ip);

        const token = generateToken(user._id);

        res.status(201).json({
            success: true,
            message: 'Registration successful',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                collegeName: user.collegeName,
                collegeDomain: user.collegeDomain,
                studentId: user.studentId,
                teacherId: user.teacherId,
            },
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ success: false, message: 'Server error during registration' });
    }
};

// ── @desc   Login user
// ── @route  POST /api/auth/login
// ── @access Public
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email and password are required' });
        }

        // Select password since it's hidden by default
        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        if (!user.isActive) {
            return res.status(403).json({ success: false, message: 'Account has been deactivated' });
        }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        await logActivity(user._id, 'LOGIN', {}, req.ip);

        const token = generateToken(user._id);

        res.json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                collegeName: user.collegeName,
                collegeDomain: user.collegeDomain,
                studentId: user.studentId,
                teacherId: user.teacherId,
                profilePhoto: user.profilePhoto,
            },
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, message: 'Server error during login' });
    }
};

// ── @desc   Get current user profile
// ── @route  GET /api/auth/me
// ── @access Private
const getMe = async (req, res) => {
    res.json({ success: true, user: req.user });
};

module.exports = { register, login, getMe };
