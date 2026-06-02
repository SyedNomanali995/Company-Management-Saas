const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const User = require('../models/User');

exports.protect = asyncHandler(async (req, res, next) => {
    let token = req.cookies.token || req.headers.authorization?.split(' ')[1];

    if (!token) {
        res.status(401);
        throw new Error('Not authorized, token missing');
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = await User.findById(decoded.id).select('-password');
        if (!req.user) {
            res.status(401);
            throw new Error('Not authorized, user not found');
        }
        next();
    } catch (error) {
        res.status(401);
        throw new Error('Not authorized, token invalid');
    }
});

exports.authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            res.status(403);
            throw new Error('Forbidden: access denied');
        }
        next();
    };
};
