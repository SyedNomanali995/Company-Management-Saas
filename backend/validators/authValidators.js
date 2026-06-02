const { body, query, validationResult } = require('express-validator');

const runValidation = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        const message = errors.array().map((error) => error.msg).join(', ');
        res.status(422);
        return next(new Error(message));
    }
    next();
};

exports.validateRegister = [
    body('fullName').trim().notEmpty().withMessage('Full name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
    runValidation,
];

exports.validateLogin = [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
    runValidation,
];

exports.validateEmail = [
    body('email').isEmail().withMessage('Valid email is required'),
    runValidation,
];

exports.validateResetPassword = [
    query('token').notEmpty().withMessage('Reset token is required'),
    query('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
    runValidation,
];

exports.validateSendOtp = [
    body('email').isEmail().withMessage('Valid email is required'),
    runValidation,
];

exports.validateVerifyOtp = [
    body('email').isEmail().withMessage('Valid email is required'),
    body('code').isLength({ min: 6, max: 6 }).withMessage('OTP code must be 6 digits'),
    runValidation,
];
