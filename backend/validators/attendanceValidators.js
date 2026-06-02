const { body, query, validationResult } = require('express-validator');

const runValidation = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        const message = errors.array().map((err) => err.msg).join(', ');
        res.status(422);
        return next(new Error(message));
    }
    next();
};

exports.validateAttendanceCreate = [
    body('employeeId').optional().isMongoId().withMessage('Employee ID must be valid'),
    body('date').optional().isISO8601().withMessage('Valid date is required'),
    body('status').optional().isIn(['Present', 'Absent', 'Late', 'On Leave']).withMessage('Valid attendance status is required'),
    body('checkIn').optional().isISO8601().withMessage('Valid check-in datetime is required'),
    body('checkOut').optional().isISO8601().withMessage('Valid check-out datetime is required'),
    body('locationType').optional().isIn(['Office', 'Remote', 'GPS', 'QR']).withMessage('Valid location type is required'),
    runValidation,
];

exports.validateAttendanceQuery = [
    query('employeeId').optional().isMongoId().withMessage('Employee ID must be valid'),
    query('startDate').optional().isISO8601().withMessage('Valid start date is required'),
    query('endDate').optional().isISO8601().withMessage('Valid end date is required'),
    query('status').optional().isIn(['Present', 'Absent', 'Late', 'On Leave']).withMessage('Valid status is required'),
    runValidation,
];
