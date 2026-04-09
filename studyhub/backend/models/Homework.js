const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema(
    {
        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        fileUrl: {
            type: String,
            required: true,
        },
        filePublicId: {
            type: String,
            default: null,
        },
        submittedAt: {
            type: Date,
            default: Date.now,
        },
        feedback: {
            type: String,
            default: null,
        },
        grade: {
            type: String,
            default: null,
        },
    },
    { _id: true }
);

const homeworkSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Title is required'],
            trim: true,
        },
        description: {
            type: String,
            default: '',
        },
        subject: {
            type: String,
            required: [true, 'Subject is required'],
            trim: true,
        },
        assignedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        collegeDomain: {
            type: String,
            required: true,
            lowercase: true,
        },
        deadline: {
            type: Date,
            required: [true, 'Deadline is required'],
        },
        submissions: [submissionSchema],
    },
    { timestamps: true }
);

homeworkSchema.index({ collegeDomain: 1, subject: 1, deadline: -1 });

module.exports = mongoose.model('Homework', homeworkSchema);
