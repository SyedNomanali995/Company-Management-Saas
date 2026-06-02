const asyncHandler = require('express-async-handler');
const Attendance = require('../models/Attendance');
const Activity = require('../models/Activity');
const User = require('../models/User');
const sendEmail = require('../utils/emailService');

const normalizeDate = (value) => {
    const date = new Date(value);
    date.setHours(0, 0, 0, 0);
    return date;
};

exports.createAttendance = asyncHandler(async (req, res) => {
    const {
        employeeId,
        date,
        status,
        checkIn,
        checkOut,
        locationType,
        locationDetails,
        overtimeHours,
        notes,
    } = req.body;

    const employee = employeeId || req.user.id;
    const attendanceDate = normalizeDate(date || new Date());

    const existing = await Attendance.findOne({ employee, date: attendanceDate });
    if (existing) {
        existing.status = status || existing.status;
        existing.checkIn = checkIn || existing.checkIn;
        existing.checkOut = checkOut || existing.checkOut;
        existing.locationType = locationType || existing.locationType;
        existing.locationDetails = locationDetails || existing.locationDetails;
        existing.overtimeHours = overtimeHours ?? existing.overtimeHours;
        existing.notes = notes || existing.notes;
        await existing.save();
        return res.json({ attendance: existing, message: 'Attendance updated' });
    }

    const attendance = await Attendance.create({
        employee,
        date: attendanceDate,
        status,
        checkIn,
        checkOut,
        locationType,
        locationDetails,
        overtimeHours,
        notes,
    });

    res.status(201).json({ attendance });
});

exports.getAttendanceLogs = asyncHandler(async (req, res) => {
    const { employeeId, status, startDate, endDate, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (req.user.role === 'Employee') {
        filter.employee = req.user.id;
    } else if (employeeId) {
        filter.employee = employeeId;
    }

    if (status) filter.status = status;
    if (startDate) filter.date = { ...filter.date, $gte: normalizeDate(startDate) };
    if (endDate) filter.date = { ...filter.date, $lte: normalizeDate(endDate) };

    const attendance = await Attendance.find(filter)
        .populate('employee', 'fullName email role')
        .sort({ date: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit));

    const count = await Attendance.countDocuments(filter);
    res.json({ attendance, count, page: Number(page), limit: Number(limit) });
});

exports.getAttendanceSummary = asyncHandler(async (req, res) => {
    const { employeeId, startDate, endDate } = req.query;
    const filter = {};

    if (req.user.role === 'Employee') {
        filter.employee = req.user.id;
    } else if (employeeId) {
        filter.employee = employeeId;
    }

    if (startDate) filter.date = { ...filter.date, $gte: normalizeDate(startDate) };
    if (endDate) filter.date = { ...filter.date, $lte: normalizeDate(endDate) };

    const summary = await Attendance.aggregate([
        { $match: filter },
        {
            $group: {
                _id: '$status',
                count: { $sum: 1 },
                totalOvertime: { $sum: '$overtimeHours' },
            },
        },
    ]);

    const totals = summary.reduce((acc, item) => {
        acc[item._id] = item.count;
        acc.totalOvertime += item.totalOvertime;
        return acc;
    }, { Present: 0, Absent: 0, Late: 0, 'On Leave': 0, totalOvertime: 0 });

    res.json({ summary: totals });
});

exports.updateAttendance = asyncHandler(async (req, res) => {
    const attendance = await Attendance.findById(req.params.id);
    if (!attendance) {
        res.status(404);
        throw new Error('Attendance record not found');
    }

    if (req.user.role === 'Employee' && attendance.employee.toString() !== req.user.id) {
        res.status(403);
        throw new Error('Not authorized to update this attendance record');
    }

    Object.assign(attendance, req.body);
    await attendance.save();

    res.json({ attendance });
});

exports.deleteAttendance = asyncHandler(async (req, res) => {
    const attendance = await Attendance.findById(req.params.id);
    if (!attendance) {
        res.status(404);
        throw new Error('Attendance record not found');
    }

    await attendance.deleteOne();
    res.json({ message: 'Attendance record deleted' });
});

exports.sendAttendanceSummary = asyncHandler(async (req, res) => {
    const { startDate, endDate } = req.query;
    const filter = {};

    if (req.user.role === 'Employee') {
        filter.employee = req.user.id;
    }

    if (startDate) filter.date = { ...filter.date, $gte: normalizeDate(startDate) };
    if (endDate) filter.date = { ...filter.date, $lte: normalizeDate(endDate) };

    const summary = await Attendance.aggregate([
        { $match: filter },
        {
            $group: {
                _id: '$status',
                count: { $sum: 1 },
                totalOvertime: { $sum: '$overtimeHours' },
            },
        },
    ]);

    const totals = summary.reduce((acc, item) => {
        acc[item._id] = item.count;
        acc.totalOvertime += item.totalOvertime;
        return acc;
    }, { Present: 0, Absent: 0, Late: 0, 'On Leave': 0, totalOvertime: 0 });

    const summaryText = `Attendance Summary\nPresent: ${totals.Present}\nAbsent: ${totals.Absent}\nLate: ${totals.Late}\nOn Leave: ${totals['On Leave']}\nOvertime: ${totals.totalOvertime}h`;

    await sendEmail({
        to: req.user.email,
        subject: 'Attendance Summary Report',
        text: summaryText,
    });

    await Activity.create({
        title: 'Attendance summary sent',
        description: `Summary emailed to ${req.user.email}.`,
        type: 'attendance',
        user: req.user.id,
    });

    res.json({ message: 'Attendance summary sent', summary: totals });
});
