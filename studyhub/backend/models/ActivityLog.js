const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        actionType: {
            type: String,
            required: true,
            enum: [
                'REGISTER',
                'LOGIN',
                'LOGOUT',
                'NOTE_UPLOAD',
                'NOTE_DELETE',
                'HOMEWORK_CREATE',
                'HOMEWORK_SUBMIT',
                'HOMEWORK_FEEDBACK',
                'ATTENDANCE_MARK',
                'REPORT_SENT',
            ],
        },
        details: {
            type: mongoose.Schema.Types.Mixed,
            default: {},
        },
        ipAddress: {
            type: String,
            default: null,
        },
        timestamp: {
            type: Date,
            default: Date.now,
        },
    },
    { timestamps: false }
);

activityLogSchema.index({ userId: 1, timestamp: -1 });
activityLogSchema.index({ actionType: 1 });

module.exports = mongoose.model('ActivityLog', activityLogSchema);
