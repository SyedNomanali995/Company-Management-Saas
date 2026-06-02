const { body, validationResult } = require('express-validator');

const runValidation = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        const message = errors.array().map((err) => err.msg).join(', ');
        res.status(422);
        return next(new Error(message));
    }
    next();
};

exports.validateCandidate = [
    body('fullName').trim().notEmpty().withMessage('Candidate full name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('position').trim().notEmpty().withMessage('Position is required'),
    runValidation,
];

exports.validateInterview = [
    body('candidateId').notEmpty().withMessage('Candidate ID is required'),
    body('interviewer').notEmpty().withMessage('Interviewer is required'),
    body('scheduledAt').isISO8601().toDate().withMessage('Scheduled date is required'),
    body('interviewType').trim().notEmpty().withMessage('Interview type is required'),
    runValidation,
];
