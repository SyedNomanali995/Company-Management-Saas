const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
    employee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    date: {
        type: Date,
        required: true,
    },
    status: {
        type: String,
        enum: ['Present', 'Absent', 'Late', 'On Leave'],
        default: 'Present',
    },
    checkIn: Date,
    checkOut: Date,
    locationType: {
        type: String,
        enum: ['Office', 'Remote', 'GPS', 'QR'],
        default: 'Office',
    },
    locationDetails: {
        type: String,
        default: '',
    },
    overtimeHours: {
        type: Number,
        default: 0,
    },
    notes: {
        type: String,
        default: '',
    },
}, {
    timestamps: true,
});

attendanceSchema.index({ employee: 1, date: 1 }, { unique: true });
attendanceSchema.index({ date: 1, status: 1 });

module.exports = mongoose.model('Attendance', attendanceSchema);
