const mongoose = require('mongoose');

const recordSchema = new mongoose.Schema(
    {
        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        status: {
            type: String,
            enum: ['present', 'absent', 'late'],
            required: true,
        },
    },
    { _id: false }
);

const attendanceSchema = new mongoose.Schema(
    {
        subject: {
            type: String,
            required: [true, 'Subject is required'],
            trim: true,
        },
        teacherId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        collegeDomain: {
            type: String,
            required: true,
            lowercase: true,
        },
        date: {
            type: Date,
            required: [true, 'Date is required'],
            default: Date.now,
        },
        records: [recordSchema],
    },
    { timestamps: true }
);

attendanceSchema.index({ collegeDomain: 1, subject: 1, date: -1 });

module.exports = mongoose.model('Attendance', attendanceSchema);
