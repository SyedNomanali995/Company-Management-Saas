const asyncHandler = require('express-async-handler');
const crypto = require('crypto');
const User = require('../models/User');
const Activity = require('../models/Activity');
const LeaveRequest = require('../models/LeaveRequest');
const CalendarEvent = require('../models/CalendarEvent');
const Notification = require('../models/Notification');
const sendEmail = require('../utils/emailService');

exports.getCurrentUser = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
        res.status(404);
        throw new Error('User not found');
    }

    res.json({ user });
});

exports.getUsers = asyncHandler(async (req, res) => {
    const users = await User.find().select('-password');
    res.json({ users, count: users.length });
});

exports.getUserStats = asyncHandler(async (req, res) => {
    const users = await User.find().select('emailVerified role');
    const verifiedCount = users.filter((u) => u.emailVerified).length;
    const openRoles = await User.distinct('role');

    res.json({
        total: users.length,
        verifiedPercent: users.length > 0 ? Math.round((verifiedCount / users.length) * 100) : 0,
        verifiedCount,
        roleCount: openRoles.length,
        pendingInvites: 0,
    });
});

exports.getUserById = asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
        res.status(404);
        throw new Error('User not found');
    }

    const [leaveCount, upcomingEvents] = await Promise.all([
        LeaveRequest.countDocuments({ employee: user._id }),
        CalendarEvent.countDocuments({ date: { $gte: new Date() } }),
    ]);

    res.json({
        user,
        stats: {
            leaveRequests: leaveCount,
            upcomingEvents,
            activityScore: Math.min(100, 50 + leaveCount * 5 + (user.emailVerified ? 20 : 0)),
            status: user.emailVerified ? 'Active' : 'Pending verification',
        },
    });
});

exports.updateUser = asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) {
        res.status(404);
        throw new Error('User not found');
    }

    const { fullName, role, emailVerified } = req.body;
    if (fullName) user.fullName = fullName;
    if (role) user.role = role;
    if (emailVerified !== undefined) user.emailVerified = emailVerified;

    await user.save();

    res.json({ user: await User.findById(user._id).select('-password') });
});

exports.inviteUser = asyncHandler(async (req, res) => {
    const { email, fullName, role } = req.body;
    if (!email) {
        res.status(400);
        throw new Error('Email is required');
    }

    const inviteUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/register`;
    await sendEmail({
        to: email,
        subject: 'You are invited to Company Management',
        text: `Hello${fullName ? ` ${fullName}` : ''}, you have been invited to join. Register here: ${inviteUrl}${role ? ` (Suggested role: ${role})` : ''}`,
    });

    await Activity.create({
        title: 'Employee invite sent',
        description: `Invitation email sent to ${email}.`,
        type: 'hr',
        user: req.user.id,
    });

    res.json({ message: 'Invite sent successfully', inviteUrl });
});

exports.sendUserMessage = asyncHandler(async (req, res) => {
    const { message } = req.body;
    if (!message) {
        res.status(400);
        throw new Error('Message is required');
    }

    const user = await User.findById(req.params.id);
    if (!user) {
        res.status(404);
        throw new Error('User not found');
    }

    await Notification.create({
        user: user._id,
        title: `Message from ${req.user.fullName}`,
        description: message,
    });

    res.json({ message: 'Message sent successfully' });
});
