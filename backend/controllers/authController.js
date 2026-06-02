const bcrypt = require('bcryptjs');
const asyncHandler = require('express-async-handler');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const Role = require('../models/Role');
const sendEmail = require('../utils/emailService');
const Otp = require('../models/Otp');

const generateToken = (userId) => {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '1d',
    });
};

exports.registerUser = asyncHandler(async (req, res) => {
    const { fullName, email, password, role } = req.body;

    if (!fullName || !email || !password) {
        res.status(400);
        throw new Error('Full name, email, and password are required');
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
        res.status(409);
        throw new Error('Email already exists');
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const verificationToken = crypto.randomBytes(20).toString('hex');
    const emailConfigured = Boolean(process.env.EMAIL_HOST && process.env.EMAIL_USER);

    const user = await User.create({
        fullName,
        email,
        password: hashedPassword,
        role: role || 'Employee',
        verificationToken: emailConfigured ? verificationToken : undefined,
        emailVerified: !emailConfigured,
    });

    if (emailConfigured) {
        const verifyUrl = `${process.env.CLIENT_URL}/verify-email?token=${verificationToken}&email=${email}`;
        await sendEmail({
            to: email,
            subject: 'Verify your email for Company Management',
            text: `Welcome ${fullName}! Verify your email using this link: ${verifyUrl}`,
        });
    }

    res.status(201).json({
        message: emailConfigured
            ? 'User registered successfully. Please verify your email.'
            : 'User registered successfully. Email auto-verified (email service not configured).',
        user: {
            id: user._id,
            fullName: user.fullName,
            email: user.email,
            role: user.role,
        },
    });
});

exports.verifyEmail = asyncHandler(async (req, res) => {
    const { token, email } = req.query;

    const user = await User.findOne({ email, verificationToken: token });
    if (!user) {
        res.status(400);
        throw new Error('Invalid email verification token');
    }

    user.emailVerified = true;
    user.verificationToken = undefined;
    await user.save();

    res.json({ message: 'Email verified successfully' });
});

exports.loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
        res.status(401);
        throw new Error('Invalid credentials');
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
        res.status(401);
        throw new Error('Invalid credentials');
    }

    if (!user.emailVerified) {
        res.status(403);
        throw new Error('Email verification is required');
    }

    const token = generateToken(user._id);

    res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'none',
        maxAge: 1000 * 60 * 60 * 24,
    });

    res.json({
        token,
        user: {
            id: user._id,
            fullName: user.fullName,
            email: user.email,
            role: user.role,
        },
    });
});

exports.logoutUser = asyncHandler(async (req, res) => {
    res.cookie('token', '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'none',
        expires: new Date(0),
    });

    res.json({ message: 'Logged out successfully' });
});

exports.forgotPassword = asyncHandler(async (req, res) => {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
        res.status(404);
        throw new Error('User not found');
    }

    const resetToken = crypto.randomBytes(20).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpires = Date.now() + 1000 * 60 * 60;
    await user.save();

    const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}&email=${email}`;
    await sendEmail({
        to: email,
        subject: 'Password Reset Request',
        text: `Reset your password using this link: ${resetUrl}`,
    });

    res.json({ message: 'Reset link sent to email' });
});

exports.resetPassword = asyncHandler(async (req, res) => {
    const { token, email } = req.query;
    const { password } = req.body;

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
        email,
        resetPasswordToken: hashedToken,
        resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
        res.status(400);
        throw new Error('Invalid or expired reset token');
    }

    user.password = await bcrypt.hash(password, await bcrypt.genSalt(10));
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ message: 'Password reset successfully' });
});

exports.getProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
        res.status(404);
        throw new Error('User not found');
    }

    res.json({ user });
});

// Send OTP with rate-limiting and cooldown
exports.sendOtp = asyncHandler(async (req, res) => {
    const { email } = req.body;
    if (!email) {
        res.status(400);
        throw new Error('Email is required');
    }

    // cooldown: at least 60 seconds between sends for the same email
    const recent = await Otp.findOne({ email }).sort({ createdAt: -1 });
    const now = Date.now();
    if (recent) {
        const secondsSince = (now - new Date(recent.createdAt).getTime()) / 1000;
        if (secondsSince < 60) {
            res.status(429);
            throw new Error('Please wait before requesting another OTP (cooldown 60s)');
        }
    }

    // hourly limit: max 5 OTPs per hour
    const oneHourAgo = new Date(now - 1000 * 60 * 60);
    const sentCount = await Otp.countDocuments({ email, createdAt: { $gte: oneHourAgo } });
    if (sentCount >= 5) {
        res.status(429);
        throw new Error('Too many OTP requests for this email. Try again later');
    }

    // generate 6-digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const codeHash = crypto.createHash('sha256').update(code).digest('hex');
    const expiresAt = new Date(now + 1000 * 60 * 10); // 10 minutes

    // store OTP
    await Otp.create({ email, codeHash, expiresAt, used: false });

    // send email (best effort)
    try {
        await sendEmail({
            to: email,
            subject: 'Your OTP code',
            text: `Your verification code is ${code}. It expires in 10 minutes. Do not share this code with anyone.`,
        });
    } catch (err) {
        // don't reveal email sending failures in production
        console.error('Failed to send OTP email', err.message || err);
    }

    res.json({ message: 'OTP sent if the email exists' });
});

// Verify OTP
exports.verifyOtp = asyncHandler(async (req, res) => {
    const { email, code } = req.body;
    if (!email || !code) {
        res.status(400);
        throw new Error('Email and code are required');
    }

    const codeHash = crypto.createHash('sha256').update(code).digest('hex');

    // find unused, unexpired otp matching hash
    const otp = await Otp.findOne({ email, codeHash, used: false, expiresAt: { $gt: Date.now() } });
    if (!otp) {
        res.status(400);
        throw new Error('Invalid or expired OTP');
    }

    otp.used = true;
    await otp.save();

    res.json({ message: 'OTP verified' });
});
