const asyncHandler = require('express-async-handler');
const Activity = require('../models/Activity');
const Notification = require('../models/Notification');
const Project = require('../models/Project');
const CalendarEvent = require('../models/CalendarEvent');
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const LeaveRequest = require('../models/LeaveRequest');

const formatRelativeTime = (date) => {
    const diff = Date.now() - new Date(date).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes} min ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    const days = Math.floor(hours / 24);
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const formatActivityTime = (date) => {
    const d = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const time = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    if (d >= today) return `Today ${time}`;
    if (d >= yesterday) return `Yesterday ${time}`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
};

exports.getActivities = asyncHandler(async (req, res) => {
    const activities = await Activity.find()
        .sort({ createdAt: -1 })
        .limit(50);

    res.json(activities.map((item) => ({
        id: item._id,
        title: item.title,
        description: item.description,
        time: formatActivityTime(item.createdAt),
        type: item.type,
        read: item.read,
    })));
});

exports.markActivitiesRead = asyncHandler(async (req, res) => {
    await Activity.updateMany({ read: false }, { read: true });
    res.json({ message: 'All activities marked as read' });
});

exports.getActivityMetrics = asyncHandler(async (req, res) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [updatesToday, unreadActivities, pendingLeaves, hrActions] = await Promise.all([
        Activity.countDocuments({ createdAt: { $gte: today } }),
        Activity.countDocuments({ read: false }),
        LeaveRequest.countDocuments({ status: 'pending' }),
        Activity.countDocuments({ type: 'hr', createdAt: { $gte: today } }),
    ]);

    res.json({
        updatesToday,
        pendingTasks: pendingLeaves,
        alerts: unreadActivities,
        teamActions: hrActions + updatesToday,
        openTasks: pendingLeaves,
        pendingApprovals: pendingLeaves,
        hrActions,
    });
});

exports.getNotifications = asyncHandler(async (req, res) => {
    const filter = {
        $or: [{ user: req.user.id }, { user: null }],
    };

    const notifications = await Notification.find(filter)
        .sort({ createdAt: -1 })
        .limit(50);

    res.json(notifications.map((item) => ({
        id: item._id,
        title: item.title,
        description: item.description,
        time: formatRelativeTime(item.createdAt),
        read: item.read,
    })));
});

exports.markNotificationsRead = asyncHandler(async (req, res) => {
    await Notification.updateMany(
        { $or: [{ user: req.user.id }, { user: null }], read: false },
        { read: true },
    );
    res.json({ message: 'All notifications marked as read' });
});

exports.clearNotifications = asyncHandler(async (req, res) => {
    await Notification.deleteMany({ $or: [{ user: req.user.id }, { user: null }] });
    res.json({ message: 'Notifications cleared' });
});

