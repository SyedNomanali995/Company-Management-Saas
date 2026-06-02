const mongoose = require('mongoose');

const candidateSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: [true, 'Candidate full name is required'],
        trim: true,
    },
    email: {
        type: String,
        required: [true, 'Candidate email is required'],
        lowercase: true,
        trim: true,
    },
    phone: {
        type: String,
        trim: true,
    },
    position: {
        type: String,
        required: [true, 'Position is required'],
    },
    source: {
        type: String,
        enum: ['Referral', 'Job Board', 'LinkedIn', 'Website', 'Recruiter', 'Other'],
        default: 'Website',
    },
    status: {
        type: String,
        enum: ['Applied', 'Interviewing', 'Offered', 'Hired', 'Rejected'],
        default: 'Applied',
    },
    resumeUrl: {
        type: String,
        default: '',
    },
    stage: {
        type: String,
        enum: ['Screening', 'Phone Interview', 'Onsite Interview', 'Offer', 'Closed'],
        default: 'Screening',
    },
    assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
    notes: {
        type: String,
        default: '',
    },
    appliedAt: {
        type: Date,
        default: Date.now,
    },
}, {
    timestamps: true,
});

candidateSchema.index({ email: 1 });
candidateSchema.index({ position: 1 });

module.exports = mongoose.model('Candidate', candidateSchema);
