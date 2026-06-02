const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema({
    candidate: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Candidate',
        required: true,
    },
    interviewer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    scheduledAt: {
        type: Date,
        required: [true, 'Scheduled date and time are required'],
    },
    interviewType: {
        type: String,
        enum: ['Phone', 'Video', 'Onsite'],
        default: 'Phone',
    },
    status: {
        type: String,
        enum: ['Scheduled', 'Completed', 'Cancelled', 'Rescheduled'],
        default: 'Scheduled',
    },
    location: {
        type: String,
        default: 'Zoom',
    },
    notes: {
        type: String,
        default: '',
    },
}, {
    timestamps: true,
});

interviewSchema.index({ scheduledAt: 1 });

module.exports = mongoose.model('Interview', interviewSchema);
