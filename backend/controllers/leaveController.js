const asyncHandler = require('express-async-handler');
const LeaveRequest = require('../models/LeaveRequest');

const formatDateRange = (start, end) => {
    const opts = { month: 'short', day: 'numeric' };
    const startStr = new Date(start).toLocaleDateString('en-US', opts);
    const endStr = new Date(end).toLocaleDateString('en-US', opts);
    if (startStr === endStr) return startStr;
    return `${startStr} - ${endStr}`;
};

const capitalizeStatus = (status) => {
    const map = {
        pending: 'Pending',
        approved: 'Approved',
        rejected: 'Rejected',
        review: 'Review',
    };
    return map[status] || status;
};

const formatLeave = (leave) => ({
    id: leave._id,
    employee: leave.employee?.fullName || 'Unknown',
    type: leave.type,
    status: capitalizeStatus(leave.status),
    dates: formatDateRange(leave.startDate, leave.endDate),
    reason: leave.reason,
});

exports.getLeaveRequests = asyncHandler(async (req, res) => {
    const filter = req.user.role === 'Employee' ? { employee: req.user.id } : {};
    const leaves = await LeaveRequest.find(filter)
        .populate('employee', 'fullName email')
        .sort({ createdAt: -1 });

    res.json(leaves.map(formatLeave));
});

exports.createLeaveRequest = asyncHandler(async (req, res) => {
    const { type, startDate, endDate, reason } = req.body;
    const leave = await LeaveRequest.create({
        employee: req.user.id,
        type,
        startDate,
        endDate,
        reason,
    });

    await leave.populate('employee', 'fullName email');
    res.status(201).json(formatLeave(leave));
});

exports.updateLeaveRequest = asyncHandler(async (req, res) => {
    const leave = await LeaveRequest.findById(req.params.id);
    if (!leave) {
        res.status(404);
        throw new Error('Leave request not found');
    }

    if (req.user.role === 'Employee' && leave.employee.toString() !== req.user.id) {
        res.status(403);
        throw new Error('Not authorized to update this leave request');
    }

    if (req.body.status) {
        leave.status = req.body.status;
    }
    if (req.body.type) leave.type = req.body.type;
    if (req.body.startDate) leave.startDate = req.body.startDate;
    if (req.body.endDate) leave.endDate = req.body.endDate;
    if (req.body.reason !== undefined) leave.reason = req.body.reason;

    await leave.save();
    await leave.populate('employee', 'fullName email');
    res.json(formatLeave(leave));
});