exports.getProjects = asyncHandler(async (req, res) => {
    const projects = await Project.find().sort({ dueDate: 1 });

    res.json(projects.map((item) => ({
        id: item._id,
        name: item.name,
        status: item.status,
        dueDate: new Date(item.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        progress: item.progress,
        description: item.description,
    })));
});

exports.getCalendarEvents = asyncHandler(async (req, res) => {
    const events = await CalendarEvent.find().sort({ date: 1 });

    res.json(events.map((item) => ({
        id: item._id,
        title: item.title,
        date: new Date(item.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        time: item.time,
        type: item.type,
        description: item.description,
    })));
});

exports.createCalendarEvent = asyncHandler(async (req, res) => {
    const { title, date, time, type, description } = req.body;
    const event = await CalendarEvent.create({ title, date, time, type, description });
    res.status(201).json({
        id: event._id,
        title: event.title,
        date: new Date(event.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        time: event.time,
        type: event.type,
        description: event.description,
    });
});

exports.updateCalendarEvent = asyncHandler(async (req, res) => {
    const event = await CalendarEvent.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!event) {
        res.status(404);
        throw new Error('Event not found');
    }
    res.json({ event });
});

exports.deleteCalendarEvent = asyncHandler(async (req, res) => {
    const event = await CalendarEvent.findById(req.params.id);
    if (!event) {
        res.status(404);
        throw new Error('Event not found');
    }
    await event.deleteOne();
    res.json({ message: 'Event deleted' });
});

exports.createProject = asyncHandler(async (req, res) => {
    const project = await Project.create(req.body);
    res.status(201).json({
        id: project._id,
        name: project.name,
        status: project.status,
        dueDate: new Date(project.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        progress: project.progress,
        description: project.description,
    });
});

exports.updateProject = asyncHandler(async (req, res) => {
    const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!project) {
        res.status(404);
        throw new Error('Project not found');
    }
    res.json({
        id: project._id,
        name: project.name,
        status: project.status,
        dueDate: new Date(project.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        progress: project.progress,
        description: project.description,
    });
});

exports.deleteProject = asyncHandler(async (req, res) => {
    const project = await Project.findById(req.params.id);
    if (!project) {
        res.status(404);
        throw new Error('Project not found');
    }
    await project.deleteOne();
    res.json({ message: 'Project deleted' });
});

exports.getProjectById = asyncHandler(async (req, res) => {
    const project = await Project.findById(req.params.id);
    if (!project) {
        res.status(404);
        throw new Error('Project not found');
    }
    res.json({
        id: project._id,
        name: project.name,
        status: project.status,
        dueDate: new Date(project.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        progress: project.progress,
        description: project.description,
    });
});

const formatChange = (current, previous) => {
    if (previous === 0) return current > 0 ? '+100%' : '0%';
    const change = ((current - previous) / previous) * 100;
    return `${change >= 0 ? '+' : ''}${change.toFixed(1)}%`;
};

exports.generateReport = asyncHandler(async (req, res) => {
    const PDFDocument = require('pdfkit');
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [users, todayAttendance, pendingLeaves] = await Promise.all([
        User.countDocuments(),
        Attendance.find({ date: { $gte: today } }),
        LeaveRequest.countDocuments({ status: 'pending' }),
    ]);

    const presentToday = todayAttendance.filter((a) => a.status === 'Present').length;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=performance-report.pdf');

    const doc = new PDFDocument({ margin: 50 });
    doc.pipe(res);
    doc.fontSize(20).text('Company Performance Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Generated: ${new Date().toLocaleString()}`);
    doc.moveDown();
    doc.text(`Total Employees: ${users}`);
    doc.text(`Present Today: ${presentToday}`);
    doc.text(`Pending Leave Approvals: ${pendingLeaves}`);
    doc.text(`Attendance Records Today: ${todayAttendance.length}`);
    doc.end();
});

exports.getDashboardOverview = asyncHandler(async (req, res) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const lastWeek = new Date(today);
    lastWeek.setDate(lastWeek.getDate() - 7);

    const [users, todayAttendance, pendingLeaves, recentActivities, lastWeekUsers, lastWeekAttendance] = await Promise.all([
        User.find().select('role'),
        Attendance.find({ date: { $gte: today, $lt: tomorrow } }),
        LeaveRequest.countDocuments({ status: 'pending' }),
        Activity.find().sort({ createdAt: -1 }).limit(5),
        User.countDocuments({ createdAt: { $lt: today, $gte: lastWeek } }),
        Attendance.countDocuments({ date: { $gte: lastWeek, $lt: today }, status: 'Present' }),
    ]);

    const totalEmployees = users.length;
    const presentToday = todayAttendance.filter((a) => a.status === 'Present').length;
    const attendanceRate = todayAttendance.length > 0
        ? ((presentToday / todayAttendance.length) * 100).toFixed(1)
        : '0';

    const roleCounts = users.reduce((acc, user) => {
        acc[user.role] = (acc[user.role] || 0) + 1;
        return acc;
    }, {});

    res.json({
        stats: [
            { title: 'Total Employees', value: totalEmployees.toString(), change: formatChange(totalEmployees, lastWeekUsers) },
            { title: 'Present Today', value: presentToday.toString(), change: formatChange(presentToday, lastWeekAttendance) },
            { title: 'Attendance Rate', value: `${attendanceRate}%`, change: formatChange(Number(attendanceRate), lastWeekAttendance > 0 ? 75 : 0) },
            { title: 'Pending Approvals', value: pendingLeaves.toString(), change: pendingLeaves > 0 ? `+${pendingLeaves}` : '0' },
        ],
        trackerItems: [
            { label: 'Active users', value: Math.max(presentToday, 0).toString(), change: '+5%', description: 'Employees present today.' },
            { label: 'Pending leaves', value: pendingLeaves.toString(), change: '+2%', description: 'Leave requests awaiting review.' },
            { label: 'On leave today', value: todayAttendance.filter((a) => a.status === 'On Leave').length.toString(), description: 'Employees on approved leave.' },
            { label: 'Late arrivals', value: todayAttendance.filter((a) => a.status === 'Late').length.toString(), description: 'Late check-ins today.' },
        ],
        departments: Object.entries(roleCounts).map(([name, count]) => ({ name, count })),
        recentActivities: recentActivities.map((item) => ({
            id: item._id,
            title: item.title,
            description: item.description,
            time: formatActivityTime(item.createdAt),
        })),
    });
});

exports.getAttendanceTrend = asyncHandler(async (req, res) => {
    const days = Number(req.query.days) || 7;
    const endDate = new Date();
    endDate.setHours(23, 59, 59, 999);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - (days - 1));
    startDate.setHours(0, 0, 0, 0);

    const records = await Attendance.find({
        date: { $gte: startDate, $lte: endDate },
    });

    const trend = [];
    for (let i = 0; i < days; i += 1) {
        const day = new Date(startDate);
        day.setDate(startDate.getDate() + i);
        const dayStart = new Date(day);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(day);
        dayEnd.setHours(23, 59, 59, 999);

        const dayRecords = records.filter((r) => r.date >= dayStart && r.date <= dayEnd);
        trend.push({
            date: day.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
            present: dayRecords.filter((r) => r.status === 'Present').length,
            absent: dayRecords.filter((r) => r.status === 'Absent').length,
            late: dayRecords.filter((r) => r.status === 'Late').length,
            onLeave: dayRecords.filter((r) => r.status === 'On Leave').length,
        });
    }

    res.json({ trend });
});

exports.getEmployeeTracker = asyncHandler(async (req, res) => {
    const days = Number(req.query.days) || 14;
    const endDate = new Date();
    endDate.setHours(23, 59, 59, 999);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - (days - 1));
    startDate.setHours(0, 0, 0, 0);

    const userFilter = req.user.role === 'Employee' ? { _id: req.user.id } : {};
    const users = await User.find(userFilter).select('fullName email role emailVerified createdAt');
    const userIds = users.map((u) => u._id);

    const [attendanceRecords, leaveStats] = await Promise.all([
        Attendance.find({ employee: { $in: userIds }, date: { $gte: startDate, $lte: endDate } }),
        LeaveRequest.aggregate([
            { $match: { employee: { $in: userIds } } },
            { $group: { _id: '$employee', total: { $sum: 1 }, approved: { $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] } } } },
        ]),
    ]);

    const leaveMap = leaveStats.reduce((acc, item) => {
        acc[item._id.toString()] = { total: item.total, approved: item.approved };
        return acc;
    }, {});

    const teamTrend = [];
    for (let i = 0; i < days; i += 1) {
        const day = new Date(startDate);
        day.setDate(startDate.getDate() + i);
        const dayStart = new Date(day);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(day);
        dayEnd.setHours(23, 59, 59, 999);
        const dayRecords = attendanceRecords.filter((r) => r.date >= dayStart && r.date <= dayEnd);
        teamTrend.push({
            date: day.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            present: dayRecords.filter((r) => r.status === 'Present').length,
            late: dayRecords.filter((r) => r.status === 'Late').length,
            absent: dayRecords.filter((r) => r.status === 'Absent').length,
            onLeave: dayRecords.filter((r) => r.status === 'On Leave').length,
        });
    }

    const statusTotals = { Present: 0, Late: 0, Absent: 0, 'On Leave': 0 };
    attendanceRecords.forEach((r) => {
        if (statusTotals[r.status] !== undefined) statusTotals[r.status] += 1;
    });

    const statusDistribution = Object.entries(statusTotals).map(([name, value]) => ({ name, value }));

    const roleMap = users.reduce((acc, u) => {
        acc[u.role] = (acc[u.role] || 0) + 1;
        return acc;
    }, {});
    const roleDistribution = Object.entries(roleMap).map(([name, value]) => ({ name, value }));

    const employees = users.map((user) => {
        const records = attendanceRecords.filter((r) => r.employee.toString() === user._id.toString());
        const present = records.filter((r) => r.status === 'Present').length;
        const total = records.length;
        const attendanceRate = total > 0 ? Math.round((present / total) * 100) : 0;
        const leaves = leaveMap[user._id.toString()] || { total: 0, approved: 0 };

        const dailyTrend = [];
        for (let i = 0; i < days; i += 1) {
            const day = new Date(startDate);
            day.setDate(startDate.getDate() + i);
            const dayStart = new Date(day);
            dayStart.setHours(0, 0, 0, 0);
            const dayEnd = new Date(day);
            dayEnd.setHours(23, 59, 59, 999);
            const dayRecords = records.filter((r) => r.date >= dayStart && r.date <= dayEnd);
            let score = 0;
            if (dayRecords.some((r) => r.status === 'Present')) score = 100;
            else if (dayRecords.some((r) => r.status === 'Late')) score = 75;
            else if (dayRecords.some((r) => r.status === 'On Leave')) score = 50;
            else if (dayRecords.some((r) => r.status === 'Absent')) score = 25;
            dailyTrend.push({
                date: day.toLocaleDateString('en-US', { weekday: 'short' }),
                score,
                status: dayRecords[0]?.status || 'No record',
            });
        }

        return {
            id: user._id,
            name: user.fullName,
            email: user.email,
            role: user.role,
            attendanceRate,
            presentDays: present,
            totalRecords: total,
            leaveRequests: leaves.total,
            approvedLeaves: leaves.approved,
            dailyTrend,
            performance: attendanceRate >= 85 ? 'Excellent' : attendanceRate >= 65 ? 'Good' : 'Needs attention',
        };
    });

    const avgAttendance = employees.length > 0
        ? Math.round(employees.reduce((sum, e) => sum + e.attendanceRate, 0) / employees.length)
        : 0;

    res.json({
        summary: {
            totalEmployees: employees.length,
            avgAttendance,
            totalPresent: statusTotals.Present,
            totalLate: statusTotals.Late,
            onLeave: statusTotals['On Leave'],
        },
        trackerItems: [
            { label: 'Team size', value: employees.length.toString(), description: 'Employees tracked in this period.' },
            { label: 'Avg attendance', value: `${avgAttendance}%`, description: 'Average attendance rate across team.' },
            { label: 'Present logs', value: statusTotals.Present.toString(), description: 'Present records in range.' },
            { label: 'Late arrivals', value: statusTotals.Late.toString(), description: 'Late check-ins in range.' },
        ],
        teamTrend,
        statusDistribution,
        roleDistribution,
        employees,
    });
});
