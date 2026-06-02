const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    status: {
        type: String,
        enum: ['Planning', 'In Progress', 'Review', 'Completed', 'On Hold'],
        default: 'Planning',
    },
    dueDate: {
        type: Date,
        required: true,
    },
    progress: {
        type: Number,
        min: 0,
        max: 100,
        default: 0,
    },
    description: {
        type: String,
        default: '',
    },
}, {
    timestamps: true,
});

module.exports = mongoose.model('Project', projectSchema);
