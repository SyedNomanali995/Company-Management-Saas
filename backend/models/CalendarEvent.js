const mongoose = require('mongoose');

const calendarEventSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
    },
    date: {
        type: Date,
        required: true,
    },
    time: {
        type: String,
        default: '09:00 AM',
    },
    type: {
        type: String,
        enum: ['Meeting', 'Training', 'Finance', 'Workshop', 'Holiday', 'Other'],
        default: 'Meeting',
    },
    description: {
        type: String,
        default: '',
    },
}, {
    timestamps: true,
});

module.exports = mongoose.model('CalendarEvent', calendarEventSchema);
