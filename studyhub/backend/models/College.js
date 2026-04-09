const mongoose = require('mongoose');

const collegeSchema = new mongoose.Schema(
    {
        collegeName: {
            type: String,
            required: [true, 'College name is required'],
            unique: true,
            trim: true,
        },
        collegeDomain: {
            type: String,
            required: [true, 'College domain is required'],
            unique: true,
            lowercase: true,
            trim: true,
            // e.g. "abccollege.edu"
        },
        officialEmail: {
            type: String,
            required: [true, 'Official email is required'],
            lowercase: true,
            trim: true,
        },
        address: {
            type: String,
            default: null,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('College', collegeSchema);
